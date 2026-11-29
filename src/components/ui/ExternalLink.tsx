import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Arrow } from './Arrow';

export interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  /** Hide the ↗ glyph (e.g. when the context already makes it obvious). */
  plain?: boolean;
}

/** Off-site link: opens in a new tab with rel="noopener noreferrer" and announces it to screen readers. */
export function ExternalLink({ href, children, className, plain }: ExternalLinkProps) {
  const opensNewTab = /^https?:\/\//i.test(href);
  return (
    <a
      href={href}
      className={cn('group link-underline inline-flex items-baseline gap-1.5 hover:text-accent-ink', className)}
      {...(opensNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      <span>{children}</span>
      {!plain && <Arrow direction="ne" className="text-[0.85em]" />}
      {opensNewTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
