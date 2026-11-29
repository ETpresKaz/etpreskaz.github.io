import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { PageContainer, type PageContainerProps } from './PageContainer';

export interface SectionProps {
  id?: string;
  /** 'dark' (deep charcoal) and 'charcoal' remap colour tokens for everything inside. */
  theme?: 'light' | 'dark' | 'charcoal';
  size?: PageContainerProps['size'];
  /** Accessible name when the section has no visible heading id to reference. */
  labelledBy?: string;
  spacing?: 'section' | 'block' | 'none';
  /** Draw a hairline at the top of the container. */
  rule?: boolean;
  className?: string;
  children: ReactNode;
}

const spacingClasses = { section: 'py-section', block: 'py-stack', none: '' };

/** A major page section with consistent vertical rhythm. */
export function Section({
  id,
  theme = 'light',
  size = 'content',
  labelledBy,
  spacing = 'section',
  rule = false,
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(theme === 'dark' && 'theme-dark', theme === 'charcoal' && 'theme-charcoal', className)}
    >
      <PageContainer size={size} className={cn(spacingClasses[spacing], rule && 'border-t border-line')}>
        {children}
      </PageContainer>
    </section>
  );
}
