import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ProjectItem } from '../data/portfolio';
import { InteractiveGameCover } from './InteractiveGameCover';

interface HoverGalleryPreviewProps {
  project: ProjectItem;
  variant?: 'card' | 'featured';
  priority?: boolean;
  ambientBackdrop?: boolean;
}

export function HoverGalleryPreview({
  project,
  variant = 'card',
  priority = false,
  ambientBackdrop = true,
}: HoverGalleryPreviewProps) {
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [peekIndex, setPeekIndex] = useState(0);

  // Pull up to 3 real gallery screenshots excluding duplicate cover image
  const peekShots = useMemo(() => {
    const shots = (project.gallery ?? []).filter(
      (item) => item.kind !== 'cover' && item.src && item.src !== project.image
    );
    return shots.slice(0, 3);
  }, [project.gallery, project.image]);

  useEffect(() => {
    if (!hovered || peekShots.length === 0 || shouldReduceMotion) {
      setPeekIndex(0);
      return;
    }
    // Jump immediately to first gameplay shot after brief hover intent
    const initialTimer = window.setTimeout(() => setPeekIndex(1), 420);
    if (peekShots.length === 1) {
      return () => window.clearTimeout(initialTimer);
    }
    const interval = window.setInterval(() => {
      setPeekIndex((prev) => (prev >= peekShots.length ? 1 : prev + 1));
    }, 1500);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [hovered, peekShots.length, shouldReduceMotion]);

  const activeShot = peekIndex > 0 ? peekShots[peekIndex - 1] : null;

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
        setPeekIndex(0);
      }}
    >
      <InteractiveGameCover
        projectId={project.id}
        src={project.image}
        alt={project.imageAlt}
        fallbackTitle={project.title}
        variant={variant}
        priority={priority}
        ambientBackdrop={ambientBackdrop}
      />

      <AnimatePresence>
        {activeShot && !shouldReduceMotion && (
          <motion.img
            key={activeShot.id}
            src={activeShot.src}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-[5] w-full h-full object-cover pointer-events-none select-none"
          />
        )}
      </AnimatePresence>

      {/* Subtle corner dots only while actively peeking real screenshots */}
      {hovered && peekShots.length > 0 && !shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="absolute bottom-2.5 right-2.5 z-[6] flex items-center gap-1 px-2 py-1 rounded-full bg-black/55"
        >
          <span
            className={`h-1 rounded-full transition-all ${
              peekIndex === 0 ? 'w-3 bg-white' : 'w-1 bg-white/45'
            }`}
          />
          {peekShots.map((shot, idx) => (
            <span
              key={shot.id}
              className={`h-1 rounded-full transition-all ${
                peekIndex === idx + 1 ? 'w-3 bg-white' : 'w-1 bg-white/45'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
