import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Code2,
  Film,
  Image as ImageIcon,
  Link2,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { formatCategoryLabel, ProjectItem, ProjectMediaItem } from '../data/portfolio';
import { MediaFrame } from './MediaFrame';
import { InteractiveGameCover } from './InteractiveGameCover';
import { StatusIndicator } from './StatusIndicator';
import { ImageLightbox } from './ImageLightbox';
import { PropViewer3D } from './PropViewer3D';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onNavigateHash?: (hash: string) => void;
  hasMultiple: boolean;
  isBookmarked?: boolean;
  onToggleBookmark?: (projectId: string) => void;
  onCopyLink?: (projectId: string) => void;
}

interface FlowNode {
  step: string;
  label: string;
  detail: string;
}

type VideoEmbedInfo =
  | { type: 'youtube'; embedUrl: string; label: string; watchUrl: string }
  | { type: 'facebook'; embedUrl: string; label: string; watchUrl: string }
  | { type: 'video'; embedUrl: string; label: string; watchUrl: string };

function getVideoEmbed(rawUrl: string): VideoEmbedInfo | null {
  const url = rawUrl.trim();
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`,
          label: 'YouTube',
          watchUrl: `https://youtu.be/${encodeURIComponent(id)}`,
        };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      const id =
        vParam || (pathParts[0] === 'embed' || pathParts[0] === 'shorts' ? pathParts[1] : null);
      if (id) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`,
          label: 'YouTube',
          watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`,
        };
      }
    }

    if (host === 'facebook.com' || host === 'm.facebook.com' || host === 'fb.watch') {
      const cleanUrl = `https://www.facebook.com${parsed.pathname}`;
      return {
        type: 'facebook',
        embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(cleanUrl)}&show_text=false&t=0`,
        label: 'Facebook',
        watchUrl: cleanUrl,
      };
    }
  } catch {
    // Non-URL / relative storage path falls through to HTML5 video
  }

  return { type: 'video', embedUrl: url, label: 'Video', watchUrl: url };
}

function getArchitectureFlow(project: ProjectItem): FlowNode[] {
  switch (project.id) {
    case 'my-signpal':
      return [
        { step: '01', label: 'Webcam Feed', detail: 'Live hand & pose capture' },
        { step: '02', label: 'MediaPipe', detail: '21 point hand tracking' },
        { step: '03', label: 'Unity C#', detail: 'Gesture recognition & feedback' },
        { step: '04', label: 'Progress Data', detail: 'Lessons, quizzes & scores' },
      ];
    case 'daldal':
      return [
        { step: '01', label: 'Host / Clients', detail: 'Multiplayer lobby & roles' },
        { step: '02', label: 'Disguise Sync', detail: 'Prop state & transform updates' },
        { step: '03', label: 'Match Loop', detail: 'Timers, spotting & rounds' },
        { step: '04', label: '3D Assets', detail: 'Custom Maya blockout props' },
      ];
    case 'tabi-tabi-po':
      return [
        { step: '01', label: 'Player Input', detail: 'Stealth movement & audio cues' },
        { step: '02', label: 'AI Director', detail: 'Folklore entity patrol states' },
        { step: '03', label: 'Environment', detail: 'Lighting & tension triggers' },
        { step: '04', label: 'Unity Build', detail: 'Polished playable showcase' },
      ];
    case 'get-iced':
      return [
        { step: '01', label: 'Controls', detail: 'Slippery momentum physics' },
        { step: '02', label: 'Level Rules', detail: 'Hazards, timing & scoring' },
        { step: '03', label: 'Game Feel', detail: 'SFX, hitstop & camera juice' },
        { step: '04', label: 'Build Loop', detail: 'Instant restart & progression' },
      ];
    case 'whos-the-tagger':
      return [
        { step: '01', label: 'Role Assign', detail: 'Hidden tagger & runners' },
        { step: '02', label: 'Round Timer', detail: 'Deception & chase pacing' },
        { step: '03', label: 'Collision Sync', detail: 'Tag transfer & win checks' },
        { step: '04', label: 'HUD Feedback', detail: 'Clarity & match summary' },
      ];
    default: {
      const stack = project.technologies.slice(0, 3);
      return [
        { step: '01', label: 'Input / Core', detail: stack[0] ?? 'Core logic' },
        { step: '02', label: 'Systems', detail: stack[1] ?? 'State & mechanics' },
        { step: '03', label: 'Presentation', detail: stack[2] ?? 'UI & polish' },
        { step: '04', label: 'Delivery', detail: project.status },
      ];
    }
  }
}

export function ProjectModal({
  project,
  onClose,
  onNavigate,
  onNavigateHash,
  hasMultiple,
  isBookmarked = false,
  onToggleBookmark,
  onCopyLink,
}: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'contributions' | 'architecture' | 'breakdown'
  >('overview');
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const stripDragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [isDraggingStrip, setIsDraggingStrip] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setActiveTab('overview');
    setActiveMediaIndex(0);
    setPreviewPlaying(true);
    setLightboxIndex(null);
    setLinkCopied(false);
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
    if (!isOpen || lightboxIndex !== null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasMultiple) onNavigate('prev');
      if (e.key === 'ArrowRight' && hasMultiple) onNavigate('next');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, lightboxIndex, onClose, onNavigate, hasMultiple]);

  const baseGallery: ProjectMediaItem[] = project?.gallery?.length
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

  const videoEmbed = project?.videoUrl ? getVideoEmbed(project.videoUrl) : null;
  const hasPreviewSlide = baseGallery.some((item) => item.kind === 'preview');
  const galleryItems: ProjectMediaItem[] =
    project && videoEmbed && !hasPreviewSlide
      ? [
          baseGallery[0],
          {
            id: '__trailer__',
            src: project.image,
            alt: `${project.title} game trailer`,
            caption: 'Game Trailer',
            kind: 'preview',
          },
          ...baseGallery.slice(1),
        ]
      : baseGallery;

  const trailerSlideIndex = videoEmbed ? galleryItems.findIndex((item) => item.kind === 'preview') : -1;
  const lightboxItems = galleryItems.filter((item) => item.id !== '__trailer__');

  const activeMedia = galleryItems[activeMediaIndex] ?? galleryItems[0];
  const isPreviewSlide = activeMedia?.kind === 'preview';
  const isActiveVideo = Boolean(isPreviewSlide && videoEmbed);

  const openCurrentInLightbox = () => {
    if (!activeMedia || activeMedia.id === '__trailer__') return;
    const idx = lightboxItems.findIndex((item) => item.id === activeMedia.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const handleInternalHashLink = (url: string) => {
    onClose();
    if (onNavigateHash) {
      window.setTimeout(() => {
        onNavigateHash(url);
      }, 100);
      return;
    }
    const targetId = url.replace('#', '');
    window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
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
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 lg:p-10 bg-black/60 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto shell-scroll bg-[var(--paper)] rounded-[24px] border border-[var(--line-strong)] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.55)]"
          >
            {/* Sticky Top Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-7 py-3.5 bg-[var(--paper)]/95 backdrop-blur-md border-b border-[var(--line)]">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)] min-w-0">
                <span className="font-mono text-[var(--accent-ink)] font-medium whitespace-nowrap">
                  {formatCategoryLabel(project.category)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums whitespace-nowrap">{project.year}</span>
                <span aria-hidden="true">·</span>
                <StatusIndicator status={project.status} />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {onCopyLink && (
                  <button
                    type="button"
                    onClick={() => {
                      onCopyLink(project.id);
                      setLinkCopied(true);
                      window.setTimeout(() => setLinkCopied(false), 1800);
                    }}
                    aria-label="Copy shareable project link"
                    title={linkCopied ? 'Link copied!' : 'Copy shareable link'}
                    className="tactile-press w-9 h-9 rounded-full inline-flex items-center justify-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] cursor-pointer transition-colors"
                  >
                    {linkCopied ? (
                      <Check className="w-4 h-4 text-[var(--success)]" />
                    ) : (
                      <Link2 className="w-4 h-4" />
                    )}
                  </button>
                )}
                {onToggleBookmark && (
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(project.id)}
                    aria-pressed={isBookmarked}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Save to shortlist'}
                    title={isBookmarked ? 'Saved in shortlist' : 'Save to shortlist'}
                    className={`tactile-press w-9 h-9 rounded-full inline-flex items-center justify-center border cursor-pointer transition-colors ${
                      isBookmarked
                        ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-[var(--cream)] border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                )}
                {hasMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={() => onNavigate('prev')}
                      aria-label="Previous project"
                      className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('next')}
                      aria-label="Next project"
                      className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] cursor-pointer transition-colors"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close project preview"
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-7 space-y-6">
              {activeMedia && (
                <div className="space-y-3">
                  <div className="rounded-[18px] overflow-hidden border border-[var(--line)] bg-[#141418]">
                    <div
                      className={`relative w-full overflow-hidden ${
                        isActiveVideo
                          ? 'aspect-[16/9] bg-black'
                          : activeMedia.kind === 'cover'
                          ? 'h-[260px] sm:h-[380px] lg:h-[430px]'
                          : activeMedia.kind === 'screenshot'
                          ? 'aspect-[16/9]'
                          : project.aspect === '4:3'
                          ? 'aspect-[4/3] max-h-[480px]'
                          : 'aspect-[16/9]'
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeMedia.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.16 }}
                          className="absolute inset-0"
                        >
                          {isActiveVideo && videoEmbed ? (
                            videoEmbed.type === 'youtube' ? (
                              <iframe
                                src={videoEmbed.embedUrl}
                                title={`${project.title} game trailer`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                                className="w-full h-full border-0 bg-black"
                              />
                            ) : videoEmbed.type === 'facebook' ? (
                              <iframe
                                src={videoEmbed.embedUrl}
                                title={`${project.title} game trailer`}
                                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                                className="w-full h-full border-0 bg-black"
                              />
                            ) : (
                              <video
                                src={videoEmbed.embedUrl}
                                poster={project.image || undefined}
                                controls
                                playsInline
                                preload="metadata"
                                className="w-full h-full object-contain bg-black"
                              />
                            )
                          ) : activeMedia.kind === 'cover' ? (
                            <InteractiveGameCover
                              projectId={project.id}
                              src={activeMedia.src}
                              alt={activeMedia.alt}
                              fallbackTitle={project.title}
                              variant="modal"
                              priority
                            />
                          ) : (
                            <motion.div
                              animate={
                                isPreviewSlide && previewPlaying && !shouldReduceMotion
                                  ? { scale: [1.02, 1.06, 1.02] }
                                  : { scale: 1 }
                              }
                              transition={
                                isPreviewSlide && previewPlaying && !shouldReduceMotion
                                  ? { duration: 10, repeat: Infinity, ease: 'easeInOut' }
                                  : { duration: 0.25 }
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
                                ambientBackdrop={false}
                                className="w-full h-full"
                              />
                            </motion.div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    {!isActiveVideo && (
                      <button
                        type="button"
                        onClick={openCurrentInLightbox}
                        aria-label="Open fullscreen image zoom"
                        title="Fullscreen zoom"
                        className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/68 hover:bg-[var(--accent)] text-white text-[11px] font-medium border border-white/20 transition-colors cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Zoom</span>
                      </button>
                    )}

                    </div>

                    <div className="px-4 py-2.5 bg-[var(--cream)] border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-medium text-[var(--navy)] truncate">
                        {isActiveVideo
                          ? `${project.title} Trailer · Plays right here`
                          : activeMedia.caption}
                      </p>
                      <div className="flex items-center gap-2">
                        {isActiveVideo && videoEmbed ? (
                          <a
                            href={videoEmbed.watchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[30px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--white)] border border-[var(--line)] text-xs font-medium text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--navy)] transition-colors"
                          >
                            <span>Open on {videoEmbed.label}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        ) : (
                          <>
                            {trailerSlideIndex >= 0 && (
                              <button
                                type="button"
                                onClick={() => setActiveMediaIndex(trailerSlideIndex)}
                                className="min-h-[30px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>Watch Trailer</span>
                              </button>
                            )}
                            {isPreviewSlide && (
                              <button
                                type="button"
                                onClick={() => setPreviewPlaying((p) => !p)}
                                className="min-h-[30px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--white)] border border-[var(--line)] text-xs font-medium text-[var(--navy)] hover:border-[var(--line-strong)] cursor-pointer"
                              >
                                {previewPlaying ? (
                                  <>
                                    <Pause className="w-3 h-3 text-[var(--accent-ink)]" />
                                    <span>Pause</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 text-[var(--accent-ink)]" />
                                    <span>Play</span>
                                  </>
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={openCurrentInLightbox}
                              className="min-h-[30px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--white)] border border-[var(--line)] text-xs font-medium text-[var(--navy)] hover:border-[var(--line-strong)] cursor-pointer"
                            >
                              <Maximize2 className="w-3 h-3 text-[var(--accent-ink)]" />
                              <span>Fullscreen</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {galleryItems.length > 1 && (
                    <div
                      ref={stripRef}
                      onPointerDown={(e) => {
                        const el = stripRef.current;
                        if (!el) return;
                        stripDragRef.current = {
                          active: true,
                          startX: e.clientX,
                          scrollLeft: el.scrollLeft,
                          moved: false,
                        };
                        setIsDraggingStrip(true);
                      }}
                      onPointerMove={(e) => {
                        const el = stripRef.current;
                        if (!el || !stripDragRef.current.active) return;
                        const dx = e.clientX - stripDragRef.current.startX;
                        if (Math.abs(dx) > 5) stripDragRef.current.moved = true;
                        el.scrollLeft = stripDragRef.current.scrollLeft - dx;
                      }}
                      onPointerUp={() => {
                        stripDragRef.current.active = false;
                        setIsDraggingStrip(false);
                      }}
                      onPointerLeave={() => {
                        stripDragRef.current.active = false;
                        setIsDraggingStrip(false);
                      }}
                      onPointerCancel={() => {
                        stripDragRef.current.active = false;
                        setIsDraggingStrip(false);
                      }}
                      className={`scrub-strip flex items-center gap-2 overflow-x-auto pb-1 select-none ${
                        isDraggingStrip ? 'is-dragging' : ''
                      }`}
                    >
                      {galleryItems.map((media, idx) => {
                        const isSelected = idx === activeMediaIndex;
                        return (
                          <button
                            key={media.id}
                            type="button"
                            draggable={false}
                            onClick={() => {
                              if (stripDragRef.current.moved) return;
                              setActiveMediaIndex(idx);
                            }}
                            aria-pressed={isSelected}
                            className={`flex items-center gap-2 pr-3 pl-1 py-1 rounded-[12px] border text-left transition-all shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                                : 'bg-[var(--cream)] border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                            }`}
                          >
                            <div className="relative w-11 h-8 rounded-[8px] overflow-hidden bg-[#141418] shrink-0 pointer-events-none">
                              <MediaFrame
                                src={media.src}
                                alt={media.alt}
                                fallbackTitle={media.kind}
                                fit={media.kind === 'cover' ? 'contain' : 'cover'}
                                surface={media.src.includes('Q__2__154402b1') ? 'light' : 'dark'}
                                className="w-full h-full"
                              />
                              {media.id === '__trailer__' && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 grid place-items-center bg-black/48 text-white"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                </span>
                              )}
                            </div>
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono pointer-events-none">
                              {media.kind === 'preview' ? (
                                <Film className="w-3 h-3" />
                              ) : (
                                <ImageIcon className="w-3 h-3" />
                              )}
                              <span className="truncate max-w-[140px]">{media.caption}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[var(--line)]">
                <div>
                  <h2
                    id="modal-project-title"
                    className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[var(--navy)]"
                  >
                    {project.title}
                  </h2>
                  <p className="text-sm text-[var(--muted)] mt-1">{project.subtitle}</p>
                </div>

                <div role="tablist" className="inline-flex flex-wrap items-center gap-1.5 shrink-0">
                  {(
                    [
                      { id: 'overview', label: 'Overview' },
                      { id: 'contributions', label: 'Role & Work' },
                      { id: 'architecture', label: 'Stack & Notes' },
                      { id: 'breakdown', label: project.id === 'daldal' ? 'Breakdown & 3D Props' : 'Breakdown' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                          : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                  <div className="lg:col-span-8 space-y-5">
                    <div>
                      <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)] mb-1.5">
                        About the project
                      </h3>
                      <p className="text-[15px] leading-[1.7] text-[var(--navy)]">{project.summary}</p>
                    </div>
                    <div>
                      <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)] mb-1.5">
                        Challenge
                      </h3>
                      <p className="text-sm leading-[1.7] text-[var(--muted)]">{project.challenge}</p>
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-4 p-4 rounded-[16px] bg-[var(--cream)] border border-[var(--line)] text-sm">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                        Role
                      </p>
                      <p className="font-semibold text-[var(--navy)] mt-0.5">{project.role}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                        Deliverables
                      </p>
                      <p className="text-[var(--muted)] mt-0.5 text-xs leading-relaxed">
                        {project.deliverables.join(' · ')}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--line)]">
                      {project.metrics.map((m) => (
                        <div key={m.label}>
                          <p className="font-mono text-[10px] uppercase text-[var(--muted)]">
                            {m.label}
                          </p>
                          <p className="font-mono text-xs font-semibold text-[var(--navy)] mt-0.5">
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'contributions' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div className="space-y-3">
                    <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                      Responsibilities
                    </h3>
                    <ul className="space-y-2.5">
                      {project.responsibilities.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-[1.6] text-[var(--navy)]"
                        >
                          <span className="font-mono text-xs text-[var(--accent-ink)] mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3 md:border-l md:border-[var(--line)] md:pl-7">
                    <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                      Contributions
                    </h3>
                    <ul className="space-y-2.5">
                      {project.contributions.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-[1.6] text-[var(--muted)]"
                        >
                          <span className="font-mono text-xs text-[var(--accent-ink)] mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'architecture' && (
                <div className="space-y-6">
                  {/* Visual System / Architecture Flow Diagram */}
                  <div className="space-y-2.5">
                    <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                      System Flow
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {getArchitectureFlow(project).map((node, idx, arr) => (
                        <div key={node.step} className="relative flex items-stretch">
                          <div className="flex-1 p-3.5 rounded-[14px] bg-[var(--cream)] border border-[var(--line)] flex flex-col gap-1">
                            <span className="font-mono text-[10px] text-[var(--accent-ink)] font-semibold">
                              {node.step}
                            </span>
                            <p className="text-xs font-bold text-[var(--navy)]">{node.label}</p>
                            <p className="text-[11px] text-[var(--muted)] leading-snug">
                              {node.detail}
                            </p>
                          </div>
                          {idx < arr.length - 1 && (
                            <span
                              aria-hidden="true"
                              className="hidden lg:flex items-center justify-center w-4 -mr-2 text-[var(--accent-ink)] shrink-0 z-10"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                    <div className="lg:col-span-8 space-y-3">
                      <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                        Technical Notes
                      </h3>
                      <ul className="space-y-2.5">
                        {project.architecture.map((point, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm leading-[1.6] text-[var(--navy)]"
                          >
                            <span className="font-mono text-xs text-[var(--accent-ink)] mt-0.5">•</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-4 space-y-3 p-4 rounded-[16px] bg-[var(--cream)] border border-[var(--line)]">
                      <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                        Tech Stack
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 rounded-full bg-[var(--white)] border border-[var(--line)] text-xs font-medium text-[var(--navy)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'breakdown' && (
                <div className="space-y-6">
                  {project.id === 'daldal' && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                          Interactive 3D Prop Viewer
                        </h3>
                        <span className="font-mono text-[11px] text-[var(--muted)]">
                          Drag to rotate · Lit / Clay / Wireframe
                        </span>
                      </div>
                      <PropViewer3D />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-[16px] bg-[var(--cream)] border border-[var(--line)] space-y-2">
                      <p className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--accent-ink)]">
                        01 · Problem &amp; Goal
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--navy)]">
                        {project.challenge}
                      </p>
                    </div>
                    <div className="p-4 rounded-[16px] bg-[var(--cream)] border border-[var(--line)] space-y-2">
                      <p className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--accent-ink)]">
                        02 · System Design
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--muted)]">
                        {project.architecture[0] ?? project.summary}
                      </p>
                    </div>
                    <div className="p-4 rounded-[16px] bg-[var(--cream)] border border-[var(--line)] space-y-2">
                      <p className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--accent-ink)]">
                        03 · Outcome
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--navy)]">
                        {project.statusNote}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                      Key Deliverables &amp; Milestones
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {project.deliverables.map((item) => (
                        <span
                          key={item}
                          className="px-3 py-1.5 rounded-full bg-[var(--cream)] border border-[var(--line)] text-xs font-medium text-[var(--navy)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-5 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-[11px] text-[var(--muted)]">
                  {project.technologies.join(' · ')}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {project.links.githubUrl && (
                    <a
                      href={project.links.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--cream)] text-[var(--navy)] border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{project.links.githubLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {project.links.liveUrl &&
                    (project.links.liveUrl.startsWith('#') ? (
                      <button
                        type="button"
                        onClick={() => handleInternalHashLink(project.links.liveUrl!)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                      >
                        <span>{project.links.liveLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <a
                        href={project.links.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors"
                      >
                        <span>{project.links.liveLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ))}
                </div>
              </div>
            </div>
          </motion.div>
          <ImageLightbox
            items={lightboxItems}
            index={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onChangeIndex={setLightboxIndex}
            projectTitle={project.title}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
