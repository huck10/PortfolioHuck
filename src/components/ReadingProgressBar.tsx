import { RefObject } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

interface ReadingProgressBarProps {
  targetRef: RefObject<HTMLElement | null>;
}

export function ReadingProgressBar({ targetRef }: ReadingProgressBarProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end end'],
  });

  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-50 h-[2px] pointer-events-none bg-white/[0.04]"
    >
      <motion.div
        style={{ scaleX: shouldReduceMotion ? scrollYProgress : smoothScaleX }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#E5A93C]/75 via-[#E5A93C] to-[#F0B84F]"
      />
    </div>
  );
}
