import { formatDateRange } from '@/lib/format';
import type { ExperienceEntry as Entry } from '@/types/content';

/** One row: a narrow date column beside organization, role and description. Dates stack above on phones. */
export function ExperienceEntry({ entry }: { entry: Entry }) {
  return (
    <li className="scroll-reveal grid gap-x-6 gap-y-2 border-b border-rule py-6 md:grid-cols-12 md:py-8">
      <p className="text-small text-muted md:col-span-2 md:pt-1.5">
        <time dateTime={entry.start}>{formatDateRange(entry)}</time>
      </p>
      <div className="flex flex-col gap-1 md:col-span-8">
        <h2 className="font-display text-h3 uppercase">
          {entry.link ? (
            <a href={entry.link} target="_blank" rel="noopener noreferrer" className="link">
              {entry.organization}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            entry.organization
          )}
        </h2>
        <p className="text-body">
          {entry.role}
          {entry.location && <span className="text-muted"> · {entry.location}</span>}
        </p>
        {entry.description && <p className="mt-2 max-w-[65ch] text-body text-muted">{entry.description}</p>}
        {entry.accomplishments && entry.accomplishments.length > 0 && (
          <ul className="mt-2 flex max-w-[65ch] list-disc flex-col gap-1 pl-5 text-body text-muted">
            {entry.accomplishments.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
