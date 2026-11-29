import { SectionHeader } from '@/components/layout/SectionHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { TextLink } from '@/components/ui/TextLink';
import { homeContent } from '@/content/pages/home';
import { paths } from '@/lib/paths';
import { padNumber } from '@/lib/utils';
import type { ProjectEntry } from '@/types/content';
import { ProjectShowcase } from './ProjectShowcase';

/** Homepage section: featured projects as full-width showcases, or an intentional empty state. */
export function SelectedWork({
  featured,
  totalPublished,
  number,
}: {
  featured: readonly ProjectEntry[];
  totalPublished: number;
  number: string;
}) {
  const copy = homeContent.selectedWork;
  return (
    <>
      <SectionHeader
        id="work-title"
        number={number}
        title={copy.title}
        description={copy.intro}
        action={
          totalPublished > 0 ? (
            <TextLink href={paths.projects} arrow="e">
              All projects ({padNumber(totalPublished)})
            </TextLink>
          ) : undefined
        }
      />
      {featured.length > 0 ? (
        <div className="flex flex-col gap-stack">
          {featured.map((project, i) => (
            <ProjectShowcase key={project.id} project={project} position={i} />
          ))}
        </div>
      ) : (
        <EmptyState
          label={`Index — ${padNumber(totalPublished)} published`}
          title={copy.emptyTitle}
          action={
            totalPublished > 0 ? (
              <TextLink href={paths.projects} arrow="e">
                Browse the project index
              </TextLink>
            ) : undefined
          }
        >
          <p>{copy.emptyBody}</p>
        </EmptyState>
      )}
    </>
  );
}
