import { STATUS_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ProjectStatus } from '@/types/content';

const markers: Record<ProjectStatus, string> = {
  completed: 'bg-ink',
  'in-progress': 'bg-accent',
  planned: 'border border-ink-muted bg-transparent',
};

/** Project status indicator. The text label carries the meaning; the marker is reinforcement. */
export function Badge({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-mono text-micro uppercase text-ink-muted', className)}>
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', markers[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
}
