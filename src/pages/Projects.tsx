import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectList } from '@/components/projects/ProjectList';
import { EmptyState } from '@/components/ui/EmptyState';
import { MetaList } from '@/components/ui/MetaList';
import { TextLink } from '@/components/ui/TextLink';
import { projectsContent } from '@/content/pages/projects';
import { projects } from '@/lib/content';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { padNumber } from '@/lib/utils';

export default function Projects() {
  const categories = [...new Set(projects.map((p) => p.category))];
  const years = projects.map((p) => p.year);
  const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}`.replace(/^(\d+)–\1$/, '$1') : '—';

  return (
    <>
      <Seo path={paths.projects} title="Work" description={projectsContent.intro} />
      <PageHeader
        eyebrow={projectsContent.eyebrow}
        title={projectsContent.headline}
        intro={projectsContent.intro}
        aside={
          <MetaList
            columns={3}
            items={[
              { label: 'Entries', value: <span className="font-mono">{padNumber(projects.length)}</span> },
              { label: 'Disciplines', value: <span className="font-mono">{padNumber(categories.length)}</span> },
              { label: 'Period', value: <span className="font-mono">{span}</span> },
            ]}
          />
        }
      />
      <PageContainer className="pt-stack pb-section">
        {projects.length > 0 ? (
          <ProjectList projects={projects} />
        ) : (
          <EmptyState
            label="Index — 00 entries"
            title={projectsContent.emptyTitle}
            action={
              <TextLink href={paths.about} arrow="e">
                Read about my interests
              </TextLink>
            }
          >
            <p>{projectsContent.emptyBody}</p>
          </EmptyState>
        )}
      </PageContainer>
    </>
  );
}
