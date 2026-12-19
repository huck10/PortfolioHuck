/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { CustomCursor } from './components/CustomCursor';
import { ReadingProgressBar } from './components/ReadingProgressBar';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CraftStage3D } from './components/CraftStage3D';
import { About } from './components/About';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { Achievements } from './components/Achievements';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { ScrollToTop } from './components/ScrollToTop';

function PortfolioShell() {
  const { data } = usePortfolio();
  const projects = data.projects;

  const mainRef = useRef<HTMLElement>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [modalContextIds, setModalContextIds] = useState<string[] | null>(null);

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

  return (
    <div className="relative min-h-screen bg-[#0A0A0B] text-[#F3F1ED] flex flex-col">
      {/* Subtle atmospheric film-grain texture */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-30 studio-grain" />

      <ReadingProgressBar targetRef={mainRef} />
      <CustomCursor />

      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:bg-[#E5A93C] focus:text-[#0A0A0B] focus:text-xs focus:font-semibold focus:rounded-md"
      >
        Skip to content
      </a>

      <Navbar />

      <main ref={mainRef} className="flex-1">
        <Hero />
        <CraftStage3D />
        <About />
        <Projects onOpenProject={handleOpenProject} />
        <Skills onOpenProject={(id) => handleOpenProject(id)} />
        <Achievements />
        <Contact />
      </main>

      <Footer />
      <ScrollToTop />

      <ProjectModal
        project={selectedProject}
        onClose={handleCloseModal}
        onNavigate={handleCycleModal}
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
