import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface PageContainerProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}

/**
 * The shared frame: 1280px of content plus side gutters. Header, index rows and
 * footer all sit in it, so they share one left edge.
 */
export function PageContainer({ as: Tag = 'div', className, children }: PageContainerProps) {
  return (
    <Tag className={cn('mx-auto w-full max-w-[calc(var(--container-content)+var(--spacing-gutter)*2)] px-gutter', className)}>
      {children}
    </Tag>
  );
}
