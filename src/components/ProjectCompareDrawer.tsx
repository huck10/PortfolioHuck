import { ArrowUpRight, GitCompare, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatCategoryLabel, ProjectItem } from '../data/portfolio';
import { StatusIndicator } from './StatusIndicator';

interface ProjectCompareDrawerProps {
  open: boolean;
  projects: ProjectItem[];
  onClose: () => void;
  onRemove: (projectId: string) => void;
  onOpenProject: (projectId: string) => void;
}

export function ProjectCompareDrawer({
  open,
  projects,
  onClose,
  onRemove,
  onOpenProject,
}: ProjectCompareDrawerProps) {
  return (
    <AnimatePresence>
      {open && projects.length > 0 && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Compare selected projects"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[72] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[88vh] overflow-y-auto shell-scroll rounded-[24px] bg-[var(--paper)] border border-[var(--line-strong)] shadow-[0_32px_70px_-20px_rgba(0,0,0,0.45)]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[var(--paper)] border-b border-[var(--line)]">
              <div className="flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-[var(--accent-ink)]" />
                <h3 className="text-base font-bold text-[var(--navy)]">
                  Compare Projects ({projects.length}/2)
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comparison"
                className="w-8 h-8 rounded-full grid place-items-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="rounded-[18px] bg-[var(--cream)] border border-[var(--line)] p-4 space-y-4 flex flex-col"
                >
                  <div className="relative aspect-[16/9] rounded-[12px] overflow-hidden border border-[var(--line)] bg-[#141418]">
                    <img src={p.image} alt={p.imageAlt} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => onRemove(p.id)}
                      aria-label={`Remove ${p.title} from comparison`}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/75 text-white grid place-items-center hover:bg-[var(--accent)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[var(--accent-ink)]">{formatCategoryLabel(p.category)}</span>
                      <span className="font-mono tabular-nums text-[var(--muted)]">{p.year}</span>
                    </div>
                    <h4 className="text-lg font-bold text-[var(--navy)]">{p.title}</h4>
                    <p className="text-xs text-[var(--muted)]">{p.subtitle}</p>
                  </div>

                  <div className="space-y-2.5 text-xs pt-3 border-t border-[var(--line)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[var(--muted)]">Status</span>
                      <StatusIndicator status={p.status} />
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-mono text-[var(--muted)] shrink-0">Role</span>
                      <span className="text-[var(--navy)] font-medium text-right">{p.role}</span>
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <span className="font-mono text-[var(--muted)] block">Tech Stack</span>
                      <div className="flex flex-wrap gap-1">
                        {p.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-full bg-[var(--paper)] border border-[var(--line)] text-[10.5px] font-medium text-[var(--navy)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1 pt-1">
                      <span className="font-mono text-[var(--muted)] block">Deliverables</span>
                      <ul className="space-y-0.5 text-[var(--navy)] opacity-90">
                        {p.deliverables.map((d) => (
                          <li key={d} className="flex gap-1.5">
                            <span className="text-[var(--accent-ink)]">•</span>
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-auto pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProject(p.id);
                      }}
                      className="min-h-[34px] px-3.5 py-1.5 rounded-full bg-[var(--accent)] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--accent-hover)] cursor-pointer"
                    >
                      <span>Inspect</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    {p.links.liveUrl && (
                      <a
                        href={p.links.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[var(--accent-ink)] hover:underline"
                      >
                        Live Site ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
