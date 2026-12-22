import { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface ShortcutModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUT_GROUPS: { title: string; items: { keys: string[]; label: string }[] }[] = [
  {
    title: 'Navigation',
    items: [
      { keys: ['Ctrl', 'K'], label: 'Open Quick Jump palette' },
      { keys: ['J'], label: 'Next portfolio page' },
      { keys: ['K'], label: 'Previous portfolio page' },
      { keys: ['~'], label: 'Toggle developer terminal' },
      { keys: ['?'], label: 'Toggle this shortcut sheet' },
    ],
  },
  {
    title: 'Project Modal & Lightbox',
    items: [
      { keys: ['←', '→'], label: 'Browse projects or screenshots' },
      { keys: ['+', '-'], label: 'Zoom screenshot in / out' },
      { keys: ['0'], label: 'Reset screenshot zoom' },
      { keys: ['Esc'], label: 'Close modal, drawer, or exit Walk mode' },
    ],
  },
];

export function ShortcutModal({ open, onClose }: ShortcutModalProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bento-card p-5 sm:p-6 space-y-5 bg-[var(--paper)] border-[var(--line-strong)]"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--line)]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[var(--accent)]/12 text-[var(--accent-ink)] grid place-items-center">
                  <Keyboard className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[var(--navy)]">Keyboard Shortcuts</h2>
                  <p className="text-[11px] text-[var(--muted)]">Press ? anytime to toggle</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close keyboard shortcuts"
                className="tactile-press w-8 h-8 rounded-full grid place-items-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {SHORTCUT_GROUPS.map((group) => (
                <div key={group.title} className="space-y-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--accent-ink)]">
                    {group.title}
                  </p>
                  <ul className="space-y-1.5">
                    {group.items.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-center justify-between gap-3 py-1 text-xs text-[var(--navy)]"
                      >
                        <span className="text-[var(--muted)]">{item.label}</span>
                        <span className="flex items-center gap-1 shrink-0">
                          {item.keys.map((k) => (
                            <kbd
                              key={k}
                              className="font-mono text-[10.5px] leading-none min-w-[24px] text-center px-1.5 py-1 rounded-[6px] bg-[var(--cream)] border border-[var(--line-strong)] text-[var(--navy)] shadow-[0_1px_0_var(--line)]"
                            >
                              {k}
                            </kbd>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
