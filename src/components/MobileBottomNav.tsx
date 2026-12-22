import { Box, FolderKanban, Home, MessageSquare, User } from 'lucide-react';
import { motion } from 'motion/react';
import type { PageId } from './ProfileRail';

interface MobileBottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const ITEMS: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'projects', label: 'Work', icon: FolderKanban },
  { id: 'diorama', label: '3D', icon: Box },
  { id: 'about', label: 'About', icon: User },
  { id: 'contact', label: 'Contact', icon: MessageSquare },
];

export function MobileBottomNav({ activePage, onNavigate }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="min-[1100px]:hidden fixed bottom-3 inset-x-0 z-40 flex justify-center px-3 pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-full bg-[var(--paper)]/92 backdrop-blur-md border border-[var(--line-strong)] shadow-[0_14px_36px_-12px_rgba(6,12,26,0.42)]">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`tactile-press relative h-10 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors ${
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
              <span className="relative z-10 hidden min-[400px]:inline">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
