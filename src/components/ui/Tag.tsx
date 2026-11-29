import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Small technical label, e.g. a technology name. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border border-line px-2 py-1 font-mono text-micro uppercase text-ink-muted',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function TagList({ items, label, className }: { items: readonly string[]; label: string; className?: string }) {
  if (!items.length) return null;
  return (
    <ul aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {items.map((item) => (
        <li key={item}>
          <Tag>{item}</Tag>
        </li>
      ))}
    </ul>
  );
}
