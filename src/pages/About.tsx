import { Link } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageTitle } from '@/components/layout/PageTitle';
import { IndexRows } from '@/components/projects/ProjectRows';
import { aboutContent } from '@/content/pages/about';
import { experience, projects } from '@/lib/content';
import { personJsonLd } from '@/lib/head';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { getResumeUrl, withBase } from '@/lib/utils';

export default function About() {
  const { headline, intro, biography, interests, currentFocus, personal, photo } = aboutContent;
  const education = experience.filter((e) => e.type === 'education');
  const resume = getResumeUrl();
  // Link focus items to their project pages when one exists.
  const focusRows = currentFocus.map((item) => {
    const project = projects.find((p) => p.title.toLowerCase() === item.title.toLowerCase());
    return { title: item.title, description: item.description, href: project ? paths.project(project.slug) : undefined };
  });

  return (
    <>
      <Seo
        path={paths.about}
        title="About"
        description={intro}
        type="profile"
        jsonLd={{ '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: personJsonLd() }}
      />
      <PageContainer className="pb-section">
        <PageTitle>{headline.join(' ')}</PageTitle>

        <div className="mt-10 grid gap-x-6 gap-y-12 md:mt-14 md:grid-cols-12">
          <div className="flex flex-col gap-5 md:col-span-7">
            <p className="max-w-[40ch] text-lead">{intro}</p>
            {biography.map((paragraph) => (
              <p key={paragraph} className="max-w-[65ch] text-body">
                {paragraph}
              </p>
            ))}
            {personal.map((paragraph) => (
              <p key={paragraph} className="max-w-[65ch] text-body">
                {paragraph}
              </p>
            ))}
          </div>

          <aside className="flex flex-col gap-8 text-small md:col-span-4 md:col-start-9" aria-label="Details">
            {photo && <img src={withBase(photo.src)} alt={photo.alt} className="h-auto w-full bg-plate" />}
            {education.length > 0 && (
              <dl className="flex flex-col gap-1">
                <dt className="text-muted">Education</dt>
                {education.map((e) => (
                  <dd key={e.id}>
                    {e.role}, {e.organization}
                  </dd>
                ))}
              </dl>
            )}
            {interests.length > 0 && (
              <dl className="flex flex-col gap-1">
                <dt className="text-muted">Interests</dt>
                <dd>{interests.join(', ')}</dd>
              </dl>
            )}
            <ul className="flex flex-col gap-1">
              <li>
                <Link to={paths.experience} className="link">
                  Experience
                </Link>
              </li>
              {resume && (
                <li>
                  <a href={resume} download className="link">
                    Résumé (PDF)
                  </a>
                </li>
              )}
            </ul>
          </aside>
        </div>

        {focusRows.length > 0 && (
          <section aria-labelledby="focus-title" className="mt-section">
            <h2 id="focus-title" className="scroll-reveal mb-6 font-display text-h3 uppercase">
              What I’m working on
            </h2>
            <IndexRows rows={focusRows} />
          </section>
        )}
      </PageContainer>
    </>
  );
}
