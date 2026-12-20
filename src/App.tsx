/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUp, Check } from 'lucide-react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { useTheme } from './hooks/useTheme';
import { usePortfolioPreferences } from './hooks/usePortfolioPreferences';
import { uiAudio } from './lib/uiAudio';
import { ProfileRail, type PageId } from './components/ProfileRail';
import { BentoHome } from './components/BentoHome';
import { CraftStage3D } from './components/CraftStage3D';
import { About } from './components/About';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { Achievements } from './components/Achievements';
import { ResumePage } from './components/ResumePage';
import { Contact } from './components/Contact';
import { ProjectModal } from './components/ProjectModal';
import { CommandPalette } from './components/CommandPalette';
import { DevTerminal } from './components/DevTerminal';

const VALID_PAGES: PageId[] = [
  'home',
  'projects',
  'diorama',
  'skills',
  'about',
  'awards',
  'resume',
  'contact',
];

function parseHashToPage(hash: string): PageId {
  const cleaned = hash.replace(/^#\/?/, '').toLowerCase();
  if (cleaned === 'achievements') return 'awards';
  if (VALID_PAGES.includes(cleaned as PageId)) return cleaned as PageId;
  return 'home';
}

function PortfolioShell() {
  const { data } = usePortfolio();
  const projects = data.projects;
  const email = data.profile.email;
  const { theme, toggleTheme } = useTheme();
  const prefs = usePortfolioPreferences();

  const panelRef = useRef<HTMLElement>(null);
  const [activePage, setActivePage] = useState<PageId>(() =>
    typeof window !== 'undefined' ? parseHashToPage(window.location.hash) : 'home'
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [modalContextIds, setModalContextIds] = useState<string[] | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [projectSearchPreset, setProjectSearchPreset] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    uiAudio.playOpen();
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(true);
      showToast(`Copied ${email}`);
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      showToast(email);
    }
  }, [email, showToast]);

  const navigateToPage = useCallback((page: PageId) => {
    uiAudio.playNav();
    setActivePage(page);
    setShowScrollTop(false);
    setScrollProgress(0);
    if (typeof window !== 'undefined') {
      const nextHash = page === 'home' ? '' : `#${page}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(
          null,
          '',
          nextHash || window.location.pathname + window.location.search
        );
      }
    }
    if (panelRef.current) {
      panelRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleFilterProjectsByTech = useCallback(
    (tech: string) => {
      setProjectSearchPreset(tech);
      navigateToPage('projects');
    },
    [navigateToPage]
  );

  // Global keyboard shortcuts: Cmd/Ctrl+K (Search), ~ / ` (Dev Terminal), J / K (Next/Prev page)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (isTyping || paletteOpen || selectedProjectId) return;

      if (e.key === '`' || e.key === '~') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
        uiAudio.playToggle(true);
      } else if (!terminalOpen && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key.toLowerCase() === 'j') {
          const idx = VALID_PAGES.indexOf(activePage);
          const nextPage = VALID_PAGES[(idx + 1) % VALID_PAGES.length];
          navigateToPage(nextPage);
        } else if (e.key.toLowerCase() === 'k') {
          const idx = VALID_PAGES.indexOf(activePage);
          const prevPage = VALID_PAGES[(idx - 1 + VALID_PAGES.length) % VALID_PAGES.length];
          navigateToPage(prevPage);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, navigateToPage, paletteOpen, selectedProjectId, terminalOpen]);

  // Hash / browser back-forward sync
  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseHashToPage(window.location.hash));
      if (panelRef.current) {
        panelRef.current.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  // Track scroll position for Back-to-Top button + subtle top Reading Progress Bar
  useEffect(() => {
    const panel = panelRef.current;
    const onScroll = () => {
      const panelTop = panel ? panel.scrollTop : 0;
      const panelMax = panel ? Math.max(panel.scrollHeight - panel.clientHeight, 0) : 0;
      const winTop = typeof window !== 'undefined' ? window.scrollY : 0;
      const winMax =
        typeof window !== 'undefined'
          ? Math.max(document.documentElement.scrollHeight - window.innerHeight, 0)
          : 0;

      const isPanelScrollable = panelMax > 20;
      const ratio = isPanelScrollable
        ? panelTop / panelMax
        : winMax > 0
        ? winTop / winMax
        : 0;

      setScrollProgress(Math.max(0, Math.min(1, ratio)));
      setShowScrollTop(Math.max(panelTop, winTop) > 320);
    };
    onScroll();
    panel?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      panel?.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, [activePage]);

  const scrollToTop = () => {
    panelRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeIds = useMemo(
    () => (modalContextIds && modalContextIds.length > 0 ? modalContextIds : projects.map((p) => p.id)),
    [modalContextIds, projects]
  );

  const handleOpenProject = useCallback(
    (projectId: string, contextIds?: string[]) => {
      uiAudio.playOpen();
      prefs.recordRecent(projectId);
      setModalContextIds(contextIds && contextIds.length > 0 ? contextIds : null);
      setSelectedProjectId(projectId);
    },
    [prefs]
  );

  const handleCloseModal = useCallback(() => {
    setSelectedProjectId(null);
  }, []);

  const handleToggleBookmark = useCallback(
    (projectId: string) => {
      const added = prefs.toggleBookmark(projectId);
      const proj = projects.find((p) => p.id === projectId);
      if (proj) {
        showToast(added ? `Saved ${proj.title} to shortlist` : `Removed ${proj.title} from shortlist`);
      }
    },
    [prefs, projects, showToast]
  );

  const handleToggleCompare = useCallback(
    (projectId: string) => {
      const status = prefs.toggleCompare(projectId);
      const proj = projects.find((p) => p.id === projectId);
      if (proj && status === 'added') showToast(`Pinned ${proj.title} for comparison`);
      if (proj && status === 'full') showToast(`Swapped into compare slot: ${proj.title}`);
    },
    [prefs, projects, showToast]
  );

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? null,
    [projects, selectedProjectId]
  );

  const handleCycleModal = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProject || activeIds.length < 2) return;
      const currentIndex = activeIds.indexOf(selectedProject.id);
      const baseIndex = currentIndex === -1 ? 0 : currentIndex;
      const nextIndex =
        direction === 'next'
          ? (baseIndex + 1) % activeIds.length
          : (baseIndex - 1 + activeIds.length) % activeIds.length;
      const nextId = activeIds[nextIndex];
      prefs.recordRecent(nextId);
      setSelectedProjectId(nextId);
    },
    [selectedProject, activeIds, prefs]
  );

  const handleNavigateHash = useCallback(
    (hash: string) => {
      navigateToPage(parseHashToPage(hash));
    },
    [navigateToPage]
  );

  const handleToggleTheme = useCallback(() => {
    uiAudio.playToggle(theme === 'light');
    toggleTheme();
  }, [theme, toggleTheme]);

  return (
    <div className="relative min-h-[100dvh] min-[1100px]:h-[100dvh] min-[1100px]:overflow-hidden bg-[var(--cream)] text-[var(--navy)] flex flex-col min-[1100px]:flex-row">
      {/* Subtle Top Reading Progress Bar */}
      <div
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[var(--accent)] origin-left z-[85] pointer-events-none transition-transform duration-75"
      />

      <a
        href="#main-panel"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[var(--accent)] focus:text-[var(--on-accent)] focus:text-xs focus:font-semibold"
      >
        Skip to content
      </a>

      <ProfileRail
        activePage={activePage}
        onNavigate={navigateToPage}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSearch={() => setPaletteOpen(true)}
        onOpenTerminal={() => setTerminalOpen(true)}
        sfxEnabled={prefs.sfxEnabled}
        onToggleSfx={() => {
          prefs.toggleSfx();
          showToast(!prefs.sfxEnabled ? 'UI sound effects enabled' : 'UI sound effects muted');
        }}
        onCopyEmail={handleCopyEmail}
        emailCopied={emailCopied}
      />

      <main
        id="main-panel"
        ref={panelRef}
        className="relative z-10 flex-1 min-w-0 min-[1100px]:h-full min-[1100px]:overflow-y-auto shell-scroll bg-[var(--cream)]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-full flex flex-col"
          >
            {activePage === 'home' && (
              <BentoHome
                onNavigate={navigateToPage}
                onOpenProject={(id) => handleOpenProject(id)}
                onFilterProjectsByTech={handleFilterProjectsByTech}
                onCopyEmail={handleCopyEmail}
                emailCopied={emailCopied}
              />
            )}
            {activePage === 'projects' && (
              <Projects
                onOpenProject={handleOpenProject}
                initialSearchQuery={projectSearchPreset}
                onClearInitialSearch={() => setProjectSearchPreset('')}
                bookmarks={prefs.bookmarks}
                onToggleBookmark={handleToggleBookmark}
                compareIds={prefs.compareIds}
                onToggleCompare={handleToggleCompare}
                onClearCompare={prefs.clearCompare}
              />
            )}
            {activePage === 'diorama' && <CraftStage3D onToast={showToast} />}
            {activePage === 'skills' && <Skills onOpenProject={(id) => handleOpenProject(id)} />}
            {activePage === 'about' && <About />}
            {activePage === 'awards' && <Achievements />}
            {activePage === 'resume' && <ResumePage />}
            {activePage === 'contact' && (
              <Contact bookmarks={prefs.bookmarks} onToast={showToast} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Scroll-to-Top button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.85, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 10 }}
            transition={{ duration: 0.18 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-[var(--accent)] text-white shadow-[0_14px_30px_-10px_rgba(var(--accent-rgb),0.6)] grid place-items-center cursor-pointer hover:bg-[var(--accent-hover)] transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Subtle Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-20 right-6 sm:right-auto sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2 z-[80] px-4 py-2.5 rounded-full bg-[var(--navy)] text-[var(--cream)] text-xs font-medium shadow-[0_18px_36px_-14px_rgba(0,0,0,0.45)] inline-flex items-center gap-2 pointer-events-none"
          >
            <Check className="w-3.5 h-3.5 text-[var(--success)]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigateToPage}
        onOpenProject={(id) => handleOpenProject(id)}
        onOpenTerminal={() => setTerminalOpen(true)}
        onCopyEmail={handleCopyEmail}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        recentIds={prefs.recentIds}
        bookmarks={prefs.bookmarks}
      />

      <DevTerminal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onNavigate={navigateToPage}
        onOpenProject={(id) => handleOpenProject(id)}
        onToggleTheme={handleToggleTheme}
        onToggleSfx={prefs.toggleSfx}
        sfxEnabled={prefs.sfxEnabled}
        bookmarks={prefs.bookmarks}
      />

      <ProjectModal
        project={selectedProject}
        onClose={handleCloseModal}
        onNavigate={handleCycleModal}
        onNavigateHash={handleNavigateHash}
        hasMultiple={activeIds.length > 1}
        isBookmarked={selectedProject ? prefs.bookmarks.includes(selectedProject.id) : false}
        onToggleBookmark={handleToggleBookmark}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        <PortfolioShell />
      </PortfolioProvider>
    </MotionConfig>
  );
}
