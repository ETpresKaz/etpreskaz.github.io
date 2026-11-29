import { ExperienceTimeline } from '@/components/content/ExperienceTimeline';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Button } from '@/components/ui/Button';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { TextLink } from '@/components/ui/TextLink';
import { siteConfig } from '@/config/site';
import { aboutContent } from '@/content/pages/about';
import { experience } from '@/lib/content';
import { personJsonLd } from '@/lib/head';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { getResumeUrl, padNumber } from '@/lib/utils';

export default function About() {
  const { headline, intro, biography, interests, currentFocus, personal, photo } = aboutContent;
  const education = experience.filter((e) => e.type === 'education');
  const resume = getResumeUrl();

  // Optional sections render only when they have content, numbered in order of appearance.
  const sections = [
    interests.length > 0 && 'interests',
    currentFocus.length > 0 && 'focus',
    education.length > 0 && 'education',
    personal.length > 0 && 'personal',
  ].filter(Boolean) as string[];
  const num = (key: string) => padNumber(sections.indexOf(key) + 1);

  return (
    <>
      <Seo
        path={paths.about}
        title="About"
        description={intro}
        type="profile"
        jsonLd={{ '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: personJsonLd() }}
      />
      <PageHeader eyebrow="About" title={headline} />

      <PageContainer className="pt-stack">
        <div className="grid grid-cols-12 gap-x-6 gap-y-12">
          <div className={photo ? 'col-span-12 flex flex-col gap-8 lg:col-span-7' : 'col-span-12 flex flex-col gap-8 lg:col-span-8 lg:col-start-3'}>
            <p className="font-display text-h3 font-normal">{intro}</p>
            {biography.map((paragraph) => (
              <p key={paragraph} className="max-w-reading text-body-lg text-ink-muted">
                {paragraph}
              </p>
            ))}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
              {resume && (
                <Button href={resume} arrow="se" download>
                  Download résumé
                </Button>
              )}
              <TextLink href={paths.contact} arrow="e" className="text-small font-medium uppercase tracking-[0.08em]">
                Get in touch
              </TextLink>
            </div>
          </div>

          {photo ? (
            <figure className="col-span-12 md:col-span-6 lg:col-span-4 lg:col-start-9">
              <ResponsiveImage src={photo.src} alt={photo.alt} aspectRatio="4 / 5" priority />
              <figcaption className="label mt-3">{siteConfig.name}</figcaption>
            </figure>
          ) : null}
        </div>
      </PageContainer>

      <div className="pb-section">
        {interests.length > 0 && (
          <Section labelledBy="interests-title" spacing="none" className="pt-section">
            <SectionHeader id="interests-title" number={num('interests')} title="Technical interests" />
            <ol
              className={`grid grid-cols-1 border-l border-line pt-px ${interests.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}
            >
              {interests.map((interest, i) => (
                <li key={interest} className="flex min-h-40 flex-col justify-between gap-8 -mt-px border-y border-r border-line p-6">
                  <span className="label">{padNumber(i + 1)}</span>
                  <span className="font-display text-h3">{interest}</span>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {currentFocus.length > 0 && (
          <Section labelledBy="focus-title" spacing="none" className="pt-section">
            <SectionHeader id="focus-title" number={num('focus')} title="Currently focused on" />
            <ol className="border-b border-line">
              {currentFocus.map((item, i) => (
                <li key={item.title} className="grid grid-cols-12 items-baseline gap-x-6 gap-y-2 border-t border-line py-6 md:py-8">
                  <span className="label col-span-12 md:col-span-2">{padNumber(i + 1)}</span>
                  <h3 className="col-span-12 text-h3 md:col-span-4">{item.title}</h3>
                  <p className="col-span-12 text-body-lg text-ink-muted md:col-span-6">{item.description}</p>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {education.length > 0 && (
          <Section labelledBy="education-title" spacing="none" className="pt-section">
            <SectionHeader
              id="education-title"
              number={num('education')}
              title="Education"
              action={
                <TextLink href={paths.experience} arrow="e">
                  Full experience
                </TextLink>
              }
            />
            <ExperienceTimeline entries={education} />
          </Section>
        )}

        {personal.length > 0 && (
          <Section labelledBy="personal-title" spacing="none" className="pt-section">
            <SectionHeader id="personal-title" number={num('personal')} title="Outside engineering" />
            <ProseColumn paragraphs={personal} />
          </Section>
        )}
      </div>
    </>
  );
}

function ProseColumn({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className="grid grid-cols-12 gap-x-6">
      <div className="col-span-12 flex flex-col gap-6 md:col-span-10 md:col-start-3 lg:col-span-7 lg:col-start-3">
        {paragraphs.map((p) => (
          <p key={p} className="text-body-lg text-ink-muted">
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}
