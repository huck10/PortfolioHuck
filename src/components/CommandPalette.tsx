import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Box,
  Check,
  Copy,
  FileText,
  FolderKanban,
  Home,
  MessageSquare,
  Moon,
  Search,
  Sun,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import type { ThemeMode } from '../hooks/useTheme';
import type { PageId } from './ProfileRail';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
  onOpenProject: (projectId: string) => void;
  onCopyEmail: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

interface CommandItem {
  id: string;
  group: 'Pages' | 'Projects' | 'Quick Actions';
  label: string;
  subtitle?: string;
  keywords: string;
  icon: typeof Home;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenProject,
  onCopyEmail,
  theme,
  onToggleTheme,
}: CommandPaletteProps) {
  const { data } = usePortfolio();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [justCopied, setJustCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    setJustCopied(false);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = [
      { id: 'pg-home', group: 'Pages', label: 'Home', subtitle: 'Bento dashboard overview', keywords: 'home dashboard main overview', icon: Home, action: () => { onNavigate('home'); onClose(); } },
      { id: 'pg-projects', group: 'Pages', label: 'Projects', subtitle: `${data.projects.length} games & web builds`, keywords: 'projects games web unity work', icon: FolderKanban, action: () => { onNavigate('projects'); onClose(); } },
      { id: 'pg-diorama', group: 'Pages', label: '3D Diorama', subtitle: 'Barlin Corner interactive viewport', keywords: '3d diorama threejs barlin maya unity', icon: Box, action: () => { onNavigate('diorama'); onClose(); } },
      { id: 'pg-skills', group: 'Pages', label: 'Skills & Tools', subtitle: `${data.skills.length} technical disciplines`, keywords: 'skills tools stack languages', icon: Wrench, action: () => { onNavigate('skills'); onClose(); } },
      { id: 'pg-about', group: 'Pages', label: 'About', subtitle: 'Bio, education & focus areas', keywords: 'about bio education school', icon: User, action: () => { onNavigate('about'); onClose(); } },
      { id: 'pg-awards', group: 'Pages', label: 'Awards & Timeline', subtitle: `${data.credentials.length} recognition & role entries`, keywords: 'awards timeline experience certificates', icon: Award, action: () => { onNavigate('awards'); onClose(); } },
      { id: 'pg-resume', group: 'Pages', label: 'Resume Preview', subtitle: 'Embedded PDF viewer & summary', keywords: 'resume cv pdf preview download', icon: FileText, action: () => { onNavigate('resume'); onClose(); } },
      { id: 'pg-contact', group: 'Pages', label: 'Contact', subtitle: 'Send a message or view links', keywords: 'contact email hire message', icon: MessageSquare, action: () => { onNavigate('contact'); onClose(); } },
    ];

    const projects: CommandItem[] = data.projects.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: p.title,
      subtitle: `${p.category} · ${p.year}`,
      keywords: [p.title, p.subtitle, p.category, p.year, ...p.technologies, ...p.keywords].join(' ').toLowerCase(),
      icon: FolderKanban,
      action: () => {
        onOpenProject(p.id);
        onClose();
      },
    }));

    const actions: CommandItem[] = [
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode',
        subtitle: `Currently in ${theme} mode`,
        keywords: 'theme dark light mode appearance toggle',
        icon: theme === 'light' ? Moon : Sun,
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'act-copy-email',
        group: 'Quick Actions',
        label: justCopied ? 'Email Copied!' : 'Copy Email Address',
        subtitle: data.profile.email,
        keywords: 'copy email mail contact address',
        icon: justCopied ? Check : Copy,
        action: () => {
          onCopyEmail();
          setJustCopied(true);
          window.setTimeout(() => onClose(), 420);
        },
      },
    ];

    if (data.profile.resumeUrl) {
      actions.push({
        id: 'act-resume',
        group: 'Quick Actions',
        label: 'Open Resume (PDF)',
        subtitle: 'Opens in a new tab',
        keywords: 'resume cv pdf download',
        icon: FileText,
        action: () => {
          const a = document.createElement('a');
          a.href = data.profile.resumeUrl!;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.click();
          onClose();
        },
      });
    }

    return [...pages, ...actions, ...projects];
  }, [data.projects, data.skills.length, data.credentials.length, data.profile.email, data.profile.resumeUrl, theme, justCopied, onNavigate, onClose, onOpenProject, onToggleTheme, onCopyEmail]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false) ||
        item.keywords.includes(q)
    );
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  const groupedOrder: CommandItem['group'][] = ['Pages', 'Quick Actions', 'Projects'];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Quick search and commands"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-start justify-center pt-[10vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[22px] bg-[var(--paper)] border border-[var(--line-strong)] shadow-[0_32px_70px_-20px_rgba(0,0,0,0.45)] overflow-hidden"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--line)]">
              <Search className="w-4 h-4 text-[var(--accent-ink)] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, projects, skills, or actions..."
                className="flex-1 bg-transparent text-sm text-[var(--navy)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick search"
                className="w-7 h-7 rounded-full grid place-items-center text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--navy)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-[58vh] overflow-y-auto shell-scroll p-2 space-y-2">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--muted)]">
                  No results for &ldquo;{query}&rdquo;
                </p>
              ) : (
                groupedOrder.map((groupName) => {
                  const groupItems = filtered.filter((item) => item.group === groupName);
                  if (groupItems.length === 0) return null;
                  return (
                    <div key={groupName} className="space-y-0.5">
                      <p className="px-3 pt-2 pb-1 text-[10.5px] font-mono uppercase tracking-wider text-[var(--muted)]">
                        {groupName}
                      </p>
                      {groupItems.map((item) => {
                        const globalIndex = filtered.indexOf(item);
                        const isActive = globalIndex === activeIndex;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(globalIndex)}
                            onClick={item.action}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[12px] text-left transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[var(--accent)] text-white'
                                : 'text-[var(--navy)] hover:bg-[var(--tint)]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  isActive ? 'text-white' : 'text-[var(--accent-ink)]'
                                }`}
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate">{item.label}</p>
                                {item.subtitle && (
                                  <p
                                    className={`text-xs truncate ${
                                      isActive ? 'text-white/80' : 'text-[var(--muted)]'
                                    }`}
                                  >
                                    {item.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>
                            <ArrowRight
                              className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                                isActive ? 'opacity-100 text-white' : 'opacity-0'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="px-4 py-2.5 border-t border-[var(--line)] bg-[var(--cream)]/60 flex items-center justify-between text-[11px] font-mono text-[var(--muted)]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
              </div>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
