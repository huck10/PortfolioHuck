import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  ChevronDown,
  GitCompare,
  Globe,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { formatCategoryLabel, ProjectCategory, ProjectItem, ProjectSortOption } from '../data/portfolio';
import { HoverGalleryPreview } from './HoverGalleryPreview';
import { InteractiveGameCover } from './InteractiveGameCover';
import { MagneticButton } from './MagneticButton';
import { ProjectCompareDrawer } from './ProjectCompareDrawer';
import { EDITORIAL_EASE, ScrollReveal } from './ScrollReveal';
import { StatusIndicator } from './StatusIndicator';
import { TiltFrame3D } from './TiltFrame3D';

const CATEGORIES: ProjectCategory[] = [
  'All Projects',
  'Game Development',
  'Online Multiplayer Games',
  'Web Development',
  'Other Projects',
  'Self-Commissioned Web Games',
];

const SORT_OPTIONS: { value: ProjectSortOption; label: string }[] = [
  { value: 'featured', label: 'Sort: Featured' },
  { value: 'newest', label: 'Sort: Newest' },
  { value: 'oldest', label: 'Sort: Oldest' },
  { value: 'title', label: 'Sort: Title (A to Z)' },
];

interface ProjectsProps {
  onOpenProject: (projectId: string, contextIds?: string[]) => void;
  initialSearchQuery?: string;
  onClearInitialSearch?: () => void;
  bookmarks?: string[];
  onToggleBookmark?: (projectId: string) => void;
  compareIds?: string[];
  onToggleCompare?: (projectId: string) => void;
  onClearCompare?: () => void;
}

function isWebCategory(category: ProjectItem['category']): boolean {
  return category === 'Web Development' || category === 'Self-Commissioned Web Games';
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
  return {
    label: host,
    tag: project.category === 'Self-Commissioned Web Games' ? 'Web Game' : 'Web App',
  };
}

function WebViewportChrome({ label, tag }: { label: string; tag: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-3 px-3.5 py-2 bg-[var(--tint)] border-b border-[var(--line)] text-[11px] font-mono text-[var(--muted)]"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="flex items-center gap-1 shrink-0 opacity-65">
          <span className="w-2 h-2 rounded-full bg-current" />
          <span className="w-2 h-2 rounded-full bg-current" />
          <span className="w-2 h-2 rounded-full bg-current" />
        </span>
        <span className="truncate">{label}</span>
      </div>
      <span className="text-[var(--accent-ink)] font-medium shrink-0">{tag}</span>
    </div>
  );
}

export function Projects({
  onOpenProject,
  initialSearchQuery = '',
  onClearInitialSearch,
  bookmarks = [],
  onToggleBookmark,
  compareIds = [],
  onToggleCompare,
  onClearCompare,
}: ProjectsProps) {
  const { data, loading, refreshing, error, refresh } = usePortfolio();
  const projects = data.projects;

  const [activeCategory, setActiveCategory] = useState<ProjectCategory | 'Saved'>('All Projects');
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [sortBy, setSortBy] = useState<ProjectSortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'timeline'>('grid');
  const [compareOpen, setCompareOpen] = useState(false);
  const [showArchive, setShowArchive] = useState(false);

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
      setActiveCategory('All Projects');
      onClearInitialSearch?.();
    }
  }, [initialSearchQuery, onClearInitialSearch]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    const matches = projects.filter((project) => {
      const categoryMatch =
        activeCategory === 'All Projects'
          ? true
          : activeCategory === 'Saved'
          ? bookmarks.includes(project.id)
          : project.category === activeCategory;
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
      if (sortBy === 'newest') return (Number(b.year) || 0) - (Number(a.year) || 0);
      if (sortBy === 'oldest') return (Number(a.year) || 0) - (Number(b.year) || 0);
      return a.title.localeCompare(b.title);
    });
  }, [projects, activeCategory, normalizedQuery, sortBy, bookmarks]);

  const visibleIds = useMemo(() => filteredProjects.map((p) => p.id), [filteredProjects]);
  const useCuratedSplit =
    viewMode === 'grid' &&
    activeCategory === 'All Projects' &&
    normalizedQuery.length === 0 &&
    sortBy === 'featured' &&
    filteredProjects.some((p) => p.featured) &&
    filteredProjects.some((p) => !p.featured);
  const onlineMultiplayerProjects = useMemo(
    () => (useCuratedSplit ? filteredProjects.filter((p) => p.category === 'Online Multiplayer Games') : []),
    [useCuratedSplit, filteredProjects]
  );
  const showcaseProjects = useMemo(
    () =>
      useCuratedSplit
        ? filteredProjects.filter((p) => p.featured && p.category !== 'Online Multiplayer Games')
        : filteredProjects,
    [useCuratedSplit, filteredProjects]
  );
  const archiveProjects = useMemo(
    () =>
      useCuratedSplit
        ? filteredProjects.filter((p) => !p.featured && p.category !== 'Online Multiplayer Games')
        : [],
    [useCuratedSplit, filteredProjects]
  );
  const featuredProject = showcaseProjects[0] ?? null;
  const secondaryProjects = showcaseProjects.slice(1);
  const archivePreviewTitles = useMemo(
    () => archiveProjects.slice(0, 3).map((p) => p.title).join(', '),
    [archiveProjects]
  );
  const comparedProjects = useMemo(
    () => compareIds.map((id) => projects.find((p) => p.id === id)).filter((p): p is ProjectItem => Boolean(p)),
    [compareIds, projects]
  );
  const timelineGroups = useMemo(() => {
    const map = new Map<string, ProjectItem[]>();
    const sorted = [...filteredProjects].sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
    for (const p of sorted) {
      const list = map.get(p.year) ?? [];
      list.push(p);
      map.set(p.year, list);
    }
    return Array.from(map.entries());
  }, [filteredProjects]);

  const hasActiveFilters =
    activeCategory !== 'All Projects' || normalizedQuery.length > 0 || sortBy !== 'featured';

  const resetFilters = () => {
    setActiveCategory('All Projects');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <section
      id="projects"
      className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-6"
    >
      <ScrollReveal className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
              Selected Work
            </p>
            <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--navy)]">
              Projects
            </h2>
            <p className="text-[14.5px] sm:text-[15px] text-[var(--muted)] leading-[1.6]">
              My main builds are up front, with earlier games and side projects tucked in the archive
              below. Click any project to see screenshots, what I did, and how it was built.
            </p>
          </div>

          {/* Grid / List / Timeline View Switcher */}
          <div
            role="group"
            aria-label="Project layout view"
            className="self-start sm:self-auto inline-flex items-center gap-1 p-1 rounded-full bg-[var(--paper)] border border-[var(--line)]"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Grid view"
              className={`tactile-press h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--navy)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              aria-label="Compact list view"
              className={`tactile-press h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--navy)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              aria-pressed={viewMode === 'timeline'}
              aria-label="Timeline view"
              className={`tactile-press h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--navy)]'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Timeline</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar Card */}
        <div className="bento-card p-4 sm:p-5 space-y-4">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {([...CATEGORIES, 'Saved'] as (ProjectCategory | 'Saved')[]).map((category) => {
              const count =
                category === 'All Projects'
                  ? projects.length
                  : category === 'Saved'
                  ? bookmarks.length
                  : projects.filter((p) => p.category === category).length;
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`tactile-press relative min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    isActive
                      ? 'text-white'
                      : 'bg-[var(--white)] text-[var(--muted)] border border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="projects-active-cat"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[var(--accent)] shadow-[0_8px_18px_-10px_rgba(var(--accent-rgb),0.6)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    {category === 'Saved' && <Bookmark className="w-3 h-3" />}
                    <span>{formatCategoryLabel(category)}</span>
                  </span>
                  <span
                    className={`relative z-10 ml-1.5 font-mono tabular-nums text-[11px] ${
                      isActive ? 'text-white/80' : 'text-[var(--muted)] opacity-75'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--line)]">
            <div className="relative flex-1 max-w-md">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <label htmlFor="project-search" className="sr-only">
                Search projects by title, technology, or keyword
              </label>
              <input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, Unity, C#, React..."
                className="w-full min-h-[40px] pl-10 pr-9 py-2 rounded-full text-sm bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--navy)] hover:bg-[var(--tint)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <p className="font-mono text-xs text-[var(--muted)] tabular-nums">
                {useCuratedSplit && !showArchive
                  ? `${showcaseProjects.length} featured${
                      onlineMultiplayerProjects.length > 0 ? ` · ${onlineMultiplayerProjects.length} online` : ''
                    } · ${archiveProjects.length} archived`
                  : `${filteredProjects.length} / ${projects.length} shown`}
              </p>

              <div className="relative inline-flex items-center">
                <ArrowUpDown
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3.5 pointer-events-none"
                />
                <label htmlFor="project-sort" className="sr-only">
                  Sort projects
                </label>
                <select
                  id="project-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as ProjectSortOption)}
                  className="min-h-[40px] pl-9 pr-8 py-2 rounded-full text-xs font-medium bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {error && (
        <div
          role="alert"
          className="bento-card p-4 border-[var(--error)]/40 bg-[var(--error)]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--error)]"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Could not refresh projects from Supabase ({error}). Showing cached view.</span>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing}
            className="min-h-[32px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[var(--error)] text-white font-semibold cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-6" aria-busy="true" aria-label="Loading projects">
          <div className="bento-card p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 aspect-[16/9] rounded-[14px] bg-[var(--tint-strong)] animate-pulse" />
            <div className="lg:col-span-5 space-y-4">
              <div className="h-4 w-32 rounded bg-[var(--tint-strong)] animate-pulse" />
              <div className="h-8 w-3/4 rounded bg-[var(--tint-strong)] animate-pulse" />
              <div className="h-20 w-full rounded bg-[var(--tint-strong)] animate-pulse" />
            </div>
          </div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {filteredProjects.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="bento-card py-14 px-6 text-center space-y-4"
            >
              <p className="text-xl font-bold text-[var(--navy)]">No matching projects</p>
              <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
                Try clearing the search query or selecting another category.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[40px] inline-flex items-center px-5 py-2 rounded-full bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </motion.div>
          ) : viewMode === 'timeline' ? (
            <motion.div
              key={`timeline-${activeCategory}-${normalizedQuery}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="space-y-6 pl-4 sm:pl-6 border-l-2 border-[var(--line)]"
            >
              {timelineGroups.map(([year, items]) => (
                <div key={year} className="space-y-3 relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[23px] sm:-left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[var(--accent)] border-2 border-[var(--cream)]"
                  />
                  <h3 className="font-mono text-sm font-bold text-[var(--accent-ink)] tracking-wider">
                    {year}
                    <span className="ml-2 text-xs font-normal text-[var(--muted)]">
                      {items.length} project{items.length > 1 ? 's' : ''}
                    </span>
                  </h3>
                  <div className="space-y-3">
                    {items.map((project) => {
                      const saved = bookmarks.includes(project.id);
                      const pinned = compareIds.includes(project.id);
                      return (
                        <div
                          key={project.id}
                          className="bento-card bento-card-interactive p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenProject(project.id, visibleIds)}
                            className="w-full sm:w-36 aspect-[16/9] rounded-[12px] overflow-hidden border border-[var(--line)] shrink-0 cursor-pointer"
                          >
                            <InteractiveGameCover
                              projectId={project.id}
                              src={project.image}
                              alt={project.imageAlt}
                              fallbackTitle={project.title}
                              variant="reel"
                              ambientBackdrop={!isWebCategory(project.category)}
                            />
                          </button>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                              <span className="text-[var(--accent-ink)]">{formatCategoryLabel(project.category)}</span>
                              <span aria-hidden="true">·</span>
                              <StatusIndicator status={project.status} />
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenProject(project.id, visibleIds)}
                              className="text-left text-base font-bold text-[var(--navy)] hover:text-[var(--accent-ink)] cursor-pointer"
                            >
                              {project.title}
                            </button>
                            <p className="text-xs text-[var(--muted)] line-clamp-2">{project.summary}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {onToggleBookmark && (
                              <button
                                type="button"
                                onClick={() => onToggleBookmark(project.id)}
                                aria-pressed={saved}
                                title={saved ? 'Saved' : 'Save'}
                                className={`w-8 h-8 rounded-full border grid place-items-center cursor-pointer transition-colors ${
                                  saved
                                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent-ink)]'
                                    : 'bg-[var(--cream)] border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                                }`}
                              >
                                <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                              </button>
                            )}
                            {onToggleCompare && (
                              <button
                                type="button"
                                onClick={() => onToggleCompare(project.id)}
                                aria-pressed={pinned}
                                title={pinned ? 'Pinned for compare' : 'Compare'}
                                className={`w-8 h-8 rounded-full border grid place-items-center cursor-pointer transition-colors ${
                                  pinned
                                    ? 'bg-[var(--navy)] border-[var(--navy)] text-[var(--cream)]'
                                    : 'bg-[var(--cream)] border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                                }`}
                              >
                                <GitCompare className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </motion.div>
          ) : viewMode === 'list' ? (
            <motion.div
              key={`list-${activeCategory}-${sortBy}-${normalizedQuery}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="space-y-2.5"
            >
              {filteredProjects.map((project, idx) => (
                <motion.button
                  key={project.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: Math.min(idx * 0.025, 0.18) }}
                  whileHover={{ x: 3 }}
                  type="button"
                  onClick={() => onOpenProject(project.id, visibleIds)}
                  className="bento-card bento-card-interactive w-full p-3.5 sm:p-4 flex items-center gap-4 text-left group cursor-pointer"
                >
                  <div className="w-24 sm:w-28 aspect-[16/10] rounded-[11px] overflow-hidden border border-[var(--line)] shrink-0">
                    <InteractiveGameCover
                      projectId={project.id}
                      src={project.image}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      variant="reel"
                      ambientBackdrop={!isWebCategory(project.category)}
                    />
                  </div>
                  <div className="min-w-0 flex-1 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center">
                    <div className="md:col-span-5 min-w-0">
                      <h3 className="text-[15.5px] font-bold text-[var(--navy)] group-hover:text-[var(--accent-ink)] transition-colors truncate">
                        {project.title}
                      </h3>
                      <p className="text-xs text-[var(--muted)] truncate">{project.subtitle}</p>
                    </div>
                    <div className="md:col-span-3 hidden md:block">
                      <p className="font-mono text-[11px] text-[var(--accent-ink)] truncate">
                        {formatCategoryLabel(project.category)}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--muted)] truncate">
                        {project.technologies.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                    <div className="md:col-span-2 hidden md:block">
                      <StatusIndicator status={project.status} />
                    </div>
                    <div className="md:col-span-2 flex items-center md:justify-end gap-2">
                      <span className="font-mono text-xs tabular-nums text-[var(--muted)]">
                        {project.year}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`grid-${activeCategory}-${sortBy}-${normalizedQuery}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className="space-y-6"
            >
              {/* Featured Lead Project Card with subtle focal 3D tilt */}
              {featuredProject && (
                <TiltFrame3D maxTilt={2.2}>
                <article className="bento-card bento-card-interactive group p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                  <div className="lg:col-span-7">
                    <button
                      type="button"
                      onClick={() => onOpenProject(featuredProject.id, visibleIds)}
                      aria-label={`Open ${featuredProject.title}`}
                      className="w-full flex flex-col rounded-[16px] overflow-hidden border border-[var(--line)] bg-[var(--cream)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                      {isWebCategory(featuredProject.category) && (
                        <WebViewportChrome {...getWebChromeMeta(featuredProject)} />
                      )}
                      <div
                        className={`relative w-full overflow-hidden ${
                          featuredProject.aspect === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/9]'
                        }`}
                      >
                        <HoverGalleryPreview
                          project={featuredProject}
                          variant="featured"
                          priority
                          ambientBackdrop={!isWebCategory(featuredProject.category)}
                        />
                      </div>
                    </button>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--muted)]">
                      <span className="font-mono text-[var(--accent-ink)] font-medium">
                        {formatCategoryLabel(featuredProject.category)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{featuredProject.year}</span>
                      <span aria-hidden="true">·</span>
                      <StatusIndicator status={featuredProject.status} />
                    </div>

                    <div>
                      <h3 className="text-2xl sm:text-[28px] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--navy)]">
                        <button
                          type="button"
                          onClick={() => onOpenProject(featuredProject.id, visibleIds)}
                          className="text-left hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
                        >
                          {featuredProject.title}
                        </button>
                      </h3>
                      <p className="text-sm text-[var(--muted)] mt-1">{featuredProject.subtitle}</p>
                    </div>

                    <p className="text-[14.5px] leading-[1.65] text-[var(--navy)] opacity-85">
                      {featuredProject.summary}
                    </p>

                    <div className="pt-3 border-t border-[var(--line)] space-y-2 text-xs">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-mono text-[var(--muted)] shrink-0">Role</span>
                        <span className="text-[var(--navy)] font-medium text-right">
                          {featuredProject.role}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-mono text-[var(--muted)] shrink-0">Stack</span>
                        <span className="text-[var(--muted)] text-right">
                          {featuredProject.technologies.join(' · ')}
                        </span>
                      </div>
                    </div>

                    {featuredProject.metrics.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                        {featuredProject.metrics.slice(0, 3).map((m) => (
                          <div
                            key={m.label}
                            className="px-3 py-2 rounded-[12px] bg-[var(--cream)] border border-[var(--line)]"
                          >
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)] truncate">
                              {m.label}
                            </p>
                            <p className="font-mono text-xs font-semibold text-[var(--navy)] mt-0.5 truncate">
                              {m.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <MagneticButton
                        onClick={() => onOpenProject(featuredProject.id, visibleIds)}
                        strength={0.2}
                        className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                      >
                        <span>View details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </MagneticButton>
                      {onToggleBookmark && (
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(featuredProject.id)}
                          aria-pressed={bookmarks.includes(featuredProject.id)}
                          className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                            bookmarks.includes(featuredProject.id)
                              ? 'bg-[var(--accent)]/12 border-[var(--accent)] text-[var(--accent-ink)]'
                              : 'bg-[var(--cream)] border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)]'
                          }`}
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${bookmarks.includes(featuredProject.id) ? 'fill-current' : ''}`}
                          />
                          <span>{bookmarks.includes(featuredProject.id) ? 'Saved' : 'Save'}</span>
                        </button>
                      )}
                      {onToggleCompare && (
                        <button
                          type="button"
                          onClick={() => onToggleCompare(featuredProject.id)}
                          aria-pressed={compareIds.includes(featuredProject.id)}
                          className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                            compareIds.includes(featuredProject.id)
                              ? 'bg-[var(--navy)] border-[var(--navy)] text-[var(--cream)]'
                              : 'bg-[var(--cream)] border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)]'
                          }`}
                        >
                          <GitCompare className="w-3.5 h-3.5" />
                          <span>{compareIds.includes(featuredProject.id) ? 'Pinned' : 'Compare'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
                </TiltFrame3D>
              )}

              {/* Secondary Bento Grid (balanced 3+2 on xl for 5 cards; 2x2 for 4; 3-col otherwise) */}
              {secondaryProjects.length > 0 && (
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 ${
                    useCuratedSplit && secondaryProjects.length === 4
                      ? ''
                      : useCuratedSplit && secondaryProjects.length === 5
                      ? 'xl:grid-cols-6'
                      : 'xl:grid-cols-3'
                  } gap-4`}
                >
                  {secondaryProjects.map((project: ProjectItem, idx: number) => {
                    const isBalancedFive = useCuratedSplit && secondaryProjects.length === 5;
                    const spanClass = isBalancedFive
                      ? idx < 3
                        ? 'xl:col-span-2'
                        : idx === 3
                        ? 'xl:col-span-3'
                        : 'md:col-span-2 xl:col-span-3'
                      : '';
                    return (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: Math.min(idx * 0.035, 0.24),
                        ease: EDITORIAL_EASE,
                      }}
                      className={`bento-card bento-card-interactive group p-4 flex flex-col gap-3.5 ${spanClass}`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProject(project.id, visibleIds)}
                        aria-label={`Open ${project.title}`}
                        className="flex flex-col w-full rounded-[14px] overflow-hidden border border-[var(--line)] bg-[var(--cream)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        {isWebCategory(project.category) && (
                          <WebViewportChrome {...getWebChromeMeta(project)} />
                        )}
                        <div
                          className={`relative w-full overflow-hidden ${
                            project.aspect === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/9]'
                          }`}
                        >
                          <HoverGalleryPreview
                            project={project}
                            variant="card"
                            ambientBackdrop={!isWebCategory(project.category)}
                          />
                        </div>
                      </button>

                      <div className="flex flex-col flex-1 gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-[var(--accent-ink)] text-[11px]">
                            {formatCategoryLabel(project.category)}
                          </span>
                          <span className="font-mono tabular-nums text-[var(--muted)] text-[11px]">
                            {project.year}
                          </span>
                        </div>

                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="text-[17px] font-bold leading-tight tracking-[-0.015em] text-[var(--navy)]">
                              <button
                                type="button"
                                onClick={() => onOpenProject(project.id, visibleIds)}
                                className="text-left hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
                              >
                                {project.title}
                              </button>
                            </h3>
                            <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-1">
                              {project.subtitle}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenProject(project.id, visibleIds)}
                            aria-label={`Inspect ${project.title}`}
                            className="w-8 h-8 rounded-full bg-[var(--tint)] inline-flex items-center justify-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0 cursor-pointer"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-[13px] leading-[1.6] text-[var(--muted)] line-clamp-3">
                          {project.summary}
                        </p>

                        <div className="mt-auto pt-2.5 border-t border-[var(--line)] flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--muted)]">
                          <span className="truncate">
                            {project.technologies.slice(0, 2).join(' · ')}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {onToggleBookmark && (
                              <button
                                type="button"
                                onClick={() => onToggleBookmark(project.id)}
                                aria-pressed={bookmarks.includes(project.id)}
                                title={bookmarks.includes(project.id) ? 'Saved' : 'Save to shortlist'}
                                className={`w-7 h-7 rounded-full border grid place-items-center cursor-pointer transition-colors ${
                                  bookmarks.includes(project.id)
                                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent-ink)]'
                                    : 'bg-[var(--cream)] border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                                }`}
                              >
                                <Bookmark
                                  className={`w-3 h-3 ${bookmarks.includes(project.id) ? 'fill-current' : ''}`}
                                />
                              </button>
                            )}
                            {onToggleCompare && (
                              <button
                                type="button"
                                onClick={() => onToggleCompare(project.id)}
                                aria-pressed={compareIds.includes(project.id)}
                                title={compareIds.includes(project.id) ? 'Pinned for compare' : 'Pin to compare'}
                                className={`w-7 h-7 rounded-full border grid place-items-center cursor-pointer transition-colors ${
                                  compareIds.includes(project.id)
                                    ? 'bg-[var(--navy)] border-[var(--navy)] text-[var(--cream)]'
                                    : 'bg-[var(--cream)] border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                                }`}
                              >
                                <GitCompare className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.article>
                    );
                  })}
                </div>
              )}

              {/* Dedicated Online Multiplayer Games Stage */}
              {useCuratedSplit && onlineMultiplayerProjects.length > 0 && (
                <section
                  aria-labelledby="online-multiplayer-stage-heading"
                  className="bento-card p-5 sm:p-6 space-y-5 bg-[var(--paper)] border-[var(--line-strong)]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[var(--line)]">
                    <div className="space-y-1.5 max-w-2xl">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                        <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Online Multiplayer</span>
                      </p>
                      <h3
                        id="online-multiplayer-stage-heading"
                        className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--navy)]"
                      >
                        Online Multiplayer Games
                      </h3>
                      <p className="text-xs sm:text-[13.5px] text-[var(--muted)] leading-[1.55]">
                        Games built for playing online with others, shown in their own stage.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveCategory('Online Multiplayer Games')}
                      className="self-start sm:self-auto min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--cream)] border border-[var(--line)] text-xs font-medium text-[var(--navy)] hover:border-[var(--line-strong)] hover:text-[var(--accent-ink)] transition-colors cursor-pointer shrink-0"
                    >
                      <span>View Stage ({onlineMultiplayerProjects.length})</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {onlineMultiplayerProjects.map((project: ProjectItem) => (
                      <article
                        key={project.id}
                        className={`rounded-[16px] border border-[var(--line)] bg-[var(--cream)] p-4 flex flex-col gap-4 transition-colors hover:border-[var(--line-strong)] ${
                          onlineMultiplayerProjects.length === 1
                            ? 'lg:col-span-2 lg:grid lg:grid-cols-12 lg:items-center lg:gap-6'
                            : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProject(project.id, visibleIds)}
                          aria-label={`Open ${project.title}`}
                          className={`w-full rounded-[12px] overflow-hidden border border-[var(--line)] bg-[var(--tint)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                            onlineMultiplayerProjects.length === 1 ? 'lg:col-span-6' : ''
                          }`}
                        >
                          <div className="relative w-full aspect-[16/9] overflow-hidden">
                            <InteractiveGameCover
                              projectId={project.id}
                              src={project.image}
                              alt={project.imageAlt}
                              fallbackTitle={project.title}
                              variant="card"
                            />
                          </div>
                        </button>

                        <div
                          className={`flex flex-col gap-3 min-w-0 ${
                            onlineMultiplayerProjects.length === 1 ? 'lg:col-span-6' : 'flex-1'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <StatusIndicator status={project.status} />
                            <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                              {project.year}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <h4 className="text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--navy)]">
                              <button
                                type="button"
                                onClick={() => onOpenProject(project.id, visibleIds)}
                                className="text-left hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
                              >
                                {project.title}
                              </button>
                            </h4>
                            <p className="text-xs sm:text-[13px] text-[var(--accent-ink)] font-medium">
                              {project.subtitle}
                            </p>
                          </div>

                          <p className="text-[13px] sm:text-sm leading-[1.6] text-[var(--muted)]">
                            {project.summary}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-[var(--muted)]">
                            {project.technologies.map((tech, idx) => (
                              <span key={tech} className="inline-flex items-center gap-2">
                                <span>{tech}</span>
                                {idx < project.technologies.length - 1 && (
                                  <span aria-hidden="true" className="opacity-45">
                                    ·
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>

                          <div className="pt-2 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2.5 mt-auto">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenProject(project.id, visibleIds)}
                                className="tactile-press min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--accent)] text-white text-xs font-semibold hover:opacity-92 transition-opacity cursor-pointer"
                              >
                                <span>Open Details</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                              {project.links.liveUrl && (
                                <a
                                  href={project.links.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="tactile-press min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--white)] border border-[var(--line)] text-xs font-semibold text-[var(--navy)] hover:border-[var(--line-strong)] hover:text-[var(--accent-ink)] transition-colors"
                                >
                                  <span>{project.links.liveLabel}</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {onToggleBookmark && (
                                <button
                                  type="button"
                                  onClick={() => onToggleBookmark(project.id)}
                                  aria-pressed={bookmarks.includes(project.id)}
                                  title={bookmarks.includes(project.id) ? 'Saved' : 'Save to shortlist'}
                                  className={`w-8 h-8 rounded-full border grid place-items-center cursor-pointer transition-colors ${
                                    bookmarks.includes(project.id)
                                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent-ink)]'
                                      : 'bg-[var(--white)] border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                                  }`}
                                >
                                  <Bookmark
                                    className={`w-3.5 h-3.5 ${bookmarks.includes(project.id) ? 'fill-current' : ''}`}
                                  />
                                </button>
                              )}
                              {onToggleCompare && (
                                <button
                                  type="button"
                                  onClick={() => onToggleCompare(project.id)}
                                  aria-pressed={compareIds.includes(project.id)}
                                  title={compareIds.includes(project.id) ? 'Pinned for compare' : 'Pin to compare'}
                                  className={`w-8 h-8 rounded-full border grid place-items-center cursor-pointer transition-colors ${
                                    compareIds.includes(project.id)
                                      ? 'bg-[var(--navy)] border-[var(--navy)] text-[var(--cream)]'
                                      : 'bg-[var(--white)] border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                                  }`}
                                >
                                  <GitCompare className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Collapsible Archive Section for Smaller / Earlier Projects */}
              {useCuratedSplit && archiveProjects.length > 0 && (
                <div className="space-y-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowArchive((prev) => !prev)}
                    aria-expanded={showArchive}
                    className="bento-card bento-card-interactive w-full p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                        More Games &amp; Archive
                      </p>
                      <h3 className="text-base sm:text-[17px] font-bold text-[var(--navy)]">
                        {archiveProjects.length} supporting &amp; earlier builds
                      </h3>
                      <p className="text-xs text-[var(--muted)] truncate">
                        Includes {archivePreviewTitles}
                        {archiveProjects.length > 3 ? ', and more' : ''}
                      </p>
                    </div>
                    <span className="self-start sm:self-auto min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--cream)] border border-[var(--line)] text-xs font-semibold text-[var(--navy)] shrink-0">
                      <span>{showArchive ? 'Hide Archive' : `Show Archive (${archiveProjects.length})`}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          showArchive ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {showArchive && (
                      <motion.div
                        key="archive-grid"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
                      >
                        {archiveProjects.map((project: ProjectItem, idx: number) => (
                          <motion.article
                            key={project.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.26,
                              delay: Math.min(idx * 0.03, 0.21),
                              ease: EDITORIAL_EASE,
                            }}
                            className="bento-card bento-card-interactive group p-4 flex flex-col gap-3.5"
                          >
                            <button
                              type="button"
                              onClick={() => onOpenProject(project.id, visibleIds)}
                              aria-label={`Open ${project.title}`}
                              className="flex flex-col w-full rounded-[14px] overflow-hidden border border-[var(--line)] bg-[var(--cream)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              {isWebCategory(project.category) && (
                                <WebViewportChrome {...getWebChromeMeta(project)} />
                              )}
                              <div
                                className={`relative w-full overflow-hidden ${
                                  project.aspect === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/9]'
                                }`}
                              >
                                <InteractiveGameCover
                                  projectId={project.id}
                                  src={project.image}
                                  alt={project.imageAlt}
                                  fallbackTitle={project.title}
                                  variant="card"
                                  ambientBackdrop={!isWebCategory(project.category)}
                                />
                              </div>
                            </button>

                            <div className="flex flex-col flex-1 gap-2">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-mono text-[var(--accent-ink)] text-[11px]">
                                  {formatCategoryLabel(project.category)}
                                </span>
                                <span className="font-mono tabular-nums text-[var(--muted)] text-[11px]">
                                  {project.year}
                                </span>
                              </div>

                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <h3 className="text-[16px] font-bold leading-tight tracking-[-0.015em] text-[var(--navy)]">
                                    <button
                                      type="button"
                                      onClick={() => onOpenProject(project.id, visibleIds)}
                                      className="text-left hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
                                    >
                                      {project.title}
                                    </button>
                                  </h3>
                                  <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-1">
                                    {project.subtitle}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onOpenProject(project.id, visibleIds)}
                                  aria-label={`Inspect ${project.title}`}
                                  className="w-8 h-8 rounded-full bg-[var(--tint)] inline-flex items-center justify-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0 cursor-pointer"
                                >
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <p className="text-[12.5px] leading-[1.55] text-[var(--muted)] line-clamp-2">
                                {project.summary}
                              </p>

                              <div className="mt-auto pt-2.5 border-t border-[var(--line)] flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--muted)]">
                                <span className="truncate">
                                  {project.technologies.slice(0, 2).join(' · ')}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  {onToggleBookmark && (
                                    <button
                                      type="button"
                                      onClick={() => onToggleBookmark(project.id)}
                                      aria-pressed={bookmarks.includes(project.id)}
                                      title={bookmarks.includes(project.id) ? 'Saved' : 'Save to shortlist'}
                                      className={`w-7 h-7 rounded-full border grid place-items-center cursor-pointer transition-colors ${
                                        bookmarks.includes(project.id)
                                          ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent-ink)]'
                                          : 'bg-[var(--cream)] border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                                      }`}
                                    >
                                      <Bookmark
                                        className={`w-3 h-3 ${bookmarks.includes(project.id) ? 'fill-current' : ''}`}
                                      />
                                    </button>
                                  )}
                                  {onToggleCompare && (
                                    <button
                                      type="button"
                                      onClick={() => onToggleCompare(project.id)}
                                      aria-pressed={compareIds.includes(project.id)}
                                      title={compareIds.includes(project.id) ? 'Pinned for compare' : 'Pin to compare'}
                                      className={`w-7 h-7 rounded-full border grid place-items-center cursor-pointer transition-colors ${
                                        compareIds.includes(project.id)
                                          ? 'bg-[var(--navy)] border-[var(--navy)] text-[var(--cream)]'
                                          : 'bg-[var(--cream)] border-[var(--line)] text-[var(--muted)] hover:text-[var(--navy)]'
                                      }`}
                                    >
                                      <GitCompare className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </motion.article>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Floating Compare Bar */}
      <AnimatePresence>
        {compareIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-full bg-[var(--navy)] text-[var(--cream)] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.5)] border border-white/15 flex items-center gap-3 text-xs"
          >
            <GitCompare className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span className="font-medium whitespace-nowrap">
              {compareIds.length} / 2 selected
            </span>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="px-3 py-1 rounded-full bg-[var(--accent)] text-white font-semibold hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap"
            >
              Compare
            </button>
            {onClearCompare && (
              <button
                type="button"
                onClick={onClearCompare}
                aria-label="Clear comparison"
                className="w-6 h-6 rounded-full grid place-items-center hover:bg-white/15 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ProjectCompareDrawer
        open={compareOpen}
        projects={comparedProjects}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => onToggleCompare?.(id)}
        onOpenProject={(id) => onOpenProject(id, visibleIds)}
      />
    </section>
  );
}
