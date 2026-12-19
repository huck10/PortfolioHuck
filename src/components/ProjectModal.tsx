import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Film,
  Image as ImageIcon,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ProjectItem, ProjectMediaItem } from '../data/portfolio';
import { MediaFrame } from './MediaFrame';
import { StatusIndicator } from './StatusIndicator';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  hasMultiple: boolean;
}

export function ProjectModal({ project, onClose, onNavigate, hasMultiple }: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'contributions' | 'architecture'>(
    'overview'
  );
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setActiveTab('overview');
    setActiveMediaIndex(0);
    setPreviewPlaying(true);
  }, [project?.id]);

  const isOpen = Boolean(project);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasMultiple) onNavigate('prev');
      if (e.key === 'ArrowRight' && hasMultiple) onNavigate('next');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onNavigate, hasMultiple]);

  const galleryItems: ProjectMediaItem[] = project?.gallery?.length
    ? project.gallery
    : project
    ? [
        {
          id: `${project.id}-fallback`,
          src: project.image,
          alt: project.imageAlt,
          caption: project.subtitle,
          kind: 'cover',
        },
      ]
    : [];

  const activeMedia = galleryItems[activeMediaIndex] ?? galleryItems[0];
  const isPreviewSlide = activeMedia?.kind === 'preview';

  const handleInternalHashLink = (url: string) => {
    onClose();
    const targetId = url.replace('#', '');
    window.setTimeout(() => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      }
    }, 180);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 lg:p-10 bg-black/84 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#111114] border border-white/[0.12] rounded-xl shadow-2xl"
          >
            {/* Modal top bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 bg-[#111114]/95 backdrop-blur-md border-b border-white/[0.08]">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#A8A49C] min-w-0">
                <span className="text-[#E5A93C] font-medium whitespace-nowrap">
                  {project.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums whitespace-nowrap">{project.year}</span>
                <span aria-hidden="true">·</span>
                <StatusIndicator status={project.status} />
                <span aria-hidden="true" className="hidden md:inline">
                  ·
                </span>
                <span className="hidden md:inline truncate text-[#8A8680]">
                  {project.statusNote}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {hasMultiple && (
                  <div className="flex items-center gap-1 mr-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('prev')}
                      aria-label="Previous project"
                      className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-white/[0.1] text-[#A8A49C] hover:text-[#F3F1ED] hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('next')}
                      aria-label="Next project"
                      className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-white/[0.1] text-[#A8A49C] hover:text-[#F3F1ED] hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close project preview"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-md bg-white/[0.06] text-[#F3F1ED] hover:bg-white/[0.12] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal body */}
            <div className="p-5 sm:p-8 space-y-7">
              {/* Interactive Gallery & Preview Stage */}
              {activeMedia && (
                <div className="space-y-3">
                  <div className="rounded-lg overflow-hidden border border-white/[0.08] bg-[#0B0B0E]">
                    <div
                      className={`relative w-full overflow-hidden ${
                        activeMedia.kind === 'cover'
                          ? 'h-[280px] sm:h-[400px] lg:h-[460px]'
                          : activeMedia.kind === 'screenshot'
                          ? 'aspect-[16/9]'
                          : project.aspect === '4:3'
                          ? 'aspect-[4/3] max-h-[500px]'
                          : 'aspect-[16/9]'
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeMedia.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: shouldReduceMotion ? 0.01 : 0.22 }}
                          className="absolute inset-0"
                        >
                          {isPreviewSlide && project.videoUrl ? (
                            <video
                              src={project.videoUrl}
                              poster={project.image || undefined}
                              controls
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-contain bg-black"
                            />
                          ) : (
                            <motion.div
                              animate={
                                isPreviewSlide && previewPlaying && !shouldReduceMotion
                                  ? { scale: [1.02, 1.07, 1.02], x: ['0%', '-1.5%', '0%'] }
                                  : { scale: 1, x: '0%' }
                              }
                              transition={
                                isPreviewSlide && previewPlaying && !shouldReduceMotion
                                  ? { duration: 10, repeat: Infinity, ease: 'easeInOut' }
                                  : { duration: 0.3 }
                              }
                              className="w-full h-full"
                            >
                              <MediaFrame
                                src={activeMedia.src}
                                alt={activeMedia.alt}
                                fallbackTitle={project.title}
                                priority
                                fit={isPreviewSlide ? 'cover' : 'contain'}
                                surface={
                                  activeMedia.src.includes('Q__2__154402b1') ? 'light' : 'dark'
                                }
                                ambientBackdrop={activeMedia.kind === 'cover'}
                                className="w-full h-full"
                                imgClassName={activeMedia.kind === 'cover' ? 'p-3 sm:p-5' : ''}
                              />
                            </motion.div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Preview control / caption footer strip */}
                    {!(isPreviewSlide && project.videoUrl) && (
                      <div className="px-4 py-2.5 bg-[#141418] border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#F3F1ED] truncate">
                            {activeMedia.caption}
                          </p>
                          {activeMedia.previewNote && (
                            <p className="text-[11px] text-[#A8A49C] mt-0.5 line-clamp-1">
                              {activeMedia.previewNote}
                            </p>
                          )}
                        </div>

                        {isPreviewSlide && (
                          <button
                            type="button"
                            onClick={() => setPreviewPlaying((prev) => !prev)}
                            aria-label={
                              previewPlaying ? 'Pause preview simulation' : 'Play preview simulation'
                            }
                            className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#121215]/90 border border-white/[0.14] text-xs font-medium text-[#F3F1ED] hover:border-[#E5A93C] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                          >
                            {previewPlaying ? (
                              <>
                                <Pause className="w-3.5 h-3.5 text-[#E5A93C]" />
                                <span>Pause Preview</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 text-[#E5A93C]" />
                                <span>Play Preview</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Gallery thumbnail switcher */}
                  {galleryItems.length > 1 && (
                    <div
                      role="group"
                      aria-label="Project screenshots and preview gallery"
                      className="flex items-center gap-2.5 overflow-x-auto pb-1"
                    >
                      {galleryItems.map((media, idx) => {
                        const isSelected = idx === activeMediaIndex;
                        return (
                          <button
                            key={media.id}
                            type="button"
                            onClick={() => setActiveMediaIndex(idx)}
                            aria-pressed={isSelected}
                            className={`group/thumb relative flex items-center gap-2.5 min-h-[48px] pr-3 pl-1.5 py-1.5 rounded-md border text-left transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                              isSelected
                                ? 'bg-[#18181C] border-[#E5A93C] text-[#F3F1ED]'
                                : 'bg-[#0D0D10] border-white/[0.08] text-[#A8A49C] hover:border-white/25 hover:text-[#F3F1ED]'
                            }`}
                          >
                            <div className="w-12 h-9 rounded overflow-hidden bg-[#0B0B0E] shrink-0">
                              <MediaFrame
                                src={media.src}
                                alt={media.alt}
                                fallbackTitle={media.kind}
                                fit={media.kind === 'cover' ? 'contain' : 'cover'}
                                surface={media.src.includes('Q__2__154402b1') ? 'light' : 'dark'}
                                className="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#E5A93C]">
                                {media.kind === 'preview' ? (
                                  <Film className="w-3 h-3" />
                                ) : (
                                  <ImageIcon className="w-3 h-3" />
                                )}
                                <span>
                                  {media.kind === 'preview'
                                    ? 'Preview'
                                    : media.kind === 'cover'
                                    ? 'Cover'
                                    : 'Screenshot'}
                                </span>
                              </span>
                              <span className="block text-xs truncate max-w-[170px]">
                                {media.caption}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Title + Tab Switcher */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/[0.08]">
                <div className="space-y-1.5">
                  <h2
                    id="modal-project-title"
                    className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[#F3F1ED]"
                  >
                    {project.title}
                  </h2>
                  <p className="text-[15px] text-[#A8A49C]">{project.subtitle}</p>
                </div>

                {/* Interactive detail mode switcher */}
                <div
                  role="tablist"
                  aria-label="Case study view"
                  className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#18181C] border border-white/[0.08] rounded-lg self-start md:self-auto shrink-0"
                >
                  {(
                    [
                      { id: 'overview', label: 'Overview' },
                      { id: 'contributions', label: 'Role & Impact' },
                      { id: 'architecture', label: 'Systems & Stack' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                        activeTab === tab.id
                          ? 'bg-[#E5A93C] text-[#0A0A0B]'
                          : 'text-[#A8A49C] hover:text-[#F3F1ED]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-8 space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-xs font-medium text-[#E5A93C]">Project Description</h3>
                      <p className="text-[15px] sm:text-base leading-[1.72] text-[#F3F1ED]/90">
                        {project.summary}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xs font-medium text-[#E5A93C]">Development Challenge</h3>
                      <p className="text-sm leading-[1.7] text-[#A8A49C]">{project.challenge}</p>
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-5 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-8">
                    <div>
                      <p className="text-xs text-[#8A8680]">Role</p>
                      <p className="text-sm font-medium text-[#F3F1ED] mt-1">{project.role}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#8A8680]">Deliverables</p>
                      <p className="text-sm text-[#F3F1ED] mt-1">
                        {project.deliverables.join(' · ')}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/[0.08]">
                      {project.metrics.map((m) => (
                        <div key={m.label}>
                          <p className="text-[11px] text-[#8A8680]">{m.label}</p>
                          <p className="font-mono tabular-nums text-xs font-medium text-[#F3F1ED] mt-1">
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'contributions' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h3 className="text-xs font-medium text-[#E5A93C]">Responsibilities</h3>
                    <ul className="space-y-3">
                      {project.responsibilities.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-[1.68] text-[#F3F1ED]/90"
                        >
                          <span className="font-mono tabular-nums text-xs text-[#E5A93C] mt-1">
                            0{idx + 1}.
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4 md:border-l md:border-white/[0.08] md:pl-8">
                    <h3 className="text-xs font-medium text-[#E5A93C]">Key Contributions</h3>
                    <ul className="space-y-3">
                      {project.contributions.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-[1.68] text-[#A8A49C]"
                        >
                          <span className="font-mono tabular-nums text-xs text-[#8A8680] mt-1">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'architecture' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-8 space-y-4">
                    <h3 className="text-xs font-medium text-[#E5A93C]">Technical Architecture</h3>
                    <ul className="space-y-3">
                      {project.architecture.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-[1.68] text-[#F3F1ED]/90"
                        >
                          <span className="font-mono tabular-nums text-xs text-[#E5A93C] mt-1">
                            0{idx + 1}.
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-4 space-y-4 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-8">
                    <h3 className="text-xs font-medium text-[#E5A93C]">Technologies Used</h3>
                    <ul className="space-y-2 text-sm text-[#F3F1ED]">
                      {project.technologies.map((tech) => (
                        <li
                          key={tech}
                          className="pb-2 border-b border-white/[0.06] last:border-b-0 last:pb-0"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Footer actions inside modal */}
              <div className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#8A8680]">
                  Technologies: {project.technologies.join(' · ')}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {project.links.githubUrl ? (
                    <a
                      href={project.links.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F3F1ED] border border-white/[0.14] rounded-md hover:bg-white/[0.05] hover:border-white/30 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                    >
                      <Code2 className="w-3.5 h-3.5 text-[#A8A49C]" />
                      <span>{project.links.githubLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#A8A49C]" />
                    </a>
                  ) : (
                    <span className="min-h-[40px] inline-flex items-center px-3.5 py-2 text-xs text-[#8A8680] border border-white/[0.06] rounded-md">
                      Repository Private
                    </span>
                  )}

                  {project.links.liveUrl ? (
                    project.links.liveUrl.startsWith('#') ? (
                      <button
                        type="button"
                        onClick={() => handleInternalHashLink(project.links.liveUrl!)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#E5A93C] text-[#0A0A0B] rounded-md hover:bg-[#F0B84F] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                      >
                        <span>{project.links.liveLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <a
                        href={project.links.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#E5A93C] text-[#0A0A0B] rounded-md hover:bg-[#F0B84F] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                      >
                        <span>{project.links.liveLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )
                  ) : (
                    <span className="min-h-[40px] inline-flex items-center px-3.5 py-2 text-xs text-[#8A8680] border border-white/[0.06] rounded-md">
                      Build Pending Release
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
