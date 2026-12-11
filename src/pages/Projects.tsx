import { Link } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageTitle } from '@/components/layout/PageTitle';
import { ProjectMedia } from '@/components/projects/ProjectMedia';
import { projectsContent } from '@/content/pages/projects';
import { STATUS_LABELS } from '@/lib/format';
import { projects } from '@/lib/content';
import { hasProjectMedia } from '@/lib/media';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { cn } from '@/lib/utils';
import type { ProjectEntry } from '@/types/content';

export default function Projects() {
  // Years only help when they differ.
  const showYears = new Set(projects.map((p) => p.year)).size > 1;

  return (
    <>
      <Seo path={paths.projects} title="Work" description={projectsContent.description} />
      <PageContainer className="pb-section">
        <PageTitle>{projectsContent.headline}</PageTitle>

        {projects.length === 0 ? (
          <p className="mt-10 max-w-[50ch] text-lead">{projectsContent.empty}</p>
        ) : (
          <ol className="mt-10 border-t-[3px] border-cobalt md:mt-14" aria-label="Projects">
            {projects.map((project) => (
              <WorkEntry key={project.slug} project={project} showYear={showYears} />
            ))}
          </ol>
        )}
      </PageContainer>
    </>
  );
}

/**
 * Titles share the left edge; media shares the right edge and keeps its own
 * proportions. Without media, the description takes the right-hand columns instead.
 */
function WorkEntry({ project, showYear }: { project: ProjectEntry; showYear: boolean }) {
  const media = hasProjectMedia(project);
  const meta = [showYear && String(project.year), project.status !== 'completed' && STATUS_LABELS[project.status]].filter(Boolean);

  return (
    <li className="scroll-reveal grid gap-x-6 gap-y-5 border-b border-rule py-8 md:grid-cols-12 md:py-10">
      <div className={cn('flex flex-col gap-3', media ? 'md:col-span-4' : 'md:col-span-6')}>
        <h2 className="font-display text-h2 uppercase">
          <Link
            to={paths.project(project.slug)}
            className="text-cobalt decoration-2 underline-offset-[0.1em] transition-[color] hover:text-ink hover:underline focus-visible:text-ink focus-visible:underline"
          >
            {project.title}
          </Link>
        </h2>
        {media && <Description project={project} meta={meta} />}
      </div>

      {media ? (
        <div className="md:col-span-7 md:col-start-6 md:justify-self-end">
          <ProjectMedia project={project} preferThumbnail revealSummary />
        </div>
      ) : (
        <div className="md:col-span-6 md:pt-2">
          <Description project={project} meta={meta} />
        </div>
      )}
    </li>
  );
}

function Description({ project, meta }: { project: ProjectEntry; meta: (string | false)[] }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="max-w-[48ch] text-body">{project.description}</p>
      {meta.length > 0 && <p className="text-small text-muted">{meta.join(' · ')}</p>}
    </div>
  );
}
