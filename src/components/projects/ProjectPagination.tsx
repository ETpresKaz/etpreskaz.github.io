import { Link } from 'react-router';
import { Arrow } from '@/components/ui/Arrow';
import { TextLink } from '@/components/ui/TextLink';
import { paths } from '@/lib/paths';
import type { ProjectEntry } from '@/types/content';

/** Back-to-index plus previous/next links. Sides without a neighbour are simply omitted. */
export function ProjectPagination({ previous, next }: { previous?: ProjectEntry; next?: ProjectEntry }) {
  return (
    <nav aria-label="Project navigation" className="border-t border-line-strong">
      {(previous || next) && (
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="border-b border-line md:border-r">
            {previous && <PagerLink project={previous} direction="previous" />}
          </div>
          <div className="border-b border-line">{next && <PagerLink project={next} direction="next" />}</div>
        </div>
      )}
      <div className="pt-6">
        <TextLink href={paths.projects} arrow="w" className="text-small font-medium uppercase tracking-[0.08em]">
          Back to all projects
        </TextLink>
      </div>
    </nav>
  );
}

function PagerLink({ project, direction }: { project: ProjectEntry; direction: 'previous' | 'next' }) {
  const isNext = direction === 'next';
  return (
    <Link
      to={paths.project(project.slug)}
      rel={isNext ? 'next' : 'prev'}
      className={`group flex flex-col gap-3 py-8 hover:text-accent-ink md:px-8 ${isNext ? 'md:items-end md:text-right' : ''}`}
    >
      <span className="label inline-flex items-center gap-2">
        {!isNext && <Arrow direction="w" />}
        {isNext ? 'Next project' : 'Previous project'} · {project.number}
        {isNext && <Arrow direction="e" />}
      </span>
      <span className="font-display text-h3">{project.title}</span>
    </Link>
  );
}
