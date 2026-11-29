import { Link } from 'react-router';
import { Arrow } from '@/components/ui/Arrow';
import { Badge } from '@/components/ui/Badge';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { paths } from '@/lib/paths';
import { cn } from '@/lib/utils';
import type { ProjectEntry } from '@/types/content';

/**
 * Large, full-width feature for one project — used for "Selected Work".
 * Alternates image alignment by position for an editorial rhythm.
 */
export function ProjectShowcase({ project, position = 0 }: { project: ProjectEntry; position?: number }) {
  const image = project.coverImage ?? project.thumbnail;
  const flipped = position % 2 === 1;
  const href = paths.project(project.slug);

  return (
    <article className="group relative grid grid-cols-12 gap-x-6 gap-y-8 border-t border-line pt-6">
      <div className={cn('col-span-12 lg:col-span-8', flipped && 'lg:order-2 lg:col-start-5')}>
        {image ? (
          <ResponsiveImage
            src={image}
            alt={project.coverImageAlt ?? ''}
            aspectRatio="16 / 10"
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          />
        ) : (
          <div aria-hidden="true" className="hatch flex aspect-[16/10] items-end border border-line p-6">
            <span className="font-display text-h1 text-ink-subtle">{project.number}</span>
          </div>
        )}
      </div>

      <div className={cn('col-span-12 flex flex-col gap-6 lg:col-span-4', flipped && 'lg:order-1 lg:col-start-1')}>
        <div className="flex items-baseline justify-between gap-4">
          <span className="label">({project.number})</span>
          <Badge status={project.status} />
        </div>
        <h3 className="text-h2">
          <Link to={href} className="after:absolute after:inset-0 group-hover:text-accent-ink">
            {project.title}
          </Link>
        </h3>
        <p className="text-lead text-ink-muted">{project.subtitle}</p>
        <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-line pt-4 font-mono text-micro uppercase">
          <div>
            <dt className="text-ink-muted">Discipline</dt>
            <dd className="mt-1 text-ink">{project.category}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">Year</dt>
            <dd className="mt-1 text-ink">{project.year}</dd>
          </div>
        </dl>
        <span aria-hidden="true" className="inline-flex items-center gap-2 text-[0.8125rem] font-medium uppercase tracking-[0.08em]">
          Read case study <Arrow />
        </span>
      </div>
    </article>
  );
}
