import { FormEvent, useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { formatCategoryLabel } from '../data/portfolio';
import { uiAudio } from '../lib/uiAudio';
import type { PageId } from './ProfileRail';

interface DevTerminalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
  onOpenProject: (projectId: string) => void;
  onToggleTheme: () => void;
  onToggleSfx: () => void;
  sfxEnabled: boolean;
  bookmarks: string[];
}

interface LogLine {
  id: number;
  kind: 'input' | 'output' | 'accent';
  text: string;
}

const WELCOME_LINES: LogLine[] = [
  { id: 1, kind: 'accent', text: 'huck10 dev shell v1.0 · Naga City, PH' },
  { id: 2, kind: 'output', text: 'Type "help" to list available commands, or "exit" to close.' },
];

export function DevTerminal({
  open,
  onClose,
  onNavigate,
  onOpenProject,
  onToggleTheme,
  onToggleSfx,
  sfxEnabled,
  bookmarks,
}: DevTerminalProps) {
  const { data } = usePortfolio();
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<LogLine[]>(WELCOME_LINES);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const nextId = useRef(10);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const append = (newLines: Omit<LogLine, 'id'>[]) => {
    setLines((prev) => [
      ...prev,
      ...newLines.map((l) => {
        nextId.current += 1;
        return { ...l, id: nextId.current };
      }),
    ]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((h) => [trimmed, ...h].slice(0, 20));
    setHistIdx(-1);

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ').toLowerCase();

    append([{ kind: 'input', text: `> ${trimmed}` }]);

    if (cmd === 'clear') {
      setLines(WELCOME_LINES);
      return;
    }
    if (cmd === 'exit' || cmd === 'quit') {
      onClose();
      return;
    }
    if (cmd === 'help') {
      append([
        { kind: 'accent', text: 'Available commands:' },
        { kind: 'output', text: '  whoami              : About Karl Christian Balaton' },
        { kind: 'output', text: '  projects            : List all projects & IDs' },
        { kind: 'output', text: '  open <project>      : Open a project modal (e.g. "open trapiko")' },
        { kind: 'output', text: '  saved               : Show your bookmarked projects' },
        { kind: 'output', text: '  skills              : Jump to Skills & Tools' },
        { kind: 'output', text: '  awards | resume | contact | home | diorama : Navigate pages' },
        { kind: 'output', text: '  theme               : Toggle dark / light mode' },
        { kind: 'output', text: '  sfx                 : Toggle subtle UI sound effects' },
        { kind: 'output', text: '  secret | konami     : Unlock developer trivia' },
        { kind: 'output', text: '  clear | exit        : Clear screen or close terminal' },
      ]);
      return;
    }
    if (cmd === 'whoami') {
      append([
        { kind: 'accent', text: `${data.profile.fullName} (@huck10)` },
        { kind: 'output', text: `${data.profile.roleTitle} · ${data.profile.location}` },
        { kind: 'output', text: data.profile.headline },
        { kind: 'output', text: `Email: ${data.profile.email}` },
      ]);
      return;
    }
    if (cmd === 'projects') {
      const list = data.projects.map((p) => ({
        kind: 'output' as const,
        text: `  [${p.year}] ${p.id.padEnd(18, ' ')} : ${p.title} (${formatCategoryLabel(p.category)})`,
      }));
      append([
        { kind: 'accent', text: `${data.projects.length} projects found:` },
        ...list,
        { kind: 'output', text: 'Tip: run "open <name>" to inspect any project.' },
      ]);
      return;
    }
    if (cmd === 'open') {
      if (!arg) {
        append([{ kind: 'output', text: 'Usage: open <project name or id>' }]);
        return;
      }
      const match = data.projects.find(
        (p) => p.id.toLowerCase().includes(arg) || p.title.toLowerCase().includes(arg)
      );
      if (match) {
        append([{ kind: 'accent', text: `Opening ${match.title}...` }]);
        onOpenProject(match.id);
        onClose();
      } else {
        append([{ kind: 'output', text: `No project matched "${arg}". Try "projects".` }]);
      }
      return;
    }
    if (cmd === 'saved' || cmd === 'bookmarks') {
      if (bookmarks.length === 0) {
        append([{ kind: 'output', text: 'No bookmarked projects yet. Click the bookmark icon on any project card.' }]);
      } else {
        const names = bookmarks
          .map((id) => data.projects.find((p) => p.id === id))
          .filter(Boolean)
          .map((p) => ({ kind: 'output' as const, text: `  • ${p!.title} (${p!.year})` }));
        append([{ kind: 'accent', text: `Saved shortlist (${names.length}):` }, ...names]);
      }
      return;
    }
    if (
      cmd === 'home' ||
      cmd === 'skills' ||
      cmd === 'about' ||
      cmd === 'awards' ||
      cmd === 'resume' ||
      cmd === 'contact' ||
      cmd === 'diorama'
    ) {
      onNavigate(cmd as PageId);
      append([{ kind: 'accent', text: `Navigated to /${cmd}` }]);
      onClose();
      return;
    }
    if (cmd === 'theme') {
      onToggleTheme();
      append([{ kind: 'accent', text: 'Toggled color theme.' }]);
      return;
    }
    if (cmd === 'sfx') {
      onToggleSfx();
      append([{ kind: 'accent', text: `UI sound effects turned ${!sfxEnabled ? 'ON' : 'OFF'}.` }]);
      return;
    }
    if (cmd === 'secret' || cmd === 'konami' || cmd === 'iddqd') {
      uiAudio.playSecret();
      append([
        { kind: 'accent', text: '★ SECRET UNLOCKED: Naga Dev Trivia ★' },
        { kind: 'output', text: '  • D.A.L.D.A.L was modeled directly from real Barlin Street landmarks in Naga City.' },
        { kind: 'output', text: '  • My SignPal uses live hand tracking to recognize Filipino Sign Language.' },
        { kind: 'output', text: '  • Shortcut tip: press J / K anywhere to hop across pages, or Cmd/Ctrl+K for search.' },
      ]);
      return;
    }

    append([{ kind: 'output', text: `Unknown command "${cmd}". Type "help" for options.` }]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Developer terminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-[75] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[20px] overflow-hidden border border-[#2c3340] bg-[#101319] text-[#e6edf3] shadow-[0_32px_72px_-20px_rgba(0,0,0,0.65)] font-mono"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#171c25] border-b border-[#2c3340] text-xs">
              <div className="flex items-center gap-2 text-[#9fb1c8]">
                <Terminal className="w-3.5 h-3.5 text-[#ff8b52]" />
                <span>huck10@portfolio:~</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close terminal"
                className="w-7 h-7 rounded-full grid place-items-center text-[#9fb1c8] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Output Log */}
            <div
              ref={scrollRef}
              className="h-[310px] sm:h-[360px] overflow-y-auto p-4 space-y-1 text-xs leading-relaxed"
            >
              {lines.map((line) => (
                <p
                  key={line.id}
                  className={
                    line.kind === 'input'
                      ? 'text-[#7dd3fc] whitespace-pre-wrap'
                      : line.kind === 'accent'
                      ? 'text-[#ffaa7a] font-semibold whitespace-pre-wrap'
                      : 'text-[#c9d4e2] whitespace-pre-wrap'
                  }
                >
                  {line.text}
                </p>
              ))}
            </div>

            {/* Prompt Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 px-4 py-3 bg-[#151922] border-t border-[#2c3340]"
            >
              <span className="text-[#ff8b52] text-xs font-bold shrink-0">$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && history.length > 0) {
                    e.preventDefault();
                    const next = Math.min(histIdx + 1, history.length - 1);
                    setHistIdx(next);
                    setInput(history[next]);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const next = Math.max(histIdx - 1, -1);
                    setHistIdx(next);
                    setInput(next === -1 ? '' : history[next]);
                  }
                }}
                placeholder="Type a command (try: help, projects, secret)"
                autoComplete="off"
                spellCheck={false}
                className="flex-1 bg-transparent text-xs text-white placeholder:text-[#667387] focus:outline-none"
              />
              <span className="hidden sm:inline text-[10.5px] text-[#667387]">Esc to close</span>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
