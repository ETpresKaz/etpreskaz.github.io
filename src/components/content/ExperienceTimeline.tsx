import { cn } from '@/lib/utils';
import type { ExperienceEntry as Entry, ExperienceType } from '@/types/content';
import { ExperienceEntry } from './ExperienceEntry';

export interface ExperienceTimelineProps {
  entries: readonly Entry[];
  /** Hide descriptions and accomplishments (homepage preview). */
  compact?: boolean;
  /** Only show these types. */
  types?: readonly ExperienceType[];
  /** Maximum number of entries. */
  limit?: number;
  className?: string;
}

/** Editorial timeline of experience entries, newest first. */
export function ExperienceTimeline({ entries, compact, types, limit, className }: ExperienceTimelineProps) {
  const visible = entries.filter((e) => !types || types.includes(e.type)).slice(0, limit);
  if (!visible.length) return null;
  return (
    <ol className={cn('border-b border-line', className)}>
      {visible.map((entry) => (
        <ExperienceEntry key={entry.id} entry={entry} compact={compact} />
      ))}
    </ol>
  );
}
