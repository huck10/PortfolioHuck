import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  Box,
  Check,
  Clock,
  Copy,
  FileText,
  FolderKanban,
  Home,
  MessageSquare,
  Moon,
  Search,
  Sun,
  Terminal,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { formatCategoryLabel } from '../data/portfolio';
import type { ThemeMode } from '../hooks/useTheme';
import type { PageId } from './ProfileRail';

type PaletteFilter = 'all' | 'game' | 'web' | 'live' | 'saved';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
  onOpenProject: (projectId: string) => void;
  onOpenTerminal: () => void;
  onCopyEmail: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  recentIds: string[];
  bookmarks: string[];
}

interface CommandItem {
  id: string;
  group: 'Recent' | 'Pages' | 'Projects' | 'Quick Actions';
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
  onOpenTerminal,
  onCopyEmail,
  theme,
  onToggleTheme,
  recentIds,
  bookmarks,
}: CommandPaletteProps) {
  const { data } = usePortfolio();
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<PaletteFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [justCopied, setJustCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setFilterMode('all');
    setActiveIndex(0);
    setJustCopied(false);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const recents: CommandItem[] = recentIds
      .map((id) => data.projects.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4)
      .map((p) => ({
        id: `recent-${p.id}`,
        group: 'Recent',
        label: p.title,
        subtitle: `Recently viewed · ${formatCategoryLabel(p.category)}`,
        keywords: [p.title, p.category, p.year, ...p.technologies].join(' ').toLowerCase(),
        icon: Clock,
        action: () => {
          onOpenProject(p.id);
          onClose();
        },
      }));

    const pages: CommandItem[] = [
      { id: 'pg-home', group: 'Pages', label: 'Home', subtitle: 'Overview dashboard', keywords: 'home dashboard main overview', icon: Home, action: () => { onNavigate('home'); onClose(); } },
      { id: 'pg-projects', group: 'Pages', label: 'Projects', subtitle: `${data.projects.length} games & web builds`, keywords: 'projects games web unity work', icon: FolderKanban, action: () => { onNavigate('projects'); onClose(); } },
      { id: 'pg-diorama', group: 'Pages', label: '3D Diorama', subtitle: 'Barlin Street, Porta Mariae & Plaza Barlin', keywords: '3d diorama threejs barlin porta mariae cathedral plaza statue', icon: Box, action: () => { onNavigate('diorama'); onClose(); } },
      { id: 'pg-skills', group: 'Pages', label: 'Skills & Tools', subtitle: `${data.skills.length} skill groups`, keywords: 'skills tools stack languages', icon: Wrench, action: () => { onNavigate('skills'); onClose(); } },
      { id: 'pg-about', group: 'Pages', label: 'About', subtitle: 'Bio, school & focus areas', keywords: 'about bio education school', icon: User, action: () => { onNavigate('about'); onClose(); } },
      { id: 'pg-awards', group: 'Pages', label: 'Awards & Timeline', subtitle: `${data.credentials.length} awards, roles & school`, keywords: 'awards timeline experience certificates', icon: Award, action: () => { onNavigate('awards'); onClose(); } },
      { id: 'pg-resume', group: 'Pages', label: 'Resume Preview', subtitle: 'Filterable CV & PDF viewer', keywords: 'resume cv pdf preview download', icon: FileText, action: () => { onNavigate('resume'); onClose(); } },
      { id: 'pg-contact', group: 'Pages', label: 'Contact', subtitle: 'Send a message or attach saved work', keywords: 'contact email hire message', icon: MessageSquare, action: () => { onNavigate('contact'); onClose(); } },
    ];

    const matchedProjects = data.projects.filter((p) => {
      if (filterMode === 'game') {
        return (
          p.category === 'Game Development' ||
          p.category === 'Online Multiplayer Games' ||
          p.category === 'Self-Commissioned Web Games'
        );
      }
      if (filterMode === 'web') {
        return p.category === 'Web Development' || p.category === 'Self-Commissioned Web Games';
      }
      if (filterMode === 'live') {
        return Boolean(p.links.liveUrl);
      }
      if (filterMode === 'saved') {
        return bookmarks.includes(p.id);
      }
      return true;
    });

    const projects: CommandItem[] = matchedProjects.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: p.title,
      subtitle: `${formatCategoryLabel(p.category)} · ${p.year}${bookmarks.includes(p.id) ? ' · Saved' : ''}`,
      keywords: [p.title, p.subtitle, p.category, p.year, ...p.technologies, ...p.keywords].join(' ').toLowerCase(),
      icon: bookmarks.includes(p.id) ? Bookmark : FolderKanban,
      action: () => {
        onOpenProject(p.id);
        onClose();
      },
    }));

    const actions: CommandItem[] = [
      {
        id: 'act-terminal',
        group: 'Quick Actions',
        label: 'Open Dev Terminal',
        subtitle: 'Press ~ anywhere for commands & trivia',
        keywords: 'terminal console shell cli command easter egg secret',
        icon: Terminal,
        action: () => {
          onClose();
          onOpenTerminal();
        },
      },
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

    if (filterMode !== 'all') {
      return projects;
    }
    return [...recents, ...pages, ...actions, ...projects];
  }, [
    data.projects,
    data.skills.length,
    data.credentials.length,
    data.profile.email,
    recentIds,
    bookmarks,
    filterMode,
    theme,
    justCopied,
    onNavigate,
    onClose,
    onOpenProject,
    onOpenTerminal,
    onToggleTheme,
    onCopyEmail,
  ]);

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
  }, [query, filterMode]);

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

  const groupedOrder: CommandItem['group'][] = ['Recent', 'Pages', 'Quick Actions', 'Projects'];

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
                placeholder="Search pages, projects, skills, or commands..."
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

            {/* Quick Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b border-[var(--line)] bg-[var(--cream)]/50">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'game', label: 'Game Dev' },
                  { id: 'web', label: 'Web Dev' },
                  { id: 'live', label: 'Has Live Link' },
                  { id: 'saved', label: `Saved (${bookmarks.length})` },
                ] as { id: PaletteFilter; label: string }[]
              ).map((chip) => {
                const active = filterMode === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFilterMode(chip.id)}
                    className={`min-h-[26px] px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--paper)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Results List */}
            <div className="max-h-[54vh] overflow-y-auto shell-scroll p-2 space-y-2">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--muted)]">
                  {filterMode === 'saved'
                    ? 'No saved projects yet. Bookmark any project to keep it here.'
                    : `No results for “${query}”`}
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
                <span>~ Terminal</span>
              </div>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
