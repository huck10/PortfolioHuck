import { Box, FolderKanban, GraduationCap, Home, MessageSquare, User } from 'lucide-react';
import { motion } from 'motion/react';
import type { PageId } from './ProfileRail';

interface MobileBottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenHuck: () => void;
  huckOpen: boolean;
}

const ITEMS: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'projects', label: 'Work', icon: FolderKanban },
  { id: 'diorama', label: '3D', icon: Box },
  { id: 'about', label: 'About', icon: User },
  { id: 'contact', label: 'Contact', icon: MessageSquare },
];

export function MobileBottomNav({
  activePage,
  onNavigate,
  onOpenHuck,
  huckOpen,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="min-[1100px]:hidden fixed bottom-[max(12px,env(safe-area-inset-bottom))] inset-x-0 z-40 flex items-center justify-center gap-2 px-3 pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 p-1.5 rounded-full bg-[var(--paper)]/92 backdrop-blur-md border border-[var(--line-strong)] shadow-[0_14px_36px_-12px_rgba(6,12,26,0.42)]">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              aria-label={item.label}
              className={`tactile-press relative h-10 px-2.5 min-[480px]:px-3.5 rounded-full flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors ${
                active ? 'text-white' : 'text-[var(--muted)] hover:text-[var(--navy)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-bottom-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[var(--accent)]"
                />
              )}
              <Icon className="relative z-10 w-4 h-4 shrink-0" />
              <span
                className={`relative z-10 whitespace-nowrap ${
                  active ? 'hidden min-[360px]:inline' : 'hidden min-[480px]:inline'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {!huckOpen && (
        <motion.button
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.16 }}
          type="button"
          onClick={onOpenHuck}
          aria-label="Ask Huck, Game and Web Dev AI Professor"
          title="Ask Huck"
          className="pointer-events-auto w-[54px] h-[54px] shrink-0 rounded-full bg-[var(--navy)] text-[var(--cream)] border border-[var(--line-strong)] shadow-[0_14px_36px_-12px_rgba(6,12,26,0.48)] grid place-items-center cursor-pointer hover:bg-[var(--accent)] hover:text-white transition-colors"
        >
          <GraduationCap className="w-5 h-5" />
        </motion.button>
      )}
    </nav>
  );
}
