import { ProjectStatus } from '../data/portfolio';

const STATUS_DOT_STYLES: Record<ProjectStatus, string> = {
  Completed: 'bg-[#4ADE80]',
  'In Development': 'bg-[#E5A93C]',
  Concept: 'bg-[#94A3B8]',
};

const STATUS_TEXT_STYLES: Record<ProjectStatus, string> = {
  Completed: 'text-[#A7F3D0]',
  'In Development': 'text-[#E5A93C]',
  Concept: 'text-[#CBD5E1]',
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
