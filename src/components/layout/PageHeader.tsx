import type { ReactNode } from 'react';
import { AccentPeriod } from '@/components/ui/AccentPeriod';
import { cn } from '@/lib/utils';
import { PageContainer } from './PageContainer';

export interface PageHeaderProps {
  /** Mono label above the title, e.g. "Index". */
  eyebrow: string;
  /** Title lines; each renders on its own line on wide screens. */
  title: string | readonly string[];
  intro?: ReactNode;
  /** Content beneath the intro, aligned right on wide screens (e.g. metadata). */
  aside?: ReactNode;
  className?: string;
}

/** Top-of-page header for interior pages: large title, intro, hairline below. */
export function PageHeader({ eyebrow, title, intro, aside, className }: PageHeaderProps) {
  const lines = typeof title === 'string' ? [title] : title;
  return (
    <div className={cn('pt-16 md:pt-24', className)}>
      <PageContainer>
        <div className="grid grid-cols-12 gap-x-6 gap-y-8 border-b border-line pb-stack">
          <p className="label col-span-12 flex items-center gap-3 animate-fade">
            <span aria-hidden="true" className="inline-block size-1.5 bg-accent" />
            {eyebrow}
          </p>
          <h1 className="col-span-12 text-h1 uppercase animate-lift lg:col-span-10">
            {lines.map((line, i) => (
              <span key={i} className="block">
                {i === lines.length - 1 ? <AccentPeriod text={line} /> : line}
              </span>
            ))}
          </h1>
          {intro && (
            <div className="col-span-12 max-w-[52ch] text-lead text-ink-muted animate-fade [animation-delay:120ms] md:col-span-8 lg:col-span-6">
              {intro}
            </div>
          )}
          {aside && (
            <div className="col-span-12 animate-fade [animation-delay:180ms] lg:col-span-5 lg:col-start-8 lg:self-end">
              {aside}
            </div>
          )}
        </div>
      </PageContainer>
    </div>
  );
}
