import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SectionHeaderProps {
  /** Section number, e.g. "01". */
  number?: string;
  title: string;
  /** Used for aria-labelledby on the parent Section. */
  id?: string;
  /** Short supporting text beside the title. */
  description?: ReactNode;
  /** Right-aligned element, typically a TextLink. */
  action?: ReactNode;
  className?: string;
}

/**
 * Editorial section opener: a full-width rule, a mono index, the title, and an
 * optional description/action aligned to a 12-column grid.
 */
export function SectionHeader({ number, title, id, description, action, className }: SectionHeaderProps) {
  return (
    <div className={cn('mb-stack grid grid-cols-12 gap-x-6 gap-y-6 border-t border-line-strong pt-5', className)}>
      <p className="label col-span-12 md:col-span-2" aria-hidden={number ? undefined : true}>
        {number ? <>({number})</> : null}
      </p>
      <div className="col-span-12 flex flex-col gap-5 md:col-span-10 lg:col-span-6">
        <h2 id={id} className="text-h2">
          {title}
        </h2>
        {description && <div className="max-w-[46ch] text-body text-ink-muted">{description}</div>}
      </div>
      {action && (
        <div className="col-span-12 flex items-end md:col-span-10 md:col-start-3 lg:col-span-4 lg:col-start-9 lg:justify-end">
          {action}
        </div>
      )}
    </div>
  );
}
