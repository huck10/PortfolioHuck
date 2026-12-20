/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUp, Check } from 'lucide-react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { useTheme } from './hooks/useTheme';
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

  const panelRef = useRef<HTMLElement>(null);
  const [activePage, setActivePage] = useState<PageId>(() =>
    typeof window !== 'undefined' ? parseHashToPage(window.location.hash) : 'home'
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [modalContextIds, setModalContextIds] = useState<string[] | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [projectSearchPreset, setProjectSearchPreset] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const handleCopyEmail = useCallback(async () => {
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
    setActivePage(page);
    setShowScrollTop(false);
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

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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

  // Track scroll position for floating Back-to-Top button
  useEffect(() => {
    const panel = panelRef.current;
    const onScroll = () => {
      const panelTop = panel ? panel.scrollTop : 0;
      const winTop = typeof window !== 'undefined' ? window.scrollY : 0;
      setShowScrollTop(Math.max(panelTop, winTop) > 320);
    };
    panel?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      panel?.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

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
      setModalContextIds(contextIds && contextIds.length > 0 ? contextIds : null);
      setSelectedProjectId(projectId);
    },
    []
  );

  const handleCloseModal = useCallback(() => {
    setSelectedProjectId(null);
  }, []);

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
      setSelectedProjectId(activeIds[nextIndex]);
    },
    [selectedProject, activeIds]
  );

  const handleNavigateHash = useCallback(
    (hash: string) => {
      navigateToPage(parseHashToPage(hash));
    },
    [navigateToPage]
  );

  return (
    <div className="relative min-h-[100dvh] min-[1100px]:h-[100dvh] min-[1100px]:overflow-hidden bg-[var(--cream)] text-[var(--navy)] flex flex-col min-[1100px]:flex-row">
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
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setPaletteOpen(true)}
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
              />
            )}
            {activePage === 'diorama' && <CraftStage3D onToast={showToast} />}
            {activePage === 'skills' && <Skills onOpenProject={(id) => handleOpenProject(id)} />}
            {activePage === 'about' && <About />}
            {activePage === 'awards' && <Achievements />}
            {activePage === 'resume' && <ResumePage />}
            {activePage === 'contact' && <Contact />}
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

      {/* Subtle Copy Email Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] px-4 py-2.5 rounded-full bg-[var(--navy)] text-[var(--cream)] text-xs font-medium shadow-[0_18px_36px_-14px_rgba(0,0,0,0.45)] inline-flex items-center gap-2 pointer-events-none"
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
        onCopyEmail={handleCopyEmail}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <ProjectModal
        project={selectedProject}
        onClose={handleCloseModal}
        onNavigate={handleCycleModal}
        onNavigateHash={handleNavigateHash}
        hasMultiple={activeIds.length > 1}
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
