import { Suspense, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { mdxComponents, RichTextContent } from '@/components/content/RichTextContent';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageTitle } from '@/components/layout/PageTitle';
import { ProjectMedia } from '@/components/projects/ProjectMedia';
import { LoadingState } from '@/components/ui/LoadingState';
import { DemoContainer } from '@/demos/DemoContainer';
import { STATUS_LABELS } from '@/lib/format';
import { getCaseStudy, getProjectBySlug, projects } from '@/lib/content';
import { personJsonLd } from '@/lib/head';
import { resolveHeroMedia } from '@/lib/media';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { absoluteUrl } from '@/lib/utils';
import type { ProjectEntry } from '@/types/content';
import NotFound from './NotFound';

export default function ProjectPage() {
  const { slug = '' } = useParams();
  const project = getProjectBySlug(slug);
  if (!project) return <NotFound />;
  return <CaseStudy key={project.slug} project={project} />;
}

/** The project after this one, wrapping around so every page has a next link. */
function nextProject(project: ProjectEntry): ProjectEntry | undefined {
  if (projects.length < 2) return undefined;
  return projects[(projects.indexOf(project) + 1) % projects.length];
}

/**
 * Shared opening for every project: oversized title, one-sentence description,
 * role, then the most useful image or demo. The case study (MDX) follows in a
 * ~65-character column and sets each page's own rhythm.
 */
function CaseStudy({ project }: { project: ProjectEntry }) {
  const next = nextProject(project);
  const Body = project.hasCaseStudy ? getCaseStudy(project.slug)?.Component : undefined;
  const image = project.coverImage ?? project.thumbnail;
  const lead = resolveHeroMedia(project);

  const facts: { label: string; value: ReactNode }[] = [];
  if (project.role) facts.push({ label: 'Role', value: project.role });
  facts.push({ label: 'Year', value: project.period ?? project.year });
  if (project.status !== 'completed') facts.push({ label: 'Status', value: STATUS_LABELS[project.status] });
  if (project.technologies.length) facts.push({ label: 'Built with', value: project.technologies.join(', ') });
  const links = [
    project.liveUrl && { label: 'Live site', href: project.liveUrl },
    project.githubUrl && { label: 'Source code', href: project.githubUrl },
  ].filter(Boolean) as { label: string; href: string }[];

  const demoLed = lead === 'demo' && Boolean(project.demo?.componentId);
  const details = (
    <dl className="grid w-fit grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-small">
      {facts.map((f) => (
        <div key={f.label} className="contents">
          <dt className="text-cobalt">{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
      {links.length > 0 && (
        <div className="contents">
          <dt className="text-cobalt">Links</dt>
          <dd className="flex flex-wrap gap-x-4">
            {links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link">
                {l.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </dd>
        </div>
      )}
    </dl>
  );

  return (
    <article>
      <div aria-hidden="true" className="read-progress" />
      <Seo
        path={paths.project(project.slug)}
        title={project.title}
        description={project.description}
        image={image}
        imageAlt={project.coverImageAlt}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          headline: project.subtitle,
          description: project.description,
          dateCreated: String(project.year),
          genre: project.category,
          keywords: project.technologies.join(', '),
          author: personJsonLd(),
          ...(absoluteUrl(paths.project(project.slug)) ? { url: absoluteUrl(paths.project(project.slug)) } : {}),
          ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
        }}
      />

      <PageContainer>
        <PageTitle>{project.title}</PageTitle>

        {demoLed ? (
          <>
            {/* Demo-led pages: one sentence, then straight into the demo. Details follow it. */}
            <p className="mt-6 max-w-[60ch] text-lead md:mt-8">{project.intro ?? project.description}</p>
            <div className="mt-6 md:mt-8">
              <DemoContainer id={project.demo!.componentId!} />
              {/* Outside the demo, so it stays available even if the demo fails to load. */}
              {project.githubUrl && (
                <p className="mt-6">
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="link text-body font-medium">
                    View original project on GitHub
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              )}
            </div>
            <div className="mt-10 border-t border-rule pt-6">{details}</div>
          </>
        ) : (
          <>
            <div className="mt-6 grid gap-x-6 gap-y-8 md:mt-8 md:grid-cols-12">
              <p className="max-w-[48ch] text-lead md:col-span-7">{project.intro ?? project.description}</p>
              <div className="self-start md:col-span-4 md:col-start-9">{details}</div>
            </div>
            {lead && (
              <div className="scroll-drift mt-12 md:mt-16">
                <ProjectMedia project={project} priority />
              </div>
            )}
          </>
        )}

        {Body && (
          <RichTextContent className="mt-16 md:mt-24">
            <Suspense fallback={<LoadingState label="Loading case study" />}>
              <Body components={mdxComponents} />
            </Suspense>
          </RichTextContent>
        )}

        <nav aria-label="Project navigation" className="scroll-reveal mt-section mb-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 text-body">
          <Link to={paths.projects} className="link">
            Back to Work
          </Link>
          {next && (
            <Link to={paths.project(next.slug)} rel="next" className="link">
              Next project: {next.title}
            </Link>
          )}
        </nav>
      </PageContainer>
    </article>
  );
}
