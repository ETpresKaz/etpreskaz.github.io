import { Link } from 'react-router';
import { paths } from '@/lib/paths';
import type { ProjectEntry } from '@/types/content';

export interface IndexRow {
  title: string;
  description: string;
  /** Internal path. Rows without one render as plain text. */
  href?: string;
}

const titleClass = 'font-display text-h2 uppercase md:col-span-6';
const rowClass = 'grid gap-x-6 gap-y-1.5 py-5 md:grid-cols-12 md:items-baseline md:py-6';

/**
 * Compact index: full-width rows divided by fine rules, a large title on the left and
 * a short description on the right. Linked rows underline the title in cobalt on
 * hover and keyboard focus.
 */
export function IndexRows({ rows, className }: { rows: readonly IndexRow[]; className?: string }) {
  return (
    <ul className={`border-t-[3px] border-cobalt ${className ?? ''}`}>
      {rows.map((row) => (
        <li key={row.title} className="scroll-reveal border-b border-rule">
          {row.href ? (
            <Link to={row.href} className={`group ${rowClass} focus-visible:outline-offset-2`}>
              <span
                className={`${titleClass} decoration-2 underline-offset-[0.1em] text-cobalt transition-[color] group-hover:text-ink group-hover:underline group-focus-visible:text-ink group-focus-visible:underline`}
              >
                {row.title}
              </span>
              <span className="text-body text-muted md:col-span-6">{row.description}</span>
            </Link>
          ) : (
            <div className={rowClass}>
              <span className={titleClass}>{row.title}</span>
              <span className="text-body text-muted md:col-span-6">{row.description}</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ProjectRows({ projects }: { projects: readonly ProjectEntry[] }) {
  return (
    <IndexRows rows={projects.map((p) => ({ title: p.title, description: p.description, href: paths.project(p.slug) }))} />
  );
}
