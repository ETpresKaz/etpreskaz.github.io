import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  /** Large figure shown in the hatched panel, e.g. "00". */
  figure?: string;
  /** Mono label above the title, e.g. "Index — 0 entries". */
  label: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/**
 * Intentional "nothing here yet" panel styled like a drawing's section fill.
 * Reads as a designed state, not an error.
 */
export function EmptyState({ figure = '00', label, title, children, action, className }: EmptyStateProps) {
  return (
    <div className={cn('grid border border-line md:grid-cols-12', className)}>
      <div
        aria-hidden="true"
        className="hatch relative flex min-h-36 items-end border-b border-line p-6 md:col-span-4 md:min-h-72 md:border-r md:border-b-0 lg:col-span-3"
      >
        <span className="font-display text-h1 font-medium text-ink-subtle">{figure}</span>
      </div>
      <div className="flex flex-col gap-6 p-6 md:col-span-8 md:p-10 lg:col-span-9 lg:p-12">
        <p className="label">{label}</p>
        <h3 className="max-w-[18ch] text-h3">{title}</h3>
        {children && <div className="max-w-reading text-body-lg text-ink-muted">{children}</div>}
        {action && <div className="mt-auto pt-2">{action}</div>}
      </div>
    </div>
  );
}
