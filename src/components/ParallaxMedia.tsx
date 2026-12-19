import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MediaFrame } from './MediaFrame';

interface ParallaxMediaProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  intensity?: number;
  imgClassName?: string;
  fit?: 'cover' | 'contain';
  ambientBackdrop?: boolean;
  surface?: 'dark' | 'light';
}

export function ParallaxMedia({
  src,
  alt,
  fallbackTitle,
  intensity = 4,
  imgClassName = '',
  fit = 'cover',
  ambientBackdrop = false,
  surface = 'dark',
}: ParallaxMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const isContain = fit === 'contain';
  const isLightSurface = surface === 'light';

  const coverY = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${intensity}%`, `${intensity}%`]
  );

  const containY = useTransform(scrollYProgress, [0, 1], [-5, 5]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${
        isLightSurface ? 'bg-[#F5F7FA]' : isContain ? 'bg-[#0B0B0E]' : ''
      }`}
    >
      {isContain && ambientBackdrop && !isLightSurface && src && (
        <>
          <img
            src={src}
            alt=""
            aria-hidden="true"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30 saturate-125 pointer-events-none select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#0B0B0E]/65 pointer-events-none"
          />
        </>
      )}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: isContain ? containY : coverY }}
        className={
          isContain
            ? 'relative z-[1] w-full h-full p-3 sm:p-4 will-change-transform'
            : shouldReduceMotion
            ? 'w-full h-full'
            : 'w-full h-[112%] -mt-[6%] will-change-transform'
        }
      >
        <MediaFrame
          src={src}
          alt={alt}
          fallbackTitle={fallbackTitle}
          fit={fit}
          surface={surface}
          className={`w-full h-full ${isContain ? '!bg-transparent' : ''}`}
          imgClassName={imgClassName}
        />
      </motion.div>
    </div>
  );
}
