import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  GraduationCap,
  HelpCircle,
  Loader2,
  Mail,
  Maximize2,
  Mic,
  Minimize2,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  detectMentionedProjects,
  getContextStarters,
  HUCK_DEFAULT_VOICE,
  HUCK_MAX_MESSAGE_LENGTH,
  HUCK_MAX_MESSAGES,
  HUCK_MODE_LABELS,
  HUCK_STYLE_LABELS,
  HUCK_VOICE_DESCRIPTIONS,
  HUCK_VOICE_SAMPLE_LINES,
  HUCK_VOICES,
  type HuckChatMessage,
  type HuckFocusMode,
  type HuckPageContext,
  type HuckTeachingStyle,
  type HuckVoiceName,
} from '../lib/huckConfig';
import type { PageId } from './ProfileRail';

interface HuckAssistantProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  pageContext?: HuckPageContext;
  onOpenProject?: (projectId: string) => void;
  onNavigate?: (page: PageId) => void;
}

const STORAGE_KEY = 'kb-huck-chat-v2';
const PREFS_KEY = 'kb-huck-prefs-v1';

const SHORT_MODE_LABELS: Record<HuckFocusMode, string> = {
  all: 'All',
  gamedev: 'Game Dev',
  webdev: 'Web Dev',
  portfolio: 'Portfolio',
};

function loadSavedMessages(): HuckChatMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return (parsed as HuckChatMessage[])
        .filter((m) => m && m.id !== 'welcome' && typeof m.text === 'string' && !m.streaming)
        .slice(-24);
    }
  } catch {
    // Ignore storage issues
  }
  return [];
}

function loadSavedPrefs(): {
  mode: HuckFocusMode;
  style: HuckTeachingStyle;
  autoSpeak: boolean;
  voice: HuckVoiceName;
} {
  const defaults = {
    mode: 'all' as HuckFocusMode,
    style: 'simple' as HuckTeachingStyle,
    autoSpeak: false,
    voice: HUCK_DEFAULT_VOICE,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw =
      window.localStorage.getItem(PREFS_KEY) || window.sessionStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as {
      mode?: string;
      style?: string;
      autoSpeak?: boolean;
      voice?: string;
    };
    const mode: HuckFocusMode =
      parsed.mode === 'gamedev' || parsed.mode === 'webdev' || parsed.mode === 'portfolio'
        ? parsed.mode
        : 'all';
    const style: HuckTeachingStyle =
      parsed.style === 'deep' || parsed.style === 'code' ? parsed.style : 'simple';
    const voice: HuckVoiceName =
      parsed.voice && (HUCK_VOICES as readonly string[]).includes(parsed.voice)
        ? (parsed.voice as HuckVoiceName)
        : HUCK_DEFAULT_VOICE;
    return { mode, style, autoSpeak: Boolean(parsed.autoSpeak), voice };
  } catch {
    return defaults;
  }
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

function formatSeconds(total: number): string {
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read audio recording'));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

function safeHref(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
  } catch {
    return null;
  }
  return null;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="my-3 rounded-[12px] overflow-hidden border border-[var(--line-strong)] bg-[#0f172a] text-[#e2e8f0]">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-white/5 border-b border-white/10 text-[10.5px] font-mono">
        <span className="text-[#94a3b8] lowercase">{language || 'code'}</span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 text-[#cbd5e1] hover:text-white cursor-pointer transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[12px] leading-[1.6] font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInlineFormatting(text: string, keyPrefix: string) {
  const tokens = text.split(
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*[^*\s][^*]*\*|https?:\/\/[^\s)]+)/g
  );

  return tokens.map((token, idx) => {
    if (!token) return null;
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-[var(--navy)]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="px-1.5 py-0.5 rounded-[5px] bg-[var(--tint-strong)] font-mono text-[12px] text-[var(--navy)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    const mdLink = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLink) {
      const href = safeHref(mdLink[2]);
      if (href) {
        return (
          <a
            key={`${keyPrefix}-a-${idx}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--accent)]/60 underline-offset-2 text-[var(--accent-ink)] hover:text-[var(--accent)] font-medium"
          >
            {mdLink[1]}
          </a>
        );
      }
    }
    if (token.startsWith('http://') || token.startsWith('https://')) {
      const cleanUrl = token.replace(/[.,;!?]+$/, '');
      const trailing = token.slice(cleanUrl.length);
      const href = safeHref(cleanUrl);
      if (href) {
        return (
          <span key={`${keyPrefix}-u-${idx}`}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--accent)]/60 underline-offset-2 text-[var(--accent-ink)] hover:text-[var(--accent)] break-all"
            >
              {cleanUrl}
            </a>
            {trailing}
          </span>
        );
      }
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={`${keyPrefix}-i-${idx}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{token}</span>;
  });
}

function renderProseBlock(block: string, keyPrefix: string): React.ReactNode[] {
  const lines = block.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];

  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (/^[-*_]{3,}\s*$/.test(line.trim())) {
      nodes.push(<hr key={`${keyPrefix}-hr-${i}`} className="my-3 border-[var(--line)]" />);
      i += 1;
      continue;
    }

    if (/^#{1,4}\s+/.test(line)) {
      nodes.push(
        <h4
          key={`${keyPrefix}-h-${i}`}
          className="text-[13px] font-semibold text-[var(--navy)] mt-3 first:mt-0 mb-1"
        >
          {renderInlineFormatting(line.replace(/^#{1,4}\s+/, ''), `${keyPrefix}-h-${i}`)}
        </h4>
      );
      i += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      nodes.push(
        <blockquote
          key={`${keyPrefix}-bq-${i}`}
          className="my-2.5 pl-3 border-l-2 border-[var(--accent)]/60 text-[var(--muted)] leading-[1.6]"
        >
          {quoteLines.map((qLine, qIdx) => (
            <span key={`${keyPrefix}-bql-${qIdx}`}>
              {renderInlineFormatting(qLine, `${keyPrefix}-bql-${qIdx}`)}
              {qIdx < quoteLines.length - 1 && <br />}
            </span>
          ))}
        </blockquote>
      );
      continue;
    }

    // Simple markdown table block (header + separator + rows)
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])
    ) {
      const parseCells = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseCells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|')) {
        rows.push(parseCells(lines[i]));
        i += 1;
      }
      nodes.push(
        <div
          key={`${keyPrefix}-tbl-${i}`}
          className="my-2.5 overflow-x-auto rounded-[10px] border border-[var(--line)]"
        >
          <table className="w-full text-left text-[12px] border-collapse">
            <thead className="bg-[var(--cream)] border-b border-[var(--line)]">
              <tr>
                {headers.map((h, hIdx) => (
                  <th
                    key={`${keyPrefix}-th-${hIdx}`}
                    className="px-2.5 py-1.5 font-semibold text-[var(--navy)] whitespace-nowrap"
                  >
                    {renderInlineFormatting(h, `${keyPrefix}-th-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {rows.map((r, rIdx) => (
                <tr key={`${keyPrefix}-tr-${rIdx}`}>
                  {headers.map((_, cIdx) => (
                    <td key={`${keyPrefix}-td-${rIdx}-${cIdx}`} className="px-2.5 py-1.5 align-top">
                      {renderInlineFormatting(r[cIdx] ?? '', `${keyPrefix}-td-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      const startIdx = i;
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i += 1;
      }
      nodes.push(
        <ol key={`${keyPrefix}-ol-${startIdx}`} className="space-y-1.5 my-2 pl-4 list-decimal">
          {items.map((item, itemIdx) => (
            <li key={`${keyPrefix}-oli-${startIdx}-${itemIdx}`} className="leading-[1.6]">
              {renderInlineFormatting(item, `${keyPrefix}-oli-${startIdx}-${itemIdx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    if (/^\s*[•*-]\s+/.test(line)) {
      const items: string[] = [];
      const startIdx = i;
      while (i < lines.length && /^\s*[•*-]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[•*-]\s+/, ''));
        i += 1;
      }
      nodes.push(
        <ul key={`${keyPrefix}-ul-${startIdx}`} className="space-y-1.5 my-2 pl-4 list-disc">
          {items.map((item, itemIdx) => (
            <li key={`${keyPrefix}-uli-${startIdx}-${itemIdx}`} className="leading-[1.6]">
              {renderInlineFormatting(item, `${keyPrefix}-uli-${startIdx}-${itemIdx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    const paraLines: string[] = [];
    const startIdx = i;
    while (
      i < lines.length &&
      !/^#{1,4}\s+/.test(lines[i]) &&
      !/^[-*_]{3,}\s*$/.test(lines[i].trim()) &&
      !/^\s*>\s?/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^\s*[•*-]\s+/.test(lines[i]) &&
      !(
        lines[i].includes('|') &&
        i + 1 < lines.length &&
        /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])
      )
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    nodes.push(
      <p
        key={`${keyPrefix}-p-${startIdx}`}
        className="leading-[1.65] my-2 first:mt-0 last:mb-0"
      >
        {paraLines.map((pLine, pIdx) => (
          <span key={`${keyPrefix}-ln-${startIdx}-${pIdx}`}>
            {renderInlineFormatting(pLine, `${keyPrefix}-ln-${startIdx}-${pIdx}`)}
            {pIdx < paraLines.length - 1 && <br />}
          </span>
        ))}
      </p>
    );
  }

  return nodes;
}

function FormattedMessage({
  text,
  isUser,
  streaming,
}: {
  text: string;
  isUser: boolean;
  streaming?: boolean;
}) {
  if (isUser) {
    return <p className="whitespace-pre-wrap leading-[1.55]">{text}</p>;
  }

  const segments = text.split(/```(\w*)\n?([\s\S]*?)```/g);
  const nodes: React.ReactNode[] = [];

  for (let i = 0; i < segments.length; i += 3) {
    let prose = segments[i] ?? '';
    const lang = segments[i + 1] ?? '';
    const code = segments[i + 2];

    // While streaming, render an unclosed trailing code fence cleanly as a live CodeBlock.
    let trailingFence: { lang: string; code: string } | null = null;
    if (typeof code !== 'string') {
      const openFenceMatch = prose.match(/```(\w*)\n?([\s\S]*)$/);
      if (openFenceMatch && openFenceMatch.index !== undefined) {
        trailingFence = {
          lang: openFenceMatch[1] ?? '',
          code: openFenceMatch[2] ?? '',
        };
        prose = prose.slice(0, openFenceMatch.index);
      }
    }

    const blocks = prose.split(/\n{2,}/).filter((b) => b.trim().length > 0);
    blocks.forEach((block, blockIdx) => {
      nodes.push(...renderProseBlock(block, `b-${i}-${blockIdx}`));
    });

    if (typeof code === 'string') {
      nodes.push(<CodeBlock key={`code-${i}`} language={lang} code={code.replace(/\n$/, '')} />);
    } else if (trailingFence) {
      nodes.push(
        <CodeBlock
          key={`code-live-${i}`}
          language={trailingFence.lang}
          code={trailingFence.code.replace(/\n$/, '')}
        />
      );
    }
  }

  return (
    <div className="space-y-0.5 text-[var(--navy)]">
      {nodes}
      {streaming && (
        <span
          aria-hidden="true"
          className="inline-block w-1.5 h-3.5 ml-1 align-middle rounded-[1px] bg-[var(--accent)] animate-pulse"
        />
      )}
    </div>
  );
}

export function HuckAssistant({
  open,
  onOpen,
  onClose,
  pageContext,
  onOpenProject,
  onNavigate,
}: HuckAssistantProps) {
  const initialPrefs = useMemo(loadSavedPrefs, []);
  const [messages, setMessages] = useState<HuckChatMessage[]>(loadSavedMessages);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<HuckFocusMode>(initialPrefs.mode);
  const [style, setStyle] = useState<HuckTeachingStyle>(initialPrefs.style);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(initialPrefs.autoSpeak);
  const [voice, setVoice] = useState<HuckVoiceName>(initialPrefs.voice);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [showJumpToBottom, setShowJumpToBottom] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastQuestionRef = useRef<string>('');
  const isNearBottomRef = useRef(true);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const discardRecordingRef = useRef(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const voiceNoticeTimerRef = useRef<number | null>(null);
  const streamRafRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      const persistable = messages.filter((m) => !m.streaming).slice(-24);
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Ignore storage limits
    }
  }, [messages]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({ mode, style, autoSpeak, voice }));
    } catch {
      // Ignore storage limits
    }
  }, [mode, style, autoSpeak, voice]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 140);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (settingsOpen) {
          setSettingsOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, settingsOpen, onClose]);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const el = scrollRef.current;
    if (!el) return;
    isNearBottomRef.current = true;
    setShowJumpToBottom(false);
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  const handleConversationScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distance < 88;
    isNearBottomRef.current = nearBottom;
    setShowJumpToBottom(!nearBottom && messages.length > 0);
  };

  useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    if (!el || !isNearBottomRef.current) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: shouldReduceMotion || loading ? 'auto' : 'smooth',
    });
  }, [messages, loading, open, shouldReduceMotion]);

  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 128)}px`;
  }, [input]);

  const showVoiceNotice = (msg: string) => {
    setVoiceNotice(msg);
    if (voiceNoticeTimerRef.current) window.clearTimeout(voiceNoticeTimerRef.current);
    voiceNoticeTimerRef.current = window.setTimeout(() => setVoiceNotice(null), 4500);
  };

  const stopSpeaking = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current = null;
    }
    setSpeakingId(null);
    setAudioLoadingId(null);
  };

  const clearRecordTimer = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
  };

  const releaseMediaStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const cancelRecording = () => {
    discardRecordingRef.current = true;
    clearRecordTimer();
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    } else {
      releaseMediaStream();
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    setRecording(false);
    setRecordingSeconds(0);
  };

  const stopRecording = () => {
    discardRecordingRef.current = false;
    clearRecordTimer();
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    }
    setRecording(false);
    setRecordingSeconds(0);
  };

  const startRecording = async () => {
    if (recording || transcribing || loading) return;
    stopSpeaking();
    setVoiceNotice(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      showVoiceNotice('Your browser does not support voice recording here. Please type instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = pickSupportedAudioMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      discardRecordingRef.current = false;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const shouldDiscard = discardRecordingRef.current;
        const chunks = audioChunksRef.current;
        const actualMime = recorder.mimeType || mimeType || 'audio/webm';
        audioChunksRef.current = [];
        mediaRecorderRef.current = null;
        clearRecordTimer();
        releaseMediaStream();

        if (shouldDiscard || chunks.length === 0) return;
        const blob = new Blob(chunks, { type: actualMime });
        if (blob.size < 400) {
          showVoiceNotice('Recording was too short. Tap the mic and speak your question.');
          return;
        }

        void (async () => {
          setTranscribing(true);
          try {
            const audioBase64 = await blobToBase64(blob);
            const resp = await fetch('/api/huck/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64, mimeType: actualMime }),
            });
            const payload = (await resp.json().catch(() => ({}))) as {
              text?: string;
              error?: string;
            };
            if (!resp.ok || !payload.text) {
              showVoiceNotice(
                payload.error || 'Could not understand that recording. Please try again.'
              );
              return;
            }
            setInput((prev) => {
              const next = prev.trim() ? `${prev.trim()} ${payload.text}` : (payload.text as string);
              return next.slice(0, HUCK_MAX_MESSAGE_LENGTH);
            });
            window.setTimeout(() => inputRef.current?.focus(), 60);
          } catch {
            showVoiceNotice('Could not reach voice transcription right now. Please try typing.');
          } finally {
            setTranscribing(false);
          }
        })();
      };

      recorder.start();
      setRecording(true);
      setRecordingSeconds(0);

      recordTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev + 1 >= 45) {
            stopRecording();
            return 45;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      releaseMediaStream();
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        showVoiceNotice(
          'Microphone access was blocked. Allow microphone permission in your browser to talk to Huck.'
        );
      } else {
        showVoiceNotice('Could not start the microphone on this device.');
      }
    }
  };

  const speakMessage = async (msgId: string, text: string, voiceOverride?: HuckVoiceName) => {
    if (speakingId === msgId || audioLoadingId === msgId) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    setVoiceNotice(null);

    const activeVoice = voiceOverride ?? voice;
    const cacheKey = `${msgId}:${activeVoice}`;
    const playUrl = (url: string) => {
      const audio = new Audio(url);
      audioElRef.current = audio;
      setSpeakingId(msgId);
      audio.onended = () => {
        if (audioElRef.current === audio) {
          audioElRef.current = null;
          setSpeakingId(null);
        }
      };
      audio.onerror = () => {
        if (audioElRef.current === audio) {
          audioElRef.current = null;
          setSpeakingId(null);
        }
        showVoiceNotice('Could not play voice audio on this browser.');
      };
      void audio.play().catch(() => {
        setSpeakingId(null);
        showVoiceNotice('Tap Listen to hear Huck speak.');
      });
    };

    const cached = audioCacheRef.current.get(cacheKey);
    if (cached) {
      playUrl(cached);
      return;
    }

    setAudioLoadingId(msgId);
    try {
      const resp = await fetch('/api/huck/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice: activeVoice }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!resp.ok || !payload.audioBase64) {
        showVoiceNotice(payload.error || 'Huck voice is unavailable right now.');
        return;
      }
      const objectUrl = base64ToBlobUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
      audioCacheRef.current.set(cacheKey, objectUrl);
      playUrl(objectUrl);
    } catch {
      showVoiceNotice('Could not reach Huck voice right now.');
    } finally {
      setAudioLoadingId((curr) => (curr === msgId ? null : curr));
    }
  };

  useEffect(() => {
    if (!open) {
      if (recording) cancelRecording();
      setSettingsOpen(false);
      stopSpeaking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      abortRef.current?.abort();
      if (streamRafRef.current) window.cancelAnimationFrame(streamRafRef.current);
      clearRecordTimer();
      releaseMediaStream();
      if (voiceNoticeTimerRef.current) window.clearTimeout(voiceNoticeTimerRef.current);
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  const stopGenerating = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (streamRafRef.current) {
      window.cancelAnimationFrame(streamRafRef.current);
      streamRafRef.current = null;
    }
    setLoading(false);
    setMessages((prev) =>
      prev.map((m) =>
        m.streaming
          ? {
              ...m,
              streaming: false,
              text: m.text.trim() || 'Stopped before finishing.',
            }
          : m
      )
    );
  };

  const copyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const sendMessage = async (
    rawText: string,
    overrideStyle?: HuckTeachingStyle,
    options?: { replaceAssistantId?: string }
  ) => {
    const text = rawText.trim().slice(0, HUCK_MAX_MESSAGE_LENGTH);
    if (!text || loading) return;

    const activeStyle = overrideStyle ?? style;
    lastQuestionRef.current = text;
    isNearBottomRef.current = true;
    setShowJumpToBottom(false);
    setSettingsOpen(false);

    const replaceId = options?.replaceAssistantId;
    const assistantId = `a-${Date.now() + 1}`;
    const placeholderMsg: HuckChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      streaming: true,
    };

    let nextHistory: HuckChatMessage[];
    if (replaceId) {
      const replaceIdx = messages.findIndex((m) => m.id === replaceId);
      const base = replaceIdx >= 0 ? messages.slice(0, replaceIdx) : messages;
      nextHistory = base.filter((m) => m.id !== 'welcome' && !m.error && !m.streaming);
      if (nextHistory.length === 0 || nextHistory[nextHistory.length - 1].role !== 'user') {
        nextHistory.push({ id: `u-${Date.now()}`, role: 'user', text });
      }
      setMessages([...base, placeholderMsg]);
    } else {
      const userMsg: HuckChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
      };
      nextHistory = [
        ...messages.filter((m) => m.id !== 'welcome' && !m.error && !m.streaming),
        userMsg,
      ];
      setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    }

    setInput('');
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/huck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode,
          style: activeStyle,
          stream: true,
          context: pageContext
            ? {
                page: pageContext.page,
                projectTitle: pageContext.projectTitle ?? undefined,
              }
            : undefined,
          messages: nextHistory
            .slice(-HUCK_MAX_MESSAGES)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';

      if (!response.ok && !contentType.includes('text/event-stream')) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  streaming: false,
                  error: true,
                  text:
                    payload.error || 'Huck ran into a problem answering that. Please try again.',
                }
              : m
          )
        );
        return;
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let streamError: string | null = null;

        const schedulePaint = () => {
          if (streamRafRef.current) return;
          streamRafRef.current = window.requestAnimationFrame(() => {
            streamRafRef.current = null;
            const snapshot = accumulated;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: snapshot, streaming: true } : m
              )
            );
          });
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            const eventMatch = frame.match(/^event:\s*(.+)$/m);
            const dataMatch = frame.match(/^data:\s*(.+)$/m);
            if (!dataMatch) continue;
            const eventName = eventMatch ? eventMatch[1].trim() : 'message';
            try {
              const payload = JSON.parse(dataMatch[1]) as { text?: string; error?: string };
              if (eventName === 'delta' && payload.text) {
                accumulated += payload.text;
                schedulePaint();
              } else if (eventName === 'error' && payload.error) {
                streamError = payload.error;
              }
            } catch {
              // Ignore malformed event chunk
            }
          }
        }

        if (streamRafRef.current) {
          window.cancelAnimationFrame(streamRafRef.current);
          streamRafRef.current = null;
        }

        if (streamError && !accumulated) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, streaming: false, error: true, text: streamError }
                : m
            )
          );
        } else if (!accumulated) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    streaming: false,
                    error: true,
                    text: 'Huck did not return an answer that time. Please try rephrasing your question.',
                  }
                : m
            )
          );
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: accumulated, streaming: false } : m
            )
          );
          if (autoSpeak) {
            void speakMessage(assistantId, accumulated);
          }
        }
        return;
      }

      const payload = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };
      if (!payload.reply) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  streaming: false,
                  error: true,
                  text:
                    payload.error || 'Huck did not return an answer that time. Please try again.',
                }
              : m
          )
        );
        return;
      }
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, text: payload.reply as string, streaming: false } : m
        )
      );
      if (autoSpeak) {
        void speakMessage(assistantId, payload.reply as string);
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                streaming: false,
                error: true,
                text: 'Could not reach Huck right now. Please check your connection and try again.',
              }
            : m
        )
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setLoading(false);
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (recording) cancelRecording();
    stopSpeaking();
    audioCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
    audioCacheRef.current.clear();
    setLoading(false);
    setMessages([]);
    setInput('');
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const hasConversation = messages.length > 0;
  const starters = useMemo(
    () => getContextStarters(mode, pageContext),
    [mode, pageContext]
  );

  const lastAssistantIdx = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'assistant') return i;
    }
    return -1;
  }, [messages]);

  return (
    <>
      {/* Desktop floating launcher button (mobile uses icon button beside bottom nav) */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ duration: 0.18 }}
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={onOpen}
            aria-label="Ask Huck, Game and Web Dev Professor"
            className="hidden min-[1100px]:inline-flex fixed bottom-6 right-6 z-40 h-11 pl-3 pr-4 rounded-full bg-[var(--navy)] text-[var(--cream)] border border-[var(--line-strong)] shadow-[0_14px_30px_-10px_rgba(6,12,26,0.5)] items-center gap-2 text-xs font-semibold cursor-pointer hover:bg-[var(--accent)] hover:text-white transition-colors"
          >
            <span className="w-6 h-6 rounded-full bg-white/15 grid place-items-center shrink-0">
              <GraduationCap className="w-3.5 h-3.5" />
            </span>
            <span>Ask Huck</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile backdrop behind open sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="huck-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
            onClick={onClose}
            aria-hidden="true"
            className="sm:hidden fixed inset-0 z-[68] bg-black/50 backdrop-blur-xs"
          />
        )}
      </AnimatePresence>

      {/* Chat panel: bottom sheet on mobile, clean studio card on tablet/desktop */}
      <AnimatePresence>
        {open && (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-label="Huck, Game and Web Dev Professor"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-6 sm:right-5 min-[1100px]:right-6 z-[70] w-full ${
              expanded
                ? 'sm:w-[min(640px,calc(100vw-40px))] sm:h-[min(780px,calc(100dvh-48px))]'
                : 'sm:w-[440px] sm:h-[min(680px,calc(100dvh-56px))]'
            } h-[min(90dvh,720px)] flex flex-col rounded-t-[26px] rounded-b-none sm:rounded-[22px] overflow-hidden bg-[var(--paper)] border-t border-[var(--line-strong)] sm:border shadow-[0_28px_72px_-20px_rgba(6,12,26,0.58)] transition-[width,height] duration-200`}
          >
            {/* Mobile drag handle */}
            <div
              aria-hidden="true"
              className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[var(--paper)] shrink-0"
            >
              <span className="w-9 h-1 rounded-full bg-[var(--line-strong)]" />
            </div>

            {/* Clean Editorial Header */}
            <header className="px-4 sm:px-5 pt-2 sm:pt-3.5 pb-2.5 bg-[var(--paper)] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[var(--accent)] text-white grid place-items-center shrink-0">
                  <GraduationCap className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-bold tracking-[-0.015em] text-[var(--navy)] leading-tight truncate">
                    Huck
                  </h2>
                  <p className="text-[11.5px] text-[var(--muted)] truncate mt-0.5">
                    Game &amp; Web Dev Professor
                    {pageContext?.projectTitle && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[var(--navy)]">{pageContext.projectTitle}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoSpeak;
                    setAutoSpeak(next);
                    if (!next) stopSpeaking();
                  }}
                  aria-pressed={autoSpeak}
                  title={autoSpeak ? 'Mute auto voice' : 'Turn on auto voice'}
                  aria-label={autoSpeak ? 'Mute auto voice' : 'Turn on auto voice'}
                  className={`w-9 h-9 rounded-full grid place-items-center transition-colors cursor-pointer ${
                    autoSpeak
                      ? 'bg-[var(--accent)]/15 text-[var(--accent-ink)]'
                      : 'text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)]'
                  }`}
                >
                  {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen((prev) => !prev)}
                  aria-expanded={settingsOpen}
                  title="Style and voice settings"
                  aria-label="Style and voice settings"
                  className={`w-9 h-9 rounded-full grid place-items-center transition-colors cursor-pointer ${
                    settingsOpen
                      ? 'bg-[var(--navy)] text-[var(--cream)]'
                      : 'text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  title={expanded ? 'Compact view' : 'Expand study view'}
                  aria-label={expanded ? 'Compact view' : 'Expand study view'}
                  className="hidden sm:grid w-9 h-9 rounded-full place-items-center text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
                >
                  {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
                {hasConversation && (
                  <button
                    type="button"
                    onClick={handleReset}
                    title="New conversation"
                    aria-label="New conversation"
                    className="w-9 h-9 rounded-full grid place-items-center text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  title="Close Huck"
                  aria-label="Close Huck"
                  className="w-9 h-9 rounded-full grid place-items-center text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Single Clean Underline Topic Tabs */}
            <div className="px-4 sm:px-5 border-b border-[var(--line)] bg-[var(--paper)] flex items-center gap-5 overflow-x-auto shrink-0">
              {(Object.keys(HUCK_MODE_LABELS) as HuckFocusMode[]).map((key) => {
                const active = mode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMode(key)}
                    aria-pressed={active}
                    className={`relative pb-2.5 pt-1 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--navy)]'
                        : 'text-[var(--muted)] hover:text-[var(--navy)]'
                    }`}
                  >
                    <span>{SHORT_MODE_LABELS[key]}</span>
                    {active && (
                      <motion.span
                        layoutId="huck-topic-underline"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute bottom-0 inset-x-0 h-[2px] rounded-full bg-[var(--accent)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Collapsible Style & Voice Preferences Tray */}
            <AnimatePresence initial={false}>
              {settingsOpen && (
                <motion.div
                  key="huck-settings-tray"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden border-b border-[var(--line)] bg-[var(--cream)] shrink-0"
                >
                  <div className="px-4 sm:px-5 py-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11.5px] font-medium text-[var(--muted)]">
                        Answer style
                      </span>
                      <div className="inline-flex items-center p-0.5 rounded-[10px] bg-[var(--paper)] border border-[var(--line)]">
                        {(Object.keys(HUCK_STYLE_LABELS) as HuckTeachingStyle[]).map((key) => {
                          const active = style === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setStyle(key)}
                              aria-pressed={active}
                              className={`px-2.5 py-1 rounded-[8px] text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[var(--navy)] text-[var(--cream)]'
                                  : 'text-[var(--muted)] hover:text-[var(--navy)]'
                              }`}
                            >
                              {HUCK_STYLE_LABELS[key]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11.5px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-medium text-[var(--muted)]">Voice</span>
                          <span className="text-[var(--muted)] truncate">
                            {HUCK_VOICE_DESCRIPTIONS[voice]}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void speakMessage(
                              `voice-preview-${voice}`,
                              HUCK_VOICE_SAMPLE_LINES[voice],
                              voice
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-ink)] hover:text-[var(--navy)] cursor-pointer shrink-0 transition-colors"
                        >
                          {audioLoadingId === `voice-preview-${voice}` ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : speakingId === `voice-preview-${voice}` ? (
                            <Square className="w-2.5 h-2.5 fill-current" />
                          ) : (
                            <Volume2 className="w-3 h-3" />
                          )}
                          <span>
                            {audioLoadingId === `voice-preview-${voice}`
                              ? 'Loading'
                              : speakingId === `voice-preview-${voice}`
                              ? 'Stop'
                              : 'Preview'}
                          </span>
                        </button>
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {HUCK_VOICES.map((v) => {
                          const selected = voice === v;
                          return (
                            <button
                              key={v}
                              type="button"
                              onClick={() => setVoice(v)}
                              aria-pressed={selected}
                              className={`py-1.5 rounded-[8px] text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[var(--accent)] text-white'
                                  : 'bg-[var(--paper)] border border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                              }`}
                            >
                              {v}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Conversation Stream */}
            <div className="relative flex-1 min-h-0 flex flex-col">
              <div
                ref={scrollRef}
                onScroll={handleConversationScroll}
                className="flex-1 overflow-y-auto shell-scroll px-4 sm:px-5 py-5"
              >
                {!hasConversation && !loading ? (
                <div className="h-full flex flex-col justify-between gap-6 py-2">
                  <div className="space-y-2.5 pt-2">
                    <div className="w-11 h-11 rounded-[14px] bg-[var(--cream)] border border-[var(--line)] text-[var(--accent-ink)] grid place-items-center">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <h3 className="text-[20px] font-bold tracking-[-0.025em] text-[var(--navy)] leading-snug pt-1">
                      What would you like to learn?
                    </h3>
                    <p className="text-[13.5px] leading-[1.6] text-[var(--muted)] max-w-[34ch]">
                      Ask about Unity, C#, multiplayer networking, React, APIs, databases, or Karl&apos;s projects.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11.5px] font-medium text-[var(--muted)]">
                      Quick prompts
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {starters.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          className="group flex items-center justify-between gap-3 text-left px-3.5 py-3 rounded-[14px] bg-[var(--cream)] border border-[var(--line)] text-[13px] font-medium text-[var(--navy)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                        >
                          <span className="leading-snug">{prompt}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[var(--muted)] group-hover:text-[var(--accent-ink)] transition-colors" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 text-[13.5px]">
                  {messages.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    const isWaiting = msg.streaming && !msg.text;
                    const isLatestAssistant =
                      idx === lastAssistantIdx && !msg.streaming && !msg.error;
                    const mentionedProjects =
                      !isUser && !msg.error && !msg.streaming
                        ? detectMentionedProjects(msg.text)
                        : [];
                    const mentionsContact =
                      !isUser &&
                      !msg.error &&
                      !msg.streaming &&
                      /contact page|karlbalaton10@gmail\.com|reach karl|hire karl/i.test(msg.text);

                    if (isUser) {
                      return (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[85%] rounded-[18px] rounded-br-[5px] bg-[var(--accent)] text-white px-4 py-2.5 text-[13.5px]">
                            <FormattedMessage text={msg.text} isUser />
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={msg.id} className="flex items-start gap-2.5">
                        <div className="w-7 h-7 mt-0.5 rounded-full bg-[var(--cream)] border border-[var(--line)] text-[var(--accent-ink)] grid place-items-center shrink-0">
                          <GraduationCap className="w-3.5 h-3.5" />
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div
                            className={
                              msg.error
                                ? 'rounded-[14px] bg-[var(--error)]/10 border border-[var(--error)]/25 px-3.5 py-2.5 text-[13px] text-[var(--error)] leading-[1.55]'
                                : 'text-[13.5px]'
                            }
                          >
                            {isWaiting ? (
                              <div
                                role="status"
                                aria-live="polite"
                                className="inline-flex items-baseline gap-1.5 py-1.5 text-[13px] font-medium text-[var(--muted)]"
                              >
                                <span>Huck is thinking</span>
                                <span className="inline-flex items-center gap-[3px] translate-y-[-1px]" aria-hidden="true">
                                  <span
                                    className={`w-[3.5px] h-[3.5px] rounded-full bg-[var(--accent)] ${
                                      shouldReduceMotion ? 'opacity-70' : 'animate-pulse'
                                    }`}
                                  />
                                  <span
                                    className={`w-[3.5px] h-[3.5px] rounded-full bg-[var(--accent)] ${
                                      shouldReduceMotion ? 'opacity-70' : 'animate-pulse [animation-delay:180ms]'
                                    }`}
                                  />
                                  <span
                                    className={`w-[3.5px] h-[3.5px] rounded-full bg-[var(--accent)] ${
                                      shouldReduceMotion ? 'opacity-70' : 'animate-pulse [animation-delay:360ms]'
                                    }`}
                                  />
                                </span>
                              </div>
                            ) : msg.error ? (
                              <p>{msg.text}</p>
                            ) : (
                              <FormattedMessage
                                text={msg.text}
                                isUser={false}
                                streaming={msg.streaming}
                              />
                            )}
                          </div>

                          {/* Contextual portfolio shortcuts */}
                          {(mentionedProjects.length > 0 || mentionsContact) && (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {onOpenProject &&
                                mentionedProjects.map((proj) => (
                                  <button
                                    key={proj.id}
                                    type="button"
                                    onClick={() => {
                                      onOpenProject(proj.id);
                                      if (window.innerWidth < 640) onClose();
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-[var(--cream)] border border-[var(--line)] text-[11.5px] font-medium text-[var(--navy)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
                                  >
                                    <span>Open {proj.title}</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                ))}
                              {onNavigate && mentionsContact && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onNavigate('contact');
                                    if (window.innerWidth < 640) onClose();
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-[var(--accent)]/10 border border-[var(--accent)]/25 text-[11.5px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
                                >
                                  <Mail className="w-3 h-3" />
                                  <span>Contact Karl</span>
                                </button>
                              )}
                            </div>
                          )}

                          {/* Quiet unboxed action links */}
                          {!msg.streaming && !msg.error && (
                            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-0.5 text-[11.5px] text-[var(--muted)]">
                              <button
                                type="button"
                                onClick={() => void speakMessage(msg.id, msg.text)}
                                aria-label={
                                  speakingId === msg.id
                                    ? 'Stop voice'
                                    : audioLoadingId === msg.id
                                    ? 'Loading voice'
                                    : 'Listen to reply'
                                }
                                className={`inline-flex items-center gap-1 font-medium transition-colors cursor-pointer ${
                                  speakingId === msg.id
                                    ? 'text-[var(--accent-ink)]'
                                    : 'hover:text-[var(--navy)]'
                                }`}
                              >
                                {audioLoadingId === msg.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : speakingId === msg.id ? (
                                  <Square className="w-2.5 h-2.5 fill-current" />
                                ) : (
                                  <Volume2 className="w-3 h-3" />
                                )}
                                <span>
                                  {audioLoadingId === msg.id
                                    ? 'Loading'
                                    : speakingId === msg.id
                                    ? 'Stop'
                                    : 'Listen'}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => void copyMessage(msg.id, msg.text)}
                                className="inline-flex items-center gap-1 font-medium hover:text-[var(--navy)] transition-colors cursor-pointer"
                              >
                                {copiedId === msg.id ? (
                                  <Check className="w-3 h-3 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                              </button>

                              {isLatestAssistant && !loading && (() => {
                                const prevUserText = (() => {
                                  for (let j = idx - 1; j >= 0; j -= 1) {
                                    if (messages[j].role === 'user') return messages[j].text;
                                  }
                                  return lastQuestionRef.current;
                                })();
                                return (
                                  <>
                                    <span aria-hidden="true" className="text-[var(--line-strong)]">
                                      ·
                                    </span>
                                    {prevUserText && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void sendMessage(prevUserText, undefined, {
                                            replaceAssistantId: msg.id,
                                          })
                                        }
                                        className="inline-flex items-center gap-1 font-medium hover:text-[var(--navy)] transition-colors cursor-pointer"
                                      >
                                        <RefreshCw className="w-3 h-3" />
                                        <span>Retry</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void sendMessage(
                                          'Explain that in a simpler way with an easy analogy.',
                                          'simple'
                                        )
                                      }
                                      className="font-medium hover:text-[var(--navy)] transition-colors cursor-pointer"
                                    >
                                      Simpler
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void sendMessage(
                                          'Go deeper on that with trade offs and edge cases.',
                                          'deep'
                                        )
                                      }
                                      className="font-medium hover:text-[var(--navy)] transition-colors cursor-pointer"
                                    >
                                      Deeper
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void sendMessage(
                                          'Show me a practical code example for that.',
                                          'code'
                                        )
                                      }
                                      className="inline-flex items-center gap-1 font-medium hover:text-[var(--navy)] transition-colors cursor-pointer"
                                    >
                                      <Code2 className="w-3 h-3" />
                                      <span>Code</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void sendMessage(
                                          'Quiz me on what we just covered with one question.'
                                        )
                                      }
                                      className="inline-flex items-center gap-1 font-medium hover:text-[var(--navy)] transition-colors cursor-pointer"
                                    >
                                      <HelpCircle className="w-3 h-3" />
                                      <span>Quiz me</span>
                                    </button>
                                  </>
                                );
                              })()}
                            </div>
                          )}

                          {!msg.streaming && msg.error && (() => {
                            const retryText = (() => {
                              for (let j = idx - 1; j >= 0; j -= 1) {
                                if (messages[j].role === 'user') return messages[j].text;
                              }
                              return lastQuestionRef.current;
                            })();
                            if (!retryText) return null;
                            return (
                              <button
                                type="button"
                                disabled={loading}
                                onClick={() =>
                                  void sendMessage(retryText, undefined, {
                                    replaceAssistantId: msg.id,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--navy)] hover:text-[var(--accent-ink)] cursor-pointer disabled:opacity-40"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>Try again</span>
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              </div>

              <AnimatePresence>
                {showJumpToBottom && (
                  <motion.button
                    key="huck-jump-bottom"
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.14 }}
                    onClick={() => scrollToBottom('smooth')}
                    aria-label="Jump to latest message"
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 h-8 px-3 rounded-full bg-[var(--navy)] text-[var(--cream)] shadow-md text-[11.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                    <span>Latest</span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Clean Elevated Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (loading) {
                  stopGenerating();
                } else if (recording) {
                  stopRecording();
                } else {
                  void sendMessage(input);
                }
              }}
              className="px-4 sm:px-5 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))] bg-[var(--paper)] border-t border-[var(--line)] shrink-0"
            >
              {voiceNotice && (
                <div className="mb-2.5 px-3 py-2 rounded-[12px] bg-[var(--error)]/10 border border-[var(--error)]/25 text-[11.5px] text-[var(--error)] flex items-center justify-between gap-2">
                  <span>{voiceNotice}</span>
                  <button
                    type="button"
                    onClick={() => setVoiceNotice(null)}
                    aria-label="Dismiss notice"
                    className="shrink-0 cursor-pointer hover:opacity-75"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {recording ? (
                <div className="flex items-center justify-between gap-3 rounded-[18px] bg-[var(--cream)] border border-[var(--error)]/40 pl-4 pr-2.5 py-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
                      <span className="w-0.5 h-2 rounded-full bg-[var(--error)] animate-pulse" />
                      <span className="w-0.5 h-3.5 rounded-full bg-[var(--error)] animate-pulse [animation-delay:120ms]" />
                      <span className="w-0.5 h-2.5 rounded-full bg-[var(--error)] animate-pulse [animation-delay:240ms]" />
                    </span>
                    <span className="text-[13px] font-medium text-[var(--navy)] tabular-nums truncate">
                      Listening {formatSeconds(recordingSeconds)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={cancelRecording}
                      aria-label="Cancel recording"
                      className="w-9 h-9 rounded-full bg-[var(--paper)] border border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)] grid place-items-center cursor-pointer transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={stopRecording}
                      aria-label="Stop and transcribe"
                      className="h-9 px-3.5 rounded-full bg-[var(--error)] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer transition-opacity"
                    >
                      <Square className="w-2.5 h-2.5 fill-current" />
                      <span>Done</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-end gap-2 rounded-[20px] bg-[var(--cream)] border border-[var(--line)] focus-within:border-[var(--accent)] pl-4 pr-2 py-2 transition-colors">
                  <label htmlFor="huck-chat-input" className="sr-only">
                    Ask Huck a question about game or web development
                  </label>
                  <textarea
                    id="huck-chat-input"
                    ref={inputRef}
                    rows={1}
                    value={input}
                    maxLength={HUCK_MAX_MESSAGE_LENGTH}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (!loading && !transcribing) void sendMessage(input);
                      }
                    }}
                    placeholder={
                      transcribing
                        ? 'Transcribing your voice...'
                        : pageContext?.projectTitle
                        ? `Ask about ${pageContext.projectTitle}...`
                        : 'Ask Huck anything...'
                    }
                    className="flex-1 resize-none max-h-[128px] py-1.5 bg-transparent text-[13.5px] text-[var(--navy)] placeholder:text-[var(--muted)] focus:outline-none leading-[1.45]"
                  />
                  <button
                    type="button"
                    disabled={loading || transcribing}
                    onClick={() => void startRecording()}
                    aria-label="Talk to Huck using microphone"
                    title="Talk instead of typing"
                    className="w-9 h-9 rounded-full text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)] grid place-items-center shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {transcribing ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-ink)]" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </button>
                  {loading ? (
                    <button
                      type="button"
                      onClick={stopGenerating}
                      aria-label="Stop generating"
                      title="Stop generating"
                      className="w-9 h-9 rounded-full bg-[var(--navy)] text-[var(--cream)] grid place-items-center shrink-0 hover:bg-[var(--error)] hover:text-white transition-colors cursor-pointer"
                    >
                      <Square className="w-3 h-3 fill-current" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!input.trim() || transcribing}
                      aria-label="Send message to Huck"
                      className="w-9 h-9 rounded-full bg-[var(--accent)] text-white grid place-items-center shrink-0 hover:bg-[var(--accent-hover)] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[10.5px] text-[var(--muted)]">
                <button
                  type="button"
                  onClick={() => setSettingsOpen((prev) => !prev)}
                  className="hover:text-[var(--navy)] transition-colors cursor-pointer"
                  aria-label="Change answer style and voice"
                >
                  {HUCK_STYLE_LABELS[style]}
                  <span aria-hidden="true"> · </span>
                  {voice} voice
                </button>
                {input.length > 1100 ? (
                  <span className="font-mono tabular-nums">
                    {input.length}/{HUCK_MAX_MESSAGE_LENGTH}
                  </span>
                ) : (
                  <span className="hidden sm:inline">Enter to send</span>
                )}
              </div>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
