import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface MetaItem {
  label: string;
  value: ReactNode;
}

/** Label/value specification list in technical-drawing style. */
export function MetaList({
  items,
  columns = 4,
  className,
}: {
  items: readonly MetaItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  if (!items.length) return null;
  const cols = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[columns];
  return (
    <dl className={cn('grid grid-cols-1 gap-x-8 gap-y-5', cols, className)}>
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-1.5 border-t border-line pt-3">
          <dt className="font-mono text-micro uppercase text-ink-muted">{item.label}</dt>
          <dd className="text-small text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
