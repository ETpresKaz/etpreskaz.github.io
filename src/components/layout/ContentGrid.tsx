import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * 12-column grid. Children place themselves with `col-span-*` / `col-start-*`
 * classes; this keeps every page aligned to the same columns.
 */
export function ContentGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid grid-cols-12 gap-x-6 gap-y-10', className)}>{children}</div>;
}
