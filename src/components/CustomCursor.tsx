import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

type CursorVariant = 'default' | 'interactive' | 'project' | 'text';

const INTERACTIVE_SELECTOR =
  'a, button, [role="tab"], [role="button"], label[for], summary';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [projectLabel, setProjectLabel] = useState('View');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const ringX = useSpring(rawX, { stiffness: 460, damping: 34, mass: 0.35 });
  const ringY = useSpring(rawY, { stiffness: 460, damping: 34, mass: 0.35 });

  useEffect(() => {
    const pointerQuery = window.matchMedia('(pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapabilities = () => {
      const canUse = pointerQuery.matches && !motionQuery.matches;
      setEnabled(canUse);
      document.documentElement.classList.toggle('has-custom-cursor', canUse);
    };

    syncCapabilities();
    pointerQuery.addEventListener('change', syncCapabilities);
    motionQuery.addEventListener('change', syncCapabilities);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      pointerQuery.removeEventListener('change', syncCapabilities);
      motionQuery.removeEventListener('change', syncCapabilities);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const resolveTargetVariant = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setVariant('default');
        return;
      }

      if (target.closest(TEXT_INPUT_SELECTOR)) {
        setVariant('text');
        return;
      }

      const projectTrigger = target.closest<HTMLElement>('[data-cursor="project"]');
      if (projectTrigger) {
        setProjectLabel(projectTrigger.dataset.cursorLabel || 'View');
        setVariant('project');
        return;
      }

      if (target.closest(INTERACTIVE_SELECTOR)) {
        setVariant('interactive');
        return;
      }

      setVariant('default');
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
      resolveTargetVariant(e.target);
    };

    const handleMouseDown = () => setPressed(true);
    const handleMouseUp = () => setPressed(false);
    const handleMouseLeave = () => {
      setVisible(false);
      setPressed(false);
    };
    const handleBlur = () => {
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('blur', handleBlur);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const isText = variant === 'text';
  const isProject = variant === 'project';
  const isInteractive = variant === 'interactive';

  const ringScale = pressed
    ? isProject
      ? 0.9
      : isInteractive
      ? 0.62
      : 0.38
    : isProject
    ? 1
    : isInteractive
    ? 0.72
    : 0.46;

  const dotScale = pressed ? 0.7 : isProject || isInteractive ? 0 : 1;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[100] overflow-hidden"
    >
      {/* Smooth spring outer ring / project lens */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: ringScale,
          opacity: visible && !isText ? 1 : 0,
        }}
        transition={{
          scale: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
          opacity: { duration: 0.14 },
        }}
        className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors duration-150 ${
          isProject
            ? 'bg-[#E5A93C] text-[#0A0A0B] border border-[#E5A93C]'
            : isInteractive
            ? 'border-[1.5px] border-[#E5A93C]/85 bg-[#E5A93C]/10'
            : 'border-[1.5px] border-[#F3F1ED]/35 bg-transparent'
        }`}
      >
        <motion.span
          animate={{
            opacity: isProject ? 1 : 0,
            scale: isProject ? 1 : 0.7,
          }}
          transition={{ duration: 0.14 }}
          className="font-sans text-[11px] font-semibold tracking-wide text-[#0A0A0B] select-none whitespace-nowrap"
        >
          {projectLabel}
        </motion.span>
      </motion.div>

      {/* Instant center precision point */}
      <motion.div
        style={{
          x: rawX,
          y: rawY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: dotScale,
          opacity: visible && !isText ? 1 : 0,
        }}
        transition={{
          scale: { duration: 0.14, ease: [0.16, 1, 0.3, 1] },
          opacity: { duration: 0.12 },
        }}
        className="w-1.5 h-1.5 rounded-full bg-[#E5A93C]"
      />
    </div>
  );
}
