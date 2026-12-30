import { useEffect, useMemo, useRef, useState } from 'react';
import {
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
  Send,
  Sparkles,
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

const WELCOME_MESSAGE: HuckChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi, I am Huck, your game dev and web dev professor. Ask me about Unity, C#, multiplayer networking, 3D modeling, React, APIs, databases, or Karl's projects.",
};

function loadSavedMessages(): HuckChatMessage[] {
  if (typeof window === 'undefined') return [WELCOME_MESSAGE];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return (parsed as HuckChatMessage[])
        .filter((m) => m && typeof m.text === 'string' && !m.streaming)
        .slice(-24);
    }
  } catch {
    // Ignore storage issues
  }
  return [WELCOME_MESSAGE];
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
    <div className="my-2.5 rounded-[10px] overflow-hidden border border-[var(--line-strong)] bg-[#0f172a] text-[#e2e8f0]">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-white/5 border-b border-white/10 text-[10px] font-mono">
        <span className="uppercase tracking-wider text-[#94a3b8]">{language || 'code'}</span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1 text-[#cbd5e1] hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[11.5px] leading-[1.55] font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInlineFormatting(text: string, keyPrefix: string) {
  // Safe React-only rendering for **bold**, *italic*, `code`, [label](url), and bare https URLs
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
          className="px-1.5 py-0.5 rounded-[5px] bg-[var(--tint-strong)] font-mono text-[11.5px] text-[var(--navy)]"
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
    const prose = segments[i] ?? '';
    const lang = segments[i + 1] ?? '';
    const code = segments[i + 2];

    const blocks = prose.split(/\n{2,}/).filter((b) => b.trim().length > 0);
    blocks.forEach((block, blockIdx) => {
      const lines = block.split('\n').filter((l) => l.trim().length > 0);
      const isBulletList = lines.length > 0 && lines.every((l) => /^\s*[•*-]\s+/.test(l));
      const isOrderedList = lines.length > 0 && lines.every((l) => /^\s*\d+\.\s+/.test(l));
      const isHeading = lines.length === 1 && /^#{1,4}\s+/.test(lines[0]);

      if (isHeading) {
        nodes.push(
          <h4
            key={`h-${i}-${blockIdx}`}
            className="text-[12.5px] font-bold text-[var(--navy)] mt-2.5 first:mt-0 mb-1"
          >
            {renderInlineFormatting(lines[0].replace(/^#{1,4}\s+/, ''), `h-${i}-${blockIdx}`)}
          </h4>
        );
      } else if (isOrderedList) {
        nodes.push(
          <ol key={`ol-${i}-${blockIdx}`} className="space-y-1.5 my-1.5 pl-4 list-decimal">
            {lines.map((line, lineIdx) => {
              const cleaned = line.replace(/^\s*\d+\.\s+/, '');
              return (
                <li key={`oli-${i}-${blockIdx}-${lineIdx}`} className="leading-[1.55]">
                  {renderInlineFormatting(cleaned, `oli-${i}-${blockIdx}-${lineIdx}`)}
                </li>
              );
            })}
          </ol>
        );
      } else if (isBulletList) {
        nodes.push(
          <ul key={`ul-${i}-${blockIdx}`} className="space-y-1.5 my-1.5 pl-4 list-disc">
            {lines.map((line, lineIdx) => {
              const cleaned = line.replace(/^\s*[•*-]\s+/, '');
              return (
                <li key={`uli-${i}-${blockIdx}-${lineIdx}`} className="leading-[1.55]">
                  {renderInlineFormatting(cleaned, `uli-${i}-${blockIdx}-${lineIdx}`)}
                </li>
              );
            })}
          </ul>
        );
      } else {
        nodes.push(
          <p key={`p-${i}-${blockIdx}`} className="leading-[1.6] my-1.5 first:mt-0 last:mb-0">
            {lines.map((line, lineIdx) => (
              <span key={`ln-${i}-${blockIdx}-${lineIdx}`}>
                {renderInlineFormatting(line.replace(/^#{1,4}\s+/, ''), `ln-${i}-${blockIdx}-${lineIdx}`)}
                {lineIdx < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      }
    });

    if (typeof code === 'string') {
      nodes.push(<CodeBlock key={`code-${i}`} language={lang} code={code.replace(/\n$/, '')} />);
    }
  }

  return (
    <div className="space-y-1">
      {nodes}
      {streaming && (
        <span
          aria-hidden="true"
          className="inline-block w-1.5 h-3.5 ml-0.5 align-middle rounded-[1px] bg-[var(--accent)] animate-pulse"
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
  const [voicePickerOpen, setVoicePickerOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastQuestionRef = useRef<string>('');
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
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: shouldReduceMotion || loading ? 'auto' : 'smooth' });
  }, [messages, loading, open, shouldReduceMotion]);

  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
  }, [input]);

  const showVoiceNotice = (msg: string) => {
    setVoiceNotice(msg);
    if (voiceNoticeTimerRef.current) window.clearTimeout(voiceNoticeTimerRef.current);
    voiceNoticeTimerRef.current = window.setTimeout(() => setVoiceNotice(null), 4000);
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

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showVoiceNotice('Your browser does not support voice recording here. Please type instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = pickSupportedAudioMime();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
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
            const payload = (await resp.json().catch(() => ({}))) as { text?: string; error?: string };
            if (!resp.ok || !payload.text) {
              showVoiceNotice(payload.error || 'Could not understand that recording. Please try again.');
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
        showVoiceNotice('Microphone access was blocked. Allow microphone permission in your browser to talk to Huck.');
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
      setVoicePickerOpen(false);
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

  const sendMessage = async (rawText: string, overrideStyle?: HuckTeachingStyle) => {
    const text = rawText.trim().slice(0, HUCK_MAX_MESSAGE_LENGTH);
    if (!text || loading) return;

    const activeStyle = overrideStyle ?? style;
    lastQuestionRef.current = text;

    const userMsg: HuckChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholderMsg: HuckChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      streaming: true,
    };

    const nextHistory = [
      ...messages.filter((m) => m.id !== 'welcome' && !m.error && !m.streaming),
      userMsg,
    ];

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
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
          messages: nextHistory.slice(-HUCK_MAX_MESSAGES).map((m) => ({ role: m.role, text: m.text })),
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
                  text: payload.error || 'Huck ran into a problem answering that. Please try again.',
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
              m.id === assistantId ? { ...m, streaming: false, error: true, text: streamError } : m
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
            prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated, streaming: false } : m))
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
                  text: payload.error || 'Huck did not return an answer that time. Please try again.',
                }
              : m
          )
        );
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, text: payload.reply as string, streaming: false } : m))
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
    setMessages([WELCOME_MESSAGE]);
    setInput('');
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const hasConversation = messages.length > 1;
  const starters = useMemo(
    () => getContextStarters(mode, pageContext),
    [mode, pageContext]
  );

  const lastAssistantIdx = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'assistant' && messages[i].id !== 'welcome') return i;
    }
    return -1;
  }, [messages]);

  return (
    <>
      {/* Floating launcher button (desktop only; mobile uses icon button beside bottom nav) */}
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
            aria-label="Ask Huck, Game and Web Dev AI Professor"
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
            className="sm:hidden fixed inset-0 z-[68] bg-black/45 backdrop-blur-xs"
          />
        )}
      </AnimatePresence>

      {/* Chat panel: bottom sheet on mobile, floating card (or expanded study panel) on tablet/desktop */}
      <AnimatePresence>
        {open && (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-label="Huck AI Professor"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-6 sm:right-5 min-[1100px]:right-6 z-[70] w-full ${
              expanded
                ? 'sm:w-[min(600px,calc(100vw-40px))] sm:h-[min(760px,calc(100dvh-56px))]'
                : 'sm:w-[420px] sm:h-[min(640px,calc(100dvh-64px))]'
            } h-[min(88dvh,660px)] flex flex-col rounded-t-[24px] rounded-b-none sm:rounded-[22px] overflow-hidden bg-[var(--paper)] border-t border-[var(--line-strong)] sm:border shadow-[0_28px_72px_-20px_rgba(6,12,26,0.58)] transition-[width,height] duration-200`}
          >
            {/* Mobile drag handle indicator */}
            <div
              aria-hidden="true"
              className="sm:hidden flex justify-center pt-2 pb-0.5 bg-[var(--cream)] shrink-0"
            >
              <span className="w-10 h-1 rounded-full bg-[var(--line-strong)]" />
            </div>

            {/* Header */}
            <div className="px-4 py-2.5 bg-[var(--cream)] border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-[var(--accent)] text-white grid place-items-center shrink-0 shadow-[0_8px_18px_-10px_rgba(var(--accent-rgb),0.7)]">
                  <GraduationCap className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--navy)] leading-tight flex items-center gap-1.5">
                    <span>Huck</span>
                    <Sparkles className="w-3 h-3 text-[var(--accent-ink)]" aria-hidden="true" />
                  </p>
                  <p className="text-[11px] text-[var(--muted)] truncate">
                    {pageContext?.projectTitle
                      ? `Context: ${pageContext.projectTitle}`
                      : 'Game & Web Dev Professor'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoSpeak;
                    setAutoSpeak(next);
                    if (!next) stopSpeaking();
                  }}
                  aria-pressed={autoSpeak}
                  title={autoSpeak ? 'Auto voice on (tap to mute)' : 'Turn on Huck auto voice'}
                  aria-label={autoSpeak ? 'Mute Huck auto voice' : 'Turn on Huck auto voice'}
                  className={`w-8 h-8 rounded-full grid place-items-center transition-colors cursor-pointer ${
                    autoSpeak
                      ? 'bg-[var(--accent)]/15 text-[var(--accent-ink)]'
                      : 'text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)]'
                  }`}
                >
                  {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  title={expanded ? 'Compact view' : 'Expand study view'}
                  aria-label={expanded ? 'Compact view' : 'Expand study view'}
                  className="hidden sm:grid w-8 h-8 rounded-full place-items-center text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
                >
                  {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
                {hasConversation && (
                  <button
                    type="button"
                    onClick={handleReset}
                    title="Start a new chat"
                    aria-label="Start a new chat"
                    className="w-8 h-8 rounded-full grid place-items-center text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  title="Close Huck"
                  aria-label="Close Huck"
                  className="w-8 h-8 rounded-full grid place-items-center text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Topic focus + Teaching style bar */}
            <div className="px-3.5 py-2 border-b border-[var(--line)] bg-[var(--paper)] space-y-1.5 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(Object.keys(HUCK_MODE_LABELS) as HuckFocusMode[]).map((key) => {
                  const active = mode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMode(key)}
                      aria-pressed={active}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--cream)] border border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                      }`}
                    >
                      {HUCK_MODE_LABELS[key]}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center p-0.5 rounded-full bg-[var(--cream)] border border-[var(--line)]">
                  {(Object.keys(HUCK_STYLE_LABELS) as HuckTeachingStyle[]).map((key) => {
                    const active = style === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setStyle(key)}
                        aria-pressed={active}
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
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

                <button
                  type="button"
                  onClick={() => setVoicePickerOpen((prev) => !prev)}
                  aria-expanded={voicePickerOpen}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--cream)] border border-[var(--line)] text-[10.5px] font-medium text-[var(--navy)] hover:border-[var(--accent)] transition-colors cursor-pointer shrink-0"
                >
                  <Volume2 className="w-3 h-3 text-[var(--accent-ink)]" />
                  <span>{voice}</span>
                </button>
              </div>

              {voicePickerOpen && (
                <div className="flex items-center gap-1.5 overflow-x-auto pt-0.5">
                  {HUCK_VOICES.map((v) => {
                    const selected = voice === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          setVoice(v);
                          setVoicePickerOpen(false);
                        }}
                        title={HUCK_VOICE_DESCRIPTIONS[v]}
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--white)] border border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto shell-scroll px-4 py-4 space-y-3 text-[13px]"
            >
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isWaiting = msg.streaming && !msg.text;
                const isLatestAssistant = idx === lastAssistantIdx && !msg.streaming && !msg.error;
                const mentionedProjects =
                  !isUser && !msg.error && !msg.streaming && msg.id !== 'welcome'
                    ? detectMentionedProjects(msg.text)
                    : [];
                const mentionsContact =
                  !isUser &&
                  !msg.error &&
                  !msg.streaming &&
                  msg.id !== 'welcome' &&
                  /contact page|karlbalaton10@gmail\.com|reach karl|hire karl/i.test(msg.text);

                return (
                  <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[90%] rounded-[16px] px-3.5 py-2.5 ${
                        isUser
                          ? 'bg-[var(--accent)] text-white rounded-br-[4px]'
                          : msg.error
                          ? 'bg-[var(--error)]/10 text-[var(--error)] border border-[var(--error)]/30 rounded-bl-[4px]'
                          : 'bg-[var(--cream)] text-[var(--navy)] border border-[var(--line)] rounded-bl-[4px]'
                      }`}
                    >
                      {isWaiting ? (
                        <div className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce [animation-delay:120ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce [animation-delay:240ms]" />
                          <span className="ml-1">Huck is thinking</span>
                        </div>
                      ) : (
                        <FormattedMessage text={msg.text} isUser={isUser} streaming={msg.streaming} />
                      )}
                    </div>

                    {/* Smart portfolio shortcut chips */}
                    {(mentionedProjects.length > 0 || mentionsContact) && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[92%]">
                        {onOpenProject &&
                          mentionedProjects.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => {
                                onOpenProject(proj.id);
                                if (window.innerWidth < 640) onClose();
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--white)] border border-[var(--line)] text-[11px] font-medium text-[var(--navy)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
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
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[11px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
                          >
                            <Mail className="w-3 h-3" />
                            <span>Contact Karl</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Action buttons on assistant replies */}
                    {!isUser && !msg.streaming && !msg.error && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void speakMessage(msg.id, msg.text)}
                          aria-label={
                            speakingId === msg.id
                              ? 'Stop Huck voice'
                              : audioLoadingId === msg.id
                              ? 'Preparing Huck voice'
                              : 'Listen to Huck read this aloud'
                          }
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium transition-colors cursor-pointer ${
                            speakingId === msg.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--cream)]'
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

                        {msg.id !== 'welcome' && (
                          <button
                            type="button"
                            onClick={() => void copyMessage(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--cream)] transition-colors cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        )}

                        {isLatestAssistant && !loading && (
                          <>
                            <button
                              type="button"
                              onClick={() => void sendMessage('Explain that in a simpler way with an easy analogy.', 'simple')}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium text-[var(--muted)] bg-[var(--white)] border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--navy)] transition-colors cursor-pointer"
                            >
                              <span>Simpler</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void sendMessage('Show me a practical code example for that.', 'code')}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium text-[var(--muted)] bg-[var(--white)] border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--navy)] transition-colors cursor-pointer"
                            >
                              <Code2 className="w-3 h-3" />
                              <span>Code example</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void sendMessage('Quiz me on what we just covered with one question.')}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium text-[var(--muted)] bg-[var(--white)] border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--navy)] transition-colors cursor-pointer"
                            >
                              <HelpCircle className="w-3 h-3" />
                              <span>Quiz me</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                    {!isUser && !msg.streaming && msg.error && lastQuestionRef.current && (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => void sendMessage(lastQuestionRef.current)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium text-[var(--navy)] bg-[var(--white)] border border-[var(--line)] hover:border-[var(--accent)] cursor-pointer disabled:opacity-40"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Retry</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {!hasConversation && !loading && (
                <div className="pt-1 space-y-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--muted)]">
                    Try asking Huck
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {starters.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="text-left px-3 py-2 rounded-[12px] bg-[var(--white)] border border-[var(--line)] text-xs text-[var(--navy)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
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
              className="p-3 pb-[max(12px,env(safe-area-inset-bottom))] bg-[var(--cream)] border-t border-[var(--line)] shrink-0"
            >
              {voiceNotice && (
                <div className="mb-2 px-3 py-1.5 rounded-[10px] bg-[var(--error)]/10 border border-[var(--error)]/25 text-[11px] text-[var(--error)] flex items-center justify-between gap-2">
                  <span>{voiceNotice}</span>
                  <button
                    type="button"
                    onClick={() => setVoiceNotice(null)}
                    aria-label="Dismiss notice"
                    className="shrink-0 cursor-pointer hover:opacity-75"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}

              {recording ? (
                <div className="flex items-center justify-between gap-2 rounded-[16px] bg-[var(--white)] border border-[var(--error)]/50 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--error)] animate-pulse shrink-0" />
                    <span className="text-[12.5px] font-medium text-[var(--navy)] truncate">
                      Listening {formatSeconds(recordingSeconds)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={cancelRecording}
                      aria-label="Cancel recording"
                      className="w-8 h-8 rounded-full bg-[var(--cream)] text-[var(--muted)] hover:text-[var(--navy)] grid place-items-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={stopRecording}
                      aria-label="Stop and transcribe"
                      className="h-8 px-3 rounded-full bg-[var(--error)] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
                    >
                      <Square className="w-2.5 h-2.5 fill-current" />
                      <span>Done</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-end gap-1.5 rounded-[16px] bg-[var(--white)] border border-[var(--line)] focus-within:border-[var(--accent)] pl-3 pr-2 py-2 transition-colors">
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
                        ? 'Turning your voice into text...'
                        : pageContext?.projectTitle
                        ? `Ask about ${pageContext.projectTitle} or tap mic...`
                        : 'Type or tap mic to talk to Huck...'
                    }
                    className="flex-1 resize-none max-h-[120px] bg-transparent text-[13px] text-[var(--navy)] placeholder:text-[var(--muted)] focus:outline-none leading-[1.45]"
                  />
                  <button
                    type="button"
                    disabled={loading || transcribing}
                    onClick={() => void startRecording()}
                    aria-label="Talk to Huck using microphone"
                    title="Talk instead of typing"
                    className="w-8 h-8 rounded-full bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] grid place-items-center shrink-0 hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {transcribing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-ink)]" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {loading ? (
                    <button
                      type="button"
                      onClick={stopGenerating}
                      aria-label="Stop generating"
                      title="Stop generating"
                      className="w-8 h-8 rounded-full bg-[var(--navy)] text-[var(--cream)] grid place-items-center shrink-0 hover:bg-[var(--error)] hover:text-white transition-colors cursor-pointer"
                    >
                      <Square className="w-3 h-3 fill-current" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!input.trim() || transcribing}
                      aria-label="Send message to Huck"
                      className="w-8 h-8 rounded-full bg-[var(--accent)] text-white grid place-items-center shrink-0 hover:bg-[var(--accent-hover)] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
              <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
                <p className="text-[10px] text-[var(--muted)] hidden sm:block">
                  Enter to send · Shift + Enter for new line · Tap mic to speak
                </p>
                {input.length > 1100 && (
                  <p className="text-[10px] font-mono text-[var(--muted)] ml-auto">
                    {input.length}/{HUCK_MAX_MESSAGE_LENGTH}
                  </p>
                )}
              </div>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
