import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

// Max widths apply to the content box; gutters sit outside them, so "content"
// is exactly 1280px of usable width on large screens.
const widths = {
  reading: 'max-w-[calc(var(--container-reading)+var(--spacing-gutter)*2)]',
  content: 'max-w-[calc(var(--container-content)+var(--spacing-gutter)*2)]',
  wide: 'max-w-[calc(var(--container-wide)+var(--spacing-gutter)*2)]',
} as const;

export interface PageContainerProps {
  size?: keyof typeof widths;
  as?: ElementType;
  className?: string;
  children: ReactNode;
}

/** Horizontally centred container with responsive side gutters. */
export function PageContainer({ size = 'content', as: Tag = 'div', className, children }: PageContainerProps) {
  return <Tag className={cn('mx-auto w-full px-gutter', widths[size], className)}>{children}</Tag>;
}
