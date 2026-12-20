import { useRef, useState } from 'react';
import { motion, useReducedMotion, useSpring } from 'motion/react';
import { ImageOff } from 'lucide-react';

interface CoverTheme {
  backdropSrc?: string;
  baseBg: string;
  glowA: string;
  glowB: string;
  overlayClass: string;
  logoPad: string;
  logoDropShadow: string;
  isLight?: boolean;
  particles?: string[];
}

const COVER_THEMES: Record<string, CoverTheme> = {
  'tabi-tabi-po': {
    backdropSrc: '/assets/itch/tabi-tabi-po-shot-1.png',
    baseBg: 'linear-gradient(135deg, #1b1613 0%, #272019 52%, #181410 100%)',
    glowA: 'radial-gradient(circle at 22% 35%, rgba(84, 168, 122, 0.44), transparent 58%)',
    glowB: 'radial-gradient(circle at 78% 68%, rgba(182, 72, 86, 0.42), transparent 58%)',
    overlayClass: 'bg-[#17120e]/52',
    logoPad: 'p-4 sm:p-6',
    logoDropShadow: 'drop-shadow-[0_12px_22px_rgba(0,0,0,0.7)]',
    particles: ['#84d3a7', '#f0c674', '#d87b88'],
  },
  'tagapagbantay-shadow-swap': {
    backdropSrc: '/assets/itch/tagapagbantay-shadow-swap-shot-1.png',
    baseBg: 'linear-gradient(135deg, #0c1718 0%, #142228 50%, #1b1024 100%)',
    glowA: 'radial-gradient(circle at 20% 45%, rgba(52, 178, 98, 0.40), transparent 55%)',
    glowB: 'radial-gradient(circle at 82% 48%, rgba(168, 66, 206, 0.44), transparent 58%)',
    overlayClass: 'bg-[#0b1316]/44',
    logoPad: 'p-3 sm:p-5',
    logoDropShadow: 'drop-shadow-[0_14px_26px_rgba(0,0,0,0.72)]',
    particles: ['#6ee7b7', '#d8b4fe', '#fde68a'],
  },
  'get-iced': {
    backdropSrc: '/assets/itch/get-iced-shot-1.png',
    baseBg: 'linear-gradient(135deg, #0b2447 0%, #144d7e 52%, #0c355c 100%)',
    glowA: 'radial-gradient(circle at 30% 25%, rgba(125, 211, 252, 0.55), transparent 55%)',
    glowB: 'radial-gradient(circle at 75% 75%, rgba(56, 189, 248, 0.45), transparent 55%)',
    overlayClass: 'bg-[#0a2a4a]/48 backdrop-blur-[4px]',
    logoPad: 'p-4 sm:p-6',
    logoDropShadow: 'drop-shadow-[0_14px_26px_rgba(5,25,55,0.68)]',
    particles: ['#e0f2fe', '#7dd3fc', '#bae6fd'],
  },
  qure: {
    baseBg: 'linear-gradient(135deg, #f6fcff 0%, #e4f4fc 52%, #ffffff 100%)',
    glowA: 'radial-gradient(circle at 22% 28%, rgba(14, 165, 233, 0.16), transparent 56%)',
    glowB: 'radial-gradient(circle at 80% 72%, rgba(0, 89, 179, 0.14), transparent 55%)',
    overlayClass: 'bg-white/25',
    logoPad: 'p-4 sm:p-5',
    logoDropShadow: 'drop-shadow-[0_8px_18px_rgba(0,89,179,0.14)]',
    isLight: true,
  },
};

export function isTransparentLogoCover(projectId: string, src?: string): boolean {
  if (projectId in COVER_THEMES) return true;
  if (src && src.includes('Q__2__154402b1')) return true;
  return false;
}

interface InteractiveGameCoverProps {
  projectId: string;
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  variant?: 'card' | 'featured' | 'reel' | 'modal';
  priority?: boolean;
  fit?: 'contain' | 'cover';
  ambientBackdrop?: boolean;
}

const PARTICLE_SLOTS = [
  { left: '12%', top: '24%', size: 4, delay: 0 },
  { left: '84%', top: '20%', size: 3.5, delay: 0.7 },
  { left: '22%', top: '76%', size: 3, delay: 1.4 },
  { left: '76%', top: '72%', size: 4.5, delay: 0.4 },
  { left: '48%', top: '16%', size: 3, delay: 1.9 },
  { left: '62%', top: '82%', size: 3.5, delay: 1.1 },
];

export function InteractiveGameCover({
  projectId,
  src,
  alt,
  fallbackTitle,
  className = '',
  variant = 'card',
  priority = false,
  fit = 'contain',
  ambientBackdrop = true,
}: InteractiveGameCoverProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [hasError, setHasError] = useState(!src);

  const theme =
    COVER_THEMES[projectId] ?? (src.includes('Q__2__154402b1') ? COVER_THEMES.qure : null);
  const isCustomStage = Boolean(theme) && (variant !== 'modal' || src.includes('-cover') || src.includes('Q__2__154402b1'));

  // Opposite-direction parallax for background vs floating logo
  const bgX = useSpring(0, { stiffness: 180, damping: 22 });
  const bgY = useSpring(0, { stiffness: 180, damping: 22 });
  const fgX = useSpring(0, { stiffness: 220, damping: 20 });
  const fgY = useSpring(0, { stiffness: 220, damping: 20 });
  const rotX = useSpring(0, { stiffness: 220, damping: 22 });
  const rotY = useSpring(0, { stiffness: 220, damping: 22 });

  const [sheenPos, setSheenPos] = useState({ x: 50, y: 50 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType === 'touch' || variant === 'reel') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1)));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(rect.height, 1)));
    setSheenPos({ x: px * 100, y: py * 100 });
    const dx = px - 0.5;
    const dy = py - 0.5;
    bgX.set(-dx * 14);
    bgY.set(-dy * 10);
    fgX.set(dx * 10);
    fgY.set(dy * 7);
    rotX.set(-dy * 8);
    rotY.set(dx * 10);
  };

  const handlePointerEnter = () => {
    if (variant !== 'reel') setHovered(true);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    bgX.set(0);
    bgY.set(0);
    fgX.set(0);
    fgY.set(0);
    rotX.set(0);
    rotY.set(0);
  };

  const compact = variant === 'reel';

  if (hasError) {
    return (
      <div className={`relative w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center bg-[var(--paper)] ${className}`}>
        <ImageOff className="w-5 h-5 text-[var(--muted)]" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[var(--navy)]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`relative w-full h-full overflow-hidden [perspective:900px] ${className}`}
      style={{
        background: isCustomStage && theme ? theme.baseBg : '#141418',
      }}
    >
      {/* Layer 1: Atmospheric Backdrop (real gameplay scene or blurred fill) */}
      {isCustomStage && theme ? (
        <>
          {theme.backdropSrc && (
            <motion.img
              src={theme.backdropSrc}
              alt=""
              aria-hidden="true"
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              style={{ x: bgX, y: bgY }}
              animate={
                hovered && !shouldReduceMotion
                  ? { scale: 1.14 }
                  : { scale: 1.07 }
              }
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none will-change-transform"
            />
          )}

          {/* Palette-matched dual ambient glow washes */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-opacity duration-500"
            style={{
              background: `${theme.glowA}, ${theme.glowB}`,
              opacity: hovered ? 1 : 0.85,
            }}
          />

          {/* Contrast tint overlay so transparent logos stay razor crisp */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 pointer-events-none ${theme.overlayClass}`}
          />

          {/* Subtle floating ambient particles matching the game's mood */}
          {!shouldReduceMotion && !compact && theme.particles && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
              {PARTICLE_SLOTS.map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0.25, y: 0 }}
                  animate={{
                    opacity: hovered ? [0.45, 0.95, 0.45] : [0.2, 0.55, 0.2],
                    y: [0, -10, 0],
                  }}
                  transition={{
                    duration: 3.4 + idx * 0.45,
                    delay: p.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{
                    left: p.left,
                    top: p.top,
                    width: p.size,
                    height: p.size,
                    backgroundColor: theme.particles![idx % theme.particles!.length],
                    boxShadow: `0 0 10px ${theme.particles![idx % theme.particles!.length]}`,
                  }}
                  className="absolute rounded-full"
                />
              ))}
            </div>
          )}
        </>
      ) : (
        ambientBackdrop && (
          <>
            <img
              src={src}
              alt=""
              aria-hidden="true"
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-40 saturate-125 pointer-events-none select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#141418]/45 pointer-events-none"
            />
          </>
        )
      )}

      {/* Layer 2: Interactive Floating Logo / Cover Artwork */}
      <motion.div
        style={{
          x: fgX,
          y: fgY,
          rotateX: rotX,
          rotateY: rotY,
        }}
        animate={
          isCustomStage && !shouldReduceMotion && !compact
            ? { y: hovered ? -3 : [0, -4, 0] }
            : { y: 0 }
        }
        transition={
          isCustomStage && !shouldReduceMotion && !compact && !hovered
            ? { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
        }
        className={`relative z-[2] w-full h-full flex items-center justify-center will-change-transform ${
          isCustomStage && theme ? (compact ? 'p-1.5' : theme.logoPad) : ''
        }`}
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setHasError(true)}
          className={`w-full h-full transition-transform duration-500 ease-out ${
            isCustomStage || fit === 'contain' ? 'object-contain' : 'object-cover'
          } ${isCustomStage && theme ? theme.logoDropShadow : ''} ${
            hovered && !shouldReduceMotion ? 'scale-[1.045]' : 'scale-100'
          }`}
        />
      </motion.div>

      {/* Layer 3: Cursor-tracking interactive specular sheen */}
      {!shouldReduceMotion && !compact && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[3] pointer-events-none transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: theme?.isLight
              ? `radial-gradient(220px circle at ${sheenPos.x}% ${sheenPos.y}%, rgba(0, 89, 179, 0.14), transparent 65%)`
              : `radial-gradient(240px circle at ${sheenPos.x}% ${sheenPos.y}%, rgba(255, 255, 255, 0.26), transparent 65%)`,
          }}
        />
      )}

      {/* Subtle diagonal glint sweep on hover */}
      {!shouldReduceMotion && !compact && (
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={hovered ? { x: ['-120%', '140%'] } : { x: '-120%' }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 w-1/2 z-[4] pointer-events-none bg-gradient-to-r from-transparent via-white/22 to-transparent -skew-x-12"
        />
      )}
    </div>
  );
}
