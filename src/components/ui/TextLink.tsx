import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Arrow, type ArrowDirection } from './Arrow';
import { SmartLink } from './SmartLink';

export interface TextLinkProps {
  href: string;
  children: ReactNode;
  arrow?: ArrowDirection;
  /** 'accent' colours the text rust; 'ink' keeps body colour and only the underline is rust. */
  tone?: 'ink' | 'accent';
  className?: string;
}

/** Inline/standalone text link with a rust underline that draws in on hover. */
export function TextLink({ href, children, arrow, tone = 'ink', className }: TextLinkProps) {
  return (
    <SmartLink
      href={href}
      className={cn(
        'group link-underline inline-flex items-baseline gap-2 pb-0.5',
        tone === 'accent' ? 'text-accent-ink' : 'text-ink hover:text-accent-ink',
        className,
      )}
    >
      <span>{children}</span>
      {arrow && <Arrow direction={arrow} />}
    </SmartLink>
  );
}
