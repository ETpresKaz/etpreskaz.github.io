import { Suspense } from 'react';
import { useParams } from 'react-router';
import { mdxComponents, RichTextContent } from '@/components/content/RichTextContent';
import { PageContainer } from '@/components/layout/PageContainer';
import { ProjectHeroMedia } from '@/components/projects/ProjectHeroMedia';
import { ProjectMetadata } from '@/components/projects/ProjectMetadata';
import { ProjectPagination } from '@/components/projects/ProjectPagination';
import { LoadingState } from '@/components/ui/LoadingState';
import { getAdjacentProjects, getCaseStudy, getProjectBySlug } from '@/lib/content';
import { personJsonLd } from '@/lib/head';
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

function CaseStudy({ project }: { project: ProjectEntry }) {
  const { previous, next } = getAdjacentProjects(project.slug);
  const Body = project.hasCaseStudy ? getCaseStudy(project.slug)?.Component : undefined;
  const image = project.coverImage ?? project.thumbnail;

  return (
    <article>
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

      <header className="pt-16 md:pt-24">
        <PageContainer>
          <div className="grid grid-cols-12 gap-x-6 gap-y-8 border-b border-line pb-stack">
            <p className="label col-span-12 flex flex-wrap items-center gap-x-3 gap-y-1 animate-fade">
              <span aria-hidden="true" className="inline-block size-1.5 bg-accent" />
              <span>Project {project.number}</span>
              <span aria-hidden="true">/</span>
              <span>{project.category}</span>
              <span aria-hidden="true">/</span>
              <span>{project.year}</span>
            </p>
            <h1 className="col-span-12 text-h1 uppercase animate-lift lg:col-span-10">{project.title}</h1>
            <p className="col-span-12 max-w-[40ch] text-lead text-ink-muted animate-fade [animation-delay:120ms] lg:col-span-7">
              {project.subtitle}
            </p>
          </div>
        </PageContainer>
      </header>

      <PageContainer size="wide" className="pt-stack">
        <ProjectHeroMedia project={project} />
      </PageContainer>

      <PageContainer className="py-stack">
        <div className="grid grid-cols-12 gap-x-6 gap-y-12">
          <aside aria-label="Project details" className="col-span-12 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <ProjectMetadata project={project} />
          </aside>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            <section aria-labelledby="overview-title">
              <h2 id="overview-title" className="label mb-4">
                Overview
              </h2>
              <p className="font-display text-h3 font-normal">{project.description}</p>
            </section>
            {Body && (
              <RichTextContent className="mt-16">
                <Suspense fallback={<LoadingState label="Loading case study" />}>
                  <Body components={mdxComponents} />
                </Suspense>
              </RichTextContent>
            )}
          </div>
        </div>
      </PageContainer>

      <PageContainer className="pb-section">
        <ProjectPagination previous={previous} next={next} />
      </PageContainer>
    </article>
  );
}
