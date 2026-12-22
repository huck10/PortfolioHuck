import { useEffect, useState } from 'react';
import {
  Award,
  Box,
  Check,
  Clock,
  FileText,
  FolderKanban,
  Github,
  Home,
  Mail,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Sun,
  Terminal,
  User,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import type { ThemeMode, ThemeToggleOrigin } from '../hooks/useTheme';
import type { AccentPalette } from '../hooks/usePortfolioPreferences';

export type PageId =
  | 'home'
  | 'projects'
  | 'diorama'
  | 'skills'
  | 'about'
  | 'awards'
  | 'resume'
  | 'contact';

interface ProfileRailProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  theme: ThemeMode;
  onToggleTheme: (origin?: ThemeToggleOrigin) => void;
  accent?: AccentPalette;
  onChangeAccent?: (accent: AccentPalette) => void;
  onOpenSearch: () => void;
  onOpenTerminal?: () => void;
  sfxEnabled?: boolean;
  onToggleSfx?: () => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
}

const ACCENT_SWATCHES: { id: AccentPalette; label: string; color: string }[] = [
  { id: 'cobalt', label: 'Cobalt accent', color: '#0059B3' },
  { id: 'ember', label: 'Ember accent', color: '#C45123' },
  { id: 'emerald', label: 'Emerald accent', color: '#16794F' },
];

const PRIMARY_NAV: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'diorama', label: '3D Diorama', icon: Box },
  { id: 'skills', label: 'Skills & Tools', icon: Wrench },
];

const SECONDARY_NAV: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'about', label: 'About', icon: User },
  { id: 'awards', label: 'Awards & Timeline', icon: Award },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'contact', label: 'Contact', icon: MessageSquare },
];

function useNagaTime() {
  const getTime = () => {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(now);
    const hour24 = Number(
      new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila',
        hour: 'numeric',
        hour12: false,
      }).format(now)
    );
    const online = hour24 >= 9 && hour24 < 22;
    return {
      time: formatted,
      status: online ? 'Usually online' : 'Replying soon',
      online,
    };
  };

  const [state, setState] = useState(getTime);

  useEffect(() => {
    const id = window.setInterval(() => setState(getTime()), 30000);
    return () => window.clearInterval(id);
  }, []);

  return state;
}

export function ProfileRail({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
  accent = 'cobalt',
  onChangeAccent,
  onOpenSearch,
  onOpenTerminal,
  sfxEnabled = false,
  onToggleSfx,
  onCopyEmail,
  emailCopied,
}: ProfileRailProps) {
  const { data } = usePortfolio();
  const profile = data.profile;
  const socialLinks = data.socialLinks;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const nagaTime = useNagaTime();

  const githubLink = socialLinks.find((s) => s.label.toLowerCase().includes('github') && s.url)?.url;
  const itchLink = socialLinks.find((s) => s.label.toLowerCase().includes('itch') && s.url)?.url;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const handleSelect = (page: PageId) => {
    setDrawerOpen(false);
    onNavigate(page);
  };

  const renderRailContent = (isDrawer = false) => (
    <div className="flex flex-col items-center min-h-full">
      {/* Avatar Portrait — lifted & reframed so face sits higher in the circle */}
      <motion.button
        type="button"
        onClick={() => handleSelect('about')}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        aria-label="Go to About page"
        className="relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-full"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(var(--accent-rgb),0.22),transparent_68%)] blur-xl opacity-75 group-hover:opacity-100 transition-opacity"
        />
        <div className="relative w-[116px] h-[116px] xl:w-[132px] xl:h-[132px] rounded-full overflow-hidden border-2 border-[var(--line-strong)] bg-[#141416] shadow-[0_18px_36px_-18px_rgba(6,12,26,0.42)]">
          <img
            src={profile.about.portrait}
            alt={profile.about.portraitAlt}
            className="w-full h-full object-cover object-[50%_30%] scale-[1.22] transition-transform duration-500 group-hover:scale-[1.28]"
          />
        </div>
      </motion.button>

      {/* Name & Handle */}
      <h1 className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[var(--navy)] text-center leading-tight">
        {profile.brandName}
      </h1>
      <p className="mt-0.5 text-[12.5px] text-[var(--muted)] text-center inline-flex items-center gap-1.5">
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--success)] opacity-60" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--success)]" />
        </span>
        <span>@huck10 · Naga City</span>
      </p>

      {/* Action Icon Row: Theme Toggle + Social Circles + Copy Email */}
      <div className="mt-3 flex items-center gap-1.5">
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.92 }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onToggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
          }}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          className="w-10 h-10 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer shadow-[0_8px_20px_-14px_rgba(6,12,26,0.35)]"
        >
          {theme === 'light' ? <Moon className="w-[17px] h-[17px]" /> : <Sun className="w-[17px] h-[17px]" />}
        </motion.button>

        {githubLink && (
          <motion.a
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            href={githubLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
            className="w-10 h-10 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] hover:text-[var(--accent-ink)] hover:border-[var(--line-strong)] transition-colors shadow-[0_8px_20px_-14px_rgba(6,12,26,0.35)]"
          >
            <Github className="w-[17px] h-[17px]" />
          </motion.a>
        )}

        {itchLink && (
          <motion.a
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            href={itchLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="itch.io"
            title="itch.io"
            className="w-10 h-10 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] hover:text-[var(--accent-ink)] hover:border-[var(--line-strong)] transition-colors text-[11px] font-bold shadow-[0_8px_20px_-14px_rgba(6,12,26,0.35)]"
          >
            itch
          </motion.a>
        )}

        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.92 }}
          onClick={onCopyEmail}
          aria-label="Copy Karl's email address"
          title={emailCopied ? 'Copied!' : `Copy ${profile.email}`}
          className="w-10 h-10 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] hover:text-[var(--accent-ink)] hover:border-[var(--line-strong)] transition-colors cursor-pointer shadow-[0_8px_20px_-14px_rgba(6,12,26,0.35)]"
        >
          {emailCopied ? (
            <Check className="w-[17px] h-[17px] text-[var(--success)]" />
          ) : (
            <Mail className="w-[17px] h-[17px]" />
          )}
        </motion.button>

        {profile.resumeUrl && (
          <motion.a
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Resume PDF"
            title="Resume (PDF)"
            className="w-10 h-10 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] hover:text-[var(--accent-ink)] hover:border-[var(--line-strong)] transition-colors shadow-[0_8px_20px_-14px_rgba(6,12,26,0.35)]"
          >
            <FileText className="w-[17px] h-[17px]" />
          </motion.a>
        )}
      </div>

      {/* Quick Utility Row: Search + Dev Terminal + UI SFX */}
      <div className="mt-3 flex items-center gap-1.5 w-full">
        {onToggleSfx && (
          <button
            type="button"
            onClick={onToggleSfx}
            aria-pressed={sfxEnabled}
            title={sfxEnabled ? 'Mute UI sound effects' : 'Enable subtle UI sound effects'}
            className={`flex-1 h-8 px-2.5 rounded-full inline-flex items-center justify-center gap-1.5 text-[11px] font-medium border transition-colors cursor-pointer ${
              sfxEnabled
                ? 'bg-[var(--accent)]/12 text-[var(--accent-ink)] border-[var(--accent)]/40'
                : 'bg-[var(--white)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
            }`}
          >
            {sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{sfxEnabled ? 'SFX On' : 'SFX Off'}</span>
          </button>
        )}
        {onOpenTerminal && (
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenTerminal();
            }}
            title="Open Dev Terminal (~)"
            className="flex-1 h-8 px-2.5 rounded-full inline-flex items-center justify-center gap-1.5 text-[11px] font-mono bg-[var(--white)] text-[var(--muted)] border border-[var(--line)] hover:text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
            <span>~/term</span>
          </button>
        )}
        {onChangeAccent && (
          <div
            role="group"
            aria-label="Accent color theme"
            className="h-8 px-2 rounded-full bg-[var(--white)] border border-[var(--line)] inline-flex items-center gap-1.5 shrink-0"
          >
            {ACCENT_SWATCHES.map((swatch) => {
              const selected = accent === swatch.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => onChangeAccent(swatch.id)}
                  aria-label={swatch.label}
                  aria-pressed={selected}
                  title={swatch.label}
                  style={{ backgroundColor: swatch.color }}
                  className={`w-3.5 h-3.5 rounded-full cursor-pointer transition-transform ${
                    selected
                      ? 'scale-115 ring-2 ring-offset-1 ring-offset-[var(--white)] ring-[var(--navy)]'
                      : 'opacity-70 hover:opacity-100 hover:scale-110'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Search / Command Palette Trigger */}
      <button
        type="button"
        onClick={() => {
          setDrawerOpen(false);
          onOpenSearch();
        }}
        className="mt-3 w-full min-h-[38px] px-3.5 py-1.5 rounded-[13px] flex items-center justify-between gap-3 bg-[var(--white)] border border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--navy)] transition-colors text-xs cursor-pointer shadow-[0_6px_16px_-14px_rgba(6,12,26,0.3)]"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Search className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" />
          <span className="truncate">Quick jump...</span>
        </span>
        <kbd className="font-mono text-[10px] leading-none px-1.5 py-1 rounded-[6px] bg-[var(--cream)] border border-[var(--line)] text-[var(--muted)] shrink-0 whitespace-nowrap">
          Ctrl K
        </kbd>
      </button>

      {/* Navigation Groups with shared-element sliding pill */}
      <nav aria-label="Portfolio pages" className="w-full mt-3.5 pt-3 border-t border-[var(--line)]">
        <ul className="flex flex-col gap-0.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative w-full flex items-center gap-3 h-10 px-3.5 rounded-[13px] text-[14px] transition-colors cursor-pointer ${
                    active
                      ? 'text-[var(--navy)] font-semibold'
                      : 'text-[var(--muted)] font-medium hover:text-[var(--navy)] hover:bg-[var(--white)]/60'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={isDrawer ? 'drawer-active-pill' : 'rail-active-pill'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[14px] bg-[var(--white)] border border-[var(--line)] shadow-[0_8px_20px_-16px_rgba(6,12,26,0.35)]"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-[18px] h-[18px] shrink-0 transition-transform ${
                      active ? 'text-[var(--accent-ink)]' : 'opacity-80'
                    }`}
                  />
                  <span className="relative z-10">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <ul className="flex flex-col gap-0.5 mt-2.5 pt-2.5 border-t border-[var(--line)]">
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative w-full flex items-center gap-3 h-10 px-3.5 rounded-[13px] text-[14px] transition-colors cursor-pointer ${
                    active
                      ? 'text-[var(--navy)] font-semibold'
                      : 'text-[var(--muted)] font-medium hover:text-[var(--navy)] hover:bg-[var(--white)]/60'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={isDrawer ? 'drawer-active-pill' : 'rail-active-pill'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[14px] bg-[var(--white)] border border-[var(--line)] shadow-[0_8px_20px_-16px_rgba(6,12,26,0.35)]"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-[18px] h-[18px] shrink-0 transition-transform ${
                      active ? 'text-[var(--accent-ink)]' : 'opacity-80'
                    }`}
                  />
                  <span className="relative z-10">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Live Naga City Local Time & Bottom Copyright */}
      <div className="w-full mt-auto pt-4 border-t border-[var(--line)] space-y-2.5 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--white)] border border-[var(--line)] text-[11px] font-mono text-[var(--muted)]">
          <Clock className="w-3 h-3 text-[var(--accent-ink)] shrink-0" />
          <span className="tabular-nums text-[var(--navy)] font-medium">{nagaTime.time}</span>
          <span>PHT</span>
          <span aria-hidden="true">·</span>
          <span className={nagaTime.online ? 'text-[var(--success)]' : 'text-[var(--muted)]'}>
            {nagaTime.status}
          </span>
        </div>
        <div className="text-[11px] leading-relaxed text-[var(--muted)]">
          <p>© {new Date().getFullYear()} {profile.fullName}</p>
          <p className="opacity-80">{profile.roleTitle}</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Profile Rail (>= 1100px) */}
      <aside className="hidden min-[1100px]:flex flex-col relative z-20 w-[308px] shrink-0 h-full px-5 pt-5 pb-4 overflow-y-auto shell-scroll border-r border-[var(--line)] bg-[var(--cream)]">
        {renderRailContent(false)}
      </aside>

      {/* Mobile / Tablet Compact Top Bar (< 1100px) */}
      <header className="min-[1100px]:hidden sticky top-0 inset-x-0 z-40 h-16 px-4 sm:px-6 flex items-center justify-between gap-3 bg-[var(--cream)]/95 backdrop-blur-md border-b border-[var(--line)]">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 min-w-0 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full overflow-hidden border border-[var(--line-strong)] bg-[#141416] shrink-0">
            <img
              src={profile.about.portrait}
              alt={profile.about.portraitAlt}
              className="w-full h-full object-cover object-[50%_30%] scale-[1.22]"
            />
          </div>
          <div className="text-left min-w-0">
            <p className="text-sm font-bold text-[var(--navy)] leading-tight truncate">
              {profile.brandName}
            </p>
            <p className="text-[11px] text-[var(--muted)] truncate">
              {activePage === 'home' ? 'Home' : [...PRIMARY_NAV, ...SECONDARY_NAV].find((n) => n.id === activePage)?.label}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Quick search"
            className="w-10 h-10 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onToggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
            }}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="w-10 h-10 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="w-10 h-10 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setDrawerOpen(false)}
            className="min-[1100px]:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-start"
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-[min(310px,86vw)] h-full bg-[var(--cream)] border-r border-[var(--line)] px-6 pt-10 pb-6 overflow-y-auto shell-scroll"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full grid place-items-center bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {renderRailContent(true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
