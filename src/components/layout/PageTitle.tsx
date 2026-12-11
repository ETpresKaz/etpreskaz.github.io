import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Oversized, left-aligned page title (Barlow Condensed, 56 → 96px). */
export function PageTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 className={cn('enter pt-8 font-display text-title text-cobalt uppercase md:pt-14', className)}>{children}</h1>;
}
