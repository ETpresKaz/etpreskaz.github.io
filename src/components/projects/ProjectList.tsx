import { Link } from 'react-router';
import { Arrow } from '@/components/ui/Arrow';
import { Badge } from '@/components/ui/Badge';
import { paths } from '@/lib/paths';
import type { ProjectEntry } from '@/types/content';

const COLUMNS = 'grid grid-cols-12 gap-x-6';

/**
 * Index-style table of projects (the full archive). Rows are links;
 * column headers are visual only on wide screens.
 */
export function ProjectList({ projects }: { projects: readonly ProjectEntry[] }) {
  return (
    <div>
      <div aria-hidden="true" className={`${COLUMNS} hidden border-b border-line-strong pb-3 font-mono text-micro uppercase text-ink-muted md:grid`}>
        <span className="col-span-1">No.</span>
        <span className="col-span-5">Project</span>
        <span className="col-span-3">Discipline</span>
        <span className="col-span-1">Year</span>
        <span className="col-span-2 text-right">Status</span>
      </div>
      <ol>
        {projects.map((project) => (
          <li key={project.id} className="border-b border-line">
            <Link
              to={paths.project(project.slug)}
              className={`group ${COLUMNS} items-baseline gap-y-2 py-6 transition-colors duration-150 hover:bg-surface md:py-8`}
            >
              <span className="label col-span-2 md:col-span-1">{project.number}</span>
              <span className="col-span-10 flex flex-col gap-1 md:col-span-5">
                <span className="font-display text-h3 group-hover:text-accent-ink">
                  {project.title} <Arrow direction="ne" className="text-[0.7em] opacity-0 transition-opacity group-hover:opacity-100" />
                </span>
                <span className="text-small text-ink-muted">{project.subtitle}</span>
              </span>
              <span className="col-span-6 col-start-3 text-small md:col-span-3 md:col-start-auto">
                <span className="sr-only">Discipline: </span>
                {project.category}
              </span>
              <span className="col-span-4 font-mono text-small md:col-span-1">
                <span className="sr-only">Year: </span>
                {project.year}
              </span>
              <span className="col-span-10 col-start-3 md:col-span-2 md:col-start-auto md:text-right">
                <Badge status={project.status} />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
