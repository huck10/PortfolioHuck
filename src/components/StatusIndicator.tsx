import { ProjectStatus } from '../data/portfolio';

const STATUS_DOT_STYLES: Record<ProjectStatus, string> = {
  Completed: 'bg-[var(--success)]',
  'In Development': 'bg-[var(--accent)]',
  Concept: 'bg-[var(--muted)]',
};

const STATUS_TEXT_STYLES: Record<ProjectStatus, string> = {
  Completed: 'text-[var(--success)]',
  'In Development': 'text-[var(--accent-ink)]',
  Concept: 'text-[var(--muted)]',
};

export function StatusIndicator({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${STATUS_DOT_STYLES[status]}`}
      />
      <span className={STATUS_TEXT_STYLES[status]}>{status}</span>
    </span>
  );
}
