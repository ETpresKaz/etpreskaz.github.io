import { ExternalLink } from '@/components/ui/ExternalLink';
import { formatDateRange } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ExperienceEntry as Entry, ExperienceType } from '@/types/content';

export const EXPERIENCE_TYPE_LABELS: Record<ExperienceType, string> = {
  education: 'Education',
  internship: 'Internship',
  research: 'Research',
  employment: 'Employment',
  organization: 'Organization',
  award: 'Award',
};

/** One row of the experience timeline. */
export function ExperienceEntry({ entry, compact = false }: { entry: Entry; compact?: boolean }) {
  const ongoing = !entry.end && entry.type !== 'award';
  const range = formatDateRange(entry);

  return (
    <li className="relative grid grid-cols-12 gap-x-6 gap-y-3 border-t border-line py-8 md:py-10">
      {/* Timeline node — filled rust when ongoing. Status is also conveyed by "Present" text. */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute -top-[4.5px] left-0 size-2 rotate-45',
          ongoing ? 'bg-accent' : 'border border-line-strong bg-background',
        )}
      />
      <p className="col-span-12 font-mono text-small text-ink md:col-span-3">
        <time dateTime={entry.start}>{range}</time>
      </p>

      <div className="col-span-12 flex flex-col gap-2 md:col-span-6">
        <h3 className="text-h3">
          {entry.link ? (
            <ExternalLink href={entry.link} className="font-display">
              {entry.organization}
            </ExternalLink>
          ) : (
            entry.organization
          )}
        </h3>
        <p className="text-body-lg text-ink">{entry.role}</p>
        {!compact && entry.description && <p className="mt-2 max-w-reading text-body text-ink-muted">{entry.description}</p>}
        {!compact && entry.accomplishments && entry.accomplishments.length > 0 && (
          <ul className="mt-3 flex flex-col gap-2 text-body text-ink-muted">
            {entry.accomplishments.map((item) => (
              <li key={item} className="grid grid-cols-[1.5rem_1fr]">
                <span aria-hidden="true" className="font-mono text-accent">—</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <dl className="col-span-12 flex flex-wrap gap-x-6 gap-y-1 font-mono text-micro uppercase text-ink-muted md:col-span-3 md:flex-col md:items-end md:text-right">
        <div>
          <dt className="sr-only">Type</dt>
          <dd>{EXPERIENCE_TYPE_LABELS[entry.type]}</dd>
        </div>
        {entry.location && (
          <div>
            <dt className="sr-only">Location</dt>
            <dd>{entry.location}</dd>
          </div>
        )}
      </dl>
    </li>
  );
}
