import { useMemo, useState } from 'react';
import { AlertCircle, ArrowUpDown, ArrowUpRight, RefreshCw, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectCategory, ProjectItem, ProjectSortOption } from '../data/portfolio';
import { ParallaxMedia } from './ParallaxMedia';
import { TiltFrame3D } from './TiltFrame3D';
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT, ScrollReveal } from './ScrollReveal';
import { StatusIndicator } from './StatusIndicator';

const CATEGORIES: ProjectCategory[] = [
  'All Projects',
  'Game Development',
  'Web Development',
  'Other Projects',
  'Self-Commissioned Web Games',
];

const SORT_OPTIONS: { value: ProjectSortOption; label: string }[] = [
  { value: 'featured', label: 'Sort: Featured' },
  { value: 'newest', label: 'Sort: Newest' },
  { value: 'oldest', label: 'Sort: Oldest' },
  { value: 'title', label: 'Sort: Title (A–Z)' },
];

interface ProjectsProps {
  onOpenProject: (projectId: string, contextIds?: string[]) => void;
}

function isWebCategory(category: ProjectItem['category']): boolean {
  return category === 'Web Development' || category === 'Self-Commissioned Web Games';
}

function getMediaSurface(src: string): 'dark' | 'light' {
  return src.includes('Q__2__154402b1') ? 'light' : 'dark';
}

function getWebChromeMeta(project: ProjectItem): { label: string; tag: string } {
  let host = project.id;
  if (project.links.liveUrl) {
    try {
      host = new URL(project.links.liveUrl).hostname;
    } catch {
      host = project.links.liveUrl.replace(/^https?:\/\//, '').split('/')[0] || project.id;
    }
  }
  if (project.category === 'Self-Commissioned Web Games') {
    return { label: host, tag: 'Self-Commissioned Web Game' };
  }
  return { label: host, tag: 'Web System' };
}

function WebViewportChrome({ label, tag }: { label: string; tag: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#16161B] border-b border-white/[0.08] text-[11px] font-mono text-[#8A8680]"
    >
      <span className="truncate">{label}</span>
      <span className="text-[#E5A93C] shrink-0">{tag}</span>
    </div>
  );
}

export function Projects({ onOpenProject }: ProjectsProps) {
  const { data, loading, refreshing, error, refresh } = usePortfolio();
  const projects = data.projects;

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All Projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ProjectSortOption>('featured');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    const matches = projects.filter((project) => {
      const categoryMatch =
        activeCategory === 'All Projects' || project.category === activeCategory;
      if (!categoryMatch) return false;

      if (!normalizedQuery) return true;

      const haystack = [
        project.title,
        project.subtitle,
        project.category,
        project.status,
        project.role,
        project.summary,
        ...project.technologies,
        ...project.keywords,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'featured') {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return projects.indexOf(a) - projects.indexOf(b);
      }
      if (sortBy === 'newest') return Number(b.year) - Number(a.year);
      if (sortBy === 'oldest') return Number(a.year) - Number(b.year);
      return a.title.localeCompare(b.title);
    });
  }, [projects, activeCategory, normalizedQuery, sortBy]);

  const visibleIds = useMemo(() => filteredProjects.map((p) => p.id), [filteredProjects]);
  const featuredProject = filteredProjects[0] ?? null;
  const secondaryProjects = filteredProjects.slice(1);

  const hasActiveFilters =
    activeCategory !== 'All Projects' || normalizedQuery.length > 0 || sortBy !== 'featured';

  const resetFilters = () => {
    setActiveCategory('All Projects');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <section id="projects" className="py-20 sm:py-24 lg:py-28 border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section header + interactive category filter */}
        <ScrollReveal className="space-y-8 pb-10 border-b border-white/[0.08]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#8A8680] tabular-nums">02</span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-normal tracking-[-0.02em] text-[#F3F1ED]">
                  Selected Works
                </h2>
              </div>
              <p className="text-[15px] text-[#A8A49C] leading-[1.68]">
                Unity multiplayer prototypes, computer-vision games, and interactive web
                architecture. Filter by discipline, search technologies, or inspect full technical
                breakdowns.
              </p>
            </div>

            {/* Category filter bar */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#121215] border border-white/[0.08] rounded-lg self-start lg:self-auto"
            >
              {CATEGORIES.map((category) => {
                const count =
                  category === 'All Projects'
                    ? projects.length
                    : projects.filter((p) => p.category === category).length;
                const isActive = activeCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                      isActive
                        ? 'bg-[#E5A93C] text-[#0A0A0B]'
                        : 'text-[#A8A49C] hover:text-[#F3F1ED] hover:bg-white/[0.04]'
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`ml-1.5 font-mono tabular-nums text-[11px] ${
                        isActive ? 'text-[#0A0A0B]/80' : 'text-[#8A8680]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search & Sort toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-[#8A8680] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <label htmlFor="project-search" className="sr-only">
                Search projects by title, technology, or keyword
              </label>
              <input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, Unity, C#, React, or keyword..."
                className="w-full min-h-[42px] pl-10 pr-9 py-2 text-sm bg-[#121215] border border-white/[0.1] rounded-md text-[#F3F1ED] placeholder:text-[#8A8680] focus:outline-none focus:border-[#E5A93C] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded text-[#8A8680] hover:text-[#F3F1ED] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
              <p className="text-xs text-[#8A8680] font-mono tabular-nums">
                Showing {filteredProjects.length} of {projects.length}
              </p>

              <div className="relative inline-flex items-center">
                <ArrowUpDown
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-[#8A8680] absolute left-3 pointer-events-none"
                />
                <label htmlFor="project-sort" className="sr-only">
                  Sort projects
                </label>
                <select
                  id="project-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as ProjectSortOption)}
                  className="min-h-[42px] pl-8 pr-7 py-2 text-xs font-medium bg-[#121215] border border-white/[0.1] rounded-md text-[#F3F1ED] focus:outline-none focus:border-[#E5A93C] cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-[#121215] text-[#F3F1ED]">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {error && (
          <div
            role="alert"
            className="mt-8 p-4 rounded-lg border border-[#F26D5B]/35 bg-[#F26D5B]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#F26D5B]"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Could not refresh projects from Supabase ({error}). Showing cached view.</span>
            </div>
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={refreshing}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#F26D5B] text-[#0A0A0B] font-semibold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loading skeleton / Empty state / Non-repetitive asymmetric editorial gallery */}
        {loading ? (
          <div className="mt-12 space-y-14" aria-busy="true" aria-label="Loading projects">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-8 aspect-[16/9] rounded-xl bg-[#18181C] animate-pulse" />
              <div className="lg:col-span-4 space-y-4">
                <div className="h-4 w-40 rounded bg-[#18181C] animate-pulse" />
                <div className="h-8 w-3/4 rounded bg-[#18181C] animate-pulse" />
                <div className="h-20 w-full rounded bg-[#18181C] animate-pulse" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-12 border-t border-white/[0.08]">
              <div className="md:col-span-7 aspect-[4/3] rounded-xl bg-[#18181C] animate-pulse" />
              <div className="md:col-span-5 aspect-[4/3] rounded-xl bg-[#18181C] animate-pulse" />
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {filteredProjects.length === 0 ? (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className="mt-12 py-16 px-6 rounded-xl border border-white/[0.08] bg-[#111114] text-center space-y-4"
              >
                <p className="font-display text-2xl text-[#F3F1ED]">
                  {projects.length === 0
                    ? 'No published projects yet'
                    : 'No matching projects found'}
                </p>
                <p className="text-sm text-[#A8A49C] max-w-md mx-auto">
                  {projects.length === 0 ? (
                    'Publish projects in Supabase or run the seed SQL migration to populate this gallery.'
                  ) : (
                    <>
                      No works match{' '}
                      {normalizedQuery ? (
                        <span className="text-[#F3F1ED]">&ldquo;{searchQuery.trim()}&rdquo;</span>
                      ) : (
                        'your selection'
                      )}{' '}
                      within <span className="text-[#E5A93C]">{activeCategory}</span>.
                    </>
                  )}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 bg-[#E5A93C] text-[#0A0A0B] text-xs font-semibold rounded-md hover:bg-[#F0B84F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                  >
                    Reset Search &amp; Filters
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={`${activeCategory}-${sortBy}-${normalizedQuery}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                className="mt-12 space-y-16"
              >
                {/* Dominant Lead Showcase */}
                {featuredProject && (
                  <motion.article
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={EDITORIAL_VIEWPORT}
                    transition={{ duration: 0.6, delay: 0.05, ease: EDITORIAL_EASE }}
                    className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                  >
                    <TiltFrame3D maxTilt={4} className="lg:col-span-8">
                      <motion.button
                        type="button"
                        data-cursor="project"
                        data-cursor-label="Inspect"
                        onClick={() => onOpenProject(featuredProject.id, visibleIds)}
                        aria-label={`Inspect ${featuredProject.title}`}
                        whileHover={{ y: -4, filter: 'brightness(1.06)' }}
                        whileTap={{ y: -1, scale: 0.992 }}
                        transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                        className="w-full flex flex-col relative rounded-xl overflow-hidden border border-white/[0.1] group-hover:border-[#E5A93C]/45 group-hover:shadow-[0_20px_48px_-20px_rgba(229,169,60,0.2)] bg-[#121215] text-left cursor-pointer transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                      >
                        {isWebCategory(featuredProject.category) && (
                          <WebViewportChrome {...getWebChromeMeta(featuredProject)} />
                        )}
                        <div
                          className={`relative w-full overflow-hidden ${
                            featuredProject.aspect === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/9]'
                          }`}
                        >
                          <ParallaxMedia
                            src={featuredProject.image}
                            alt={featuredProject.imageAlt}
                            fallbackTitle={featuredProject.title}
                            intensity={4}
                            fit="contain"
                            surface={getMediaSurface(featuredProject.image)}
                            ambientBackdrop={!isWebCategory(featuredProject.category)}
                            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                          />
                        </div>
                        <div className="px-5 py-3 bg-[#141418] border-t border-white/[0.08] flex items-center justify-between gap-4 text-xs text-[#F3F1ED]">
                          <span className="text-[#A8A49C]">
                            {featuredProject.featured ? 'Featured Showcase' : 'Selected Entry'}
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-[#E5A93C] shrink-0">
                            Inspect Case Study
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </motion.button>
                    </TiltFrame3D>

                    <div className="lg:col-span-4 space-y-5">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A8A49C]">
                        <span className="text-[#E5A93C] font-medium">
                          {featuredProject.category}
                        </span>
                        <span aria-hidden="true" className="text-[#6E6B66]">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">{featuredProject.year}</span>
                        <span aria-hidden="true" className="text-[#6E6B66]">
                          ·
                        </span>
                        <StatusIndicator status={featuredProject.status} />
                      </div>

                      <div>
                        <h3 className="font-sans text-2xl sm:text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#F3F1ED]">
                          <button
                            type="button"
                            onClick={() => onOpenProject(featuredProject.id, visibleIds)}
                            className="text-left hover:text-[#E5A93C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                          >
                            {featuredProject.title}
                          </button>
                        </h3>
                        <p className="text-sm text-[#A8A49C] mt-1.5">{featuredProject.subtitle}</p>
                      </div>

                      <p className="text-[15px] leading-[1.7] text-[#A8A49C]">
                        {featuredProject.summary}
                      </p>

                      <div className="pt-4 border-t border-white/[0.08] space-y-2.5 text-xs">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[#8A8680] shrink-0">Role</span>
                          <span className="text-[#F3F1ED] font-medium text-right">
                            {featuredProject.role}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[#8A8680] shrink-0">Stack</span>
                          <span className="text-[#A8A49C] text-right">
                            {featuredProject.technologies.join(' · ')}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={() => onOpenProject(featuredProject.id, visibleIds)}
                          className="min-h-[40px] inline-flex items-center gap-2 text-sm font-medium text-[#F3F1ED] hover:text-[#E5A93C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                        >
                          <span>Open Technical Breakdown</span>
                          <ArrowUpRight className="w-4 h-4 text-[#E5A93C]" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                )}

                {/* Secondary Asymmetric Editorial Layout */}
                {secondaryProjects.length > 0 && (
                  <div className="pt-12 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-12 gap-x-8 lg:gap-x-12 gap-y-14">
                    {secondaryProjects.map((project: ProjectItem, idx: number) => {
                      const totalSecondary = secondaryProjects.length;
                      const isWideIndex = (index: number) =>
                        totalSecondary === 1 ||
                        (totalSecondary === 3 && index === 0) ||
                        (totalSecondary >= 5 && totalSecondary % 2 === 1 && index === 2);

                      const isWideRow = isWideIndex(idx);

                      let pairedBefore = 0;
                      for (let j = 0; j < idx; j += 1) {
                        if (!isWideIndex(j)) pairedBefore += 1;
                      }

                      const pairIndex = Math.floor(pairedBefore / 2);
                      const isFirstOfPair = pairedBefore % 2 === 0;
                      const wideFirstInPair = pairIndex % 2 === 0;

                      const colSpanClass = isWideRow
                        ? 'md:col-span-12'
                        : isFirstOfPair === wideFirstInPair
                        ? 'md:col-span-7'
                        : 'md:col-span-5 md:mt-12';

                      if (isWideRow) {
                        const isWebShowcase = isWebCategory(project.category);
                        const imageFirstOnDesktop = isWebShowcase;

                        return (
                          <motion.article
                            key={project.id}
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={EDITORIAL_VIEWPORT}
                            transition={{
                              duration: 0.55,
                              delay: Math.min(idx * 0.06, 0.18),
                              ease: EDITORIAL_EASE,
                            }}
                            className={`${colSpanClass} group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4 pb-12 last:pb-0 border-b last:border-b-0 border-white/[0.08]`}
                          >
                            <div
                              className={`${
                                imageFirstOnDesktop
                                  ? 'lg:col-span-4 lg:order-2'
                                  : 'lg:col-span-6 lg:order-1'
                              } order-2 space-y-4`}
                            >
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A8A49C]">
                                <span className="text-[#E5A93C] font-medium">
                                  {project.category}
                                </span>
                                <span aria-hidden="true" className="text-[#6E6B66]">
                                  ·
                                </span>
                                <span className="font-mono tabular-nums">{project.year}</span>
                                <span aria-hidden="true" className="text-[#6E6B66]">
                                  ·
                                </span>
                                <StatusIndicator status={project.status} />
                              </div>

                              <div>
                                <h3 className="font-sans text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#F3F1ED]">
                                  <button
                                    type="button"
                                    onClick={() => onOpenProject(project.id, visibleIds)}
                                    className="text-left hover:text-[#E5A93C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                                  >
                                    {project.title}
                                  </button>
                                </h3>
                                <p className="text-sm text-[#A8A49C] mt-1">{project.subtitle}</p>
                              </div>

                              <p className="text-[15px] leading-[1.7] text-[#A8A49C]">
                                {project.summary}
                              </p>

                              <p className="text-xs text-[#A8A49C] pt-2">
                                <span className="text-[#F3F1ED] font-medium">{project.role}</span>
                                <span className="mx-2 text-[#6E6B66]" aria-hidden="true">
                                  ·
                                </span>
                                <span>{project.technologies.join(' · ')}</span>
                              </p>

                              <button
                                type="button"
                                onClick={() => onOpenProject(project.id, visibleIds)}
                                className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-medium text-[#F3F1ED] hover:text-[#E5A93C] transition-colors cursor-pointer pt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                              >
                                <span>Inspect Project</span>
                                <ArrowUpRight className="w-4 h-4 text-[#E5A93C]" />
                              </button>
                            </div>

                            <TiltFrame3D
                              maxTilt={4.5}
                              className={`${
                                imageFirstOnDesktop
                                  ? 'lg:col-span-8 lg:order-1'
                                  : 'lg:col-span-6 lg:order-2'
                              } order-1`}
                            >
                              <motion.button
                                type="button"
                                data-cursor="project"
                                data-cursor-label="Inspect"
                                onClick={() => onOpenProject(project.id, visibleIds)}
                                aria-label={`Inspect ${project.title}`}
                                whileHover={{ y: -4, filter: 'brightness(1.06)' }}
                                whileTap={{ y: -1, scale: 0.992 }}
                                transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                                className="w-full flex flex-col relative rounded-xl overflow-hidden border border-white/[0.1] group-hover:border-[#E5A93C]/45 group-hover:shadow-[0_20px_48px_-20px_rgba(229,169,60,0.2)] bg-[#121215] cursor-pointer transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                              >
                                {isWebShowcase && (
                                  <WebViewportChrome {...getWebChromeMeta(project)} />
                                )}
                                <div
                                  className={`relative w-full overflow-hidden ${
                                    project.aspect === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/9]'
                                  }`}
                                >
                                  <ParallaxMedia
                                    src={project.image}
                                    alt={project.imageAlt}
                                    fallbackTitle={project.title}
                                    intensity={4}
                                    fit="contain"
                                    surface={getMediaSurface(project.image)}
                                    ambientBackdrop={!isWebShowcase}
                                    imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                                  />
                                </div>
                              </motion.button>
                            </TiltFrame3D>
                          </motion.article>
                        );
                      }

                      return (
                        <motion.article
                          key={project.id}
                          initial={{ opacity: 0, y: 22 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={EDITORIAL_VIEWPORT}
                          transition={{
                            duration: 0.55,
                            delay: Math.min(idx * 0.06, 0.18),
                            ease: EDITORIAL_EASE,
                          }}
                          className={`${colSpanClass} group space-y-5`}
                        >
                          <TiltFrame3D maxTilt={5}>
                            <motion.button
                              type="button"
                              data-cursor="project"
                              data-cursor-label="Inspect"
                              onClick={() => onOpenProject(project.id, visibleIds)}
                              aria-label={`Inspect ${project.title}`}
                              whileHover={{ y: -4, filter: 'brightness(1.06)' }}
                              whileTap={{ y: -1, scale: 0.992 }}
                              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                              className="flex flex-col w-full relative rounded-xl overflow-hidden border border-white/[0.1] group-hover:border-[#E5A93C]/45 group-hover:shadow-[0_20px_48px_-20px_rgba(229,169,60,0.2)] bg-[#121215] cursor-pointer transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                            >
                              {isWebCategory(project.category) && (
                                <WebViewportChrome {...getWebChromeMeta(project)} />
                              )}
                              <div
                                className={`relative w-full overflow-hidden ${
                                  project.aspect === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/9]'
                                }`}
                              >
                                <ParallaxMedia
                                  src={project.image}
                                  alt={project.imageAlt}
                                  fallbackTitle={project.title}
                                  intensity={4}
                                  fit="contain"
                                  surface={getMediaSurface(project.image)}
                                  ambientBackdrop={!isWebCategory(project.category)}
                                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                                />
                              </div>
                            </motion.button>
                          </TiltFrame3D>

                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A8A49C]">
                              <span className="text-[#E5A93C] font-medium">{project.category}</span>
                              <span aria-hidden="true" className="text-[#6E6B66]">
                                ·
                              </span>
                              <span className="font-mono tabular-nums">{project.year}</span>
                              <span aria-hidden="true" className="text-[#6E6B66]">
                                ·
                              </span>
                              <StatusIndicator status={project.status} />
                            </div>

                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <h3 className="font-sans text-xl sm:text-[22px] font-semibold tracking-[-0.02em] text-[#F3F1ED]">
                                  <button
                                    type="button"
                                    onClick={() => onOpenProject(project.id, visibleIds)}
                                    className="text-left hover:text-[#E5A93C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                                  >
                                    {project.title}
                                  </button>
                                </h3>
                                <p className="text-sm text-[#A8A49C] mt-1">{project.subtitle}</p>
                              </div>

                              <button
                                type="button"
                                onClick={() => onOpenProject(project.id, visibleIds)}
                                aria-label={`Open ${project.title} details`}
                                className="w-10 h-10 rounded-md border border-white/[0.1] inline-flex items-center justify-center text-[#A8A49C] group-hover:text-[#E5A93C] group-hover:border-[#E5A93C]/50 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                              >
                                <ArrowUpRight className="w-4 h-4" />
                              </button>
                            </div>

                            <p className="text-[15px] leading-[1.68] text-[#A8A49C]">
                              {project.summary}
                            </p>

                            <p className="text-xs text-[#A8A49C] pt-1">
                              <span className="text-[#F3F1ED] font-medium">{project.role}</span>
                              <span className="mx-2 text-[#6E6B66]" aria-hidden="true">
                                ·
                              </span>
                              <span>{project.technologies.join(' · ')}</span>
                            </p>
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
