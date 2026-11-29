import { ContactCta } from '@/components/content/ContactCta';
import { ExperienceTimeline } from '@/components/content/ExperienceTimeline';
import { Divider } from '@/components/layout/Divider';
import { PageContainer } from '@/components/layout/PageContainer';
import { Section } from '@/components/layout/Section';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { SelectedWork } from '@/components/projects/SelectedWork';
import { AccentPeriod } from '@/components/ui/AccentPeriod';
import { Button } from '@/components/ui/Button';
import { HeroShader } from '@/components/ui/HeroShader';
import { Reveal } from '@/components/ui/Reveal';
import { TextLink } from '@/components/ui/TextLink';
import { siteConfig } from '@/config/site';
import { aboutContent } from '@/content/pages/about';
import { homeContent } from '@/content/pages/home';
import { experience, getFeaturedProjects, projects } from '@/lib/content';
import { websiteJsonLd } from '@/lib/head';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { cn, padNumber } from '@/lib/utils';

export default function Home() {
  const featured = getFeaturedProjects();
  const hasExperience = experience.length > 0;
  // Section numbers follow the order of the sections that actually render.
  const [work, about, exp] = ['01', '02', '03'];
  const contact = padNumber(hasExperience ? 4 : 3);

  return (
    <>
      <Seo path={paths.home} jsonLd={websiteJsonLd()} />
      <Hero />

      <Section id="work" labelledBy="work-title">
        <SelectedWork featured={featured} totalPublished={projects.length} number={work} />
      </Section>

      <Section labelledBy="about-title" spacing="none" className="pb-section">
        <Reveal>
          <AboutPreview number={about} />
        </Reveal>
      </Section>

      {hasExperience && (
        <Section labelledBy="experience-title" spacing="none" className="pb-section">
          <Reveal>
            <SectionHeader
              id="experience-title"
              number={exp}
              title={homeContent.experiencePreview.title}
              action={
                <TextLink href={paths.experience} arrow="e">
                  {homeContent.experiencePreview.linkLabel}
                </TextLink>
              }
            />
            <ExperienceTimeline entries={experience} compact limit={3} />
          </Reveal>
        </Section>
      )}

      <ContactCta number={contact} />
    </>
  );
}

function Hero() {
  const { hero } = homeContent;
  const last = hero.headline.length - 1;

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Phones and portrait tablets: a band above the headline. Desktop: the field wraps around it. */}
      <HeroShader className="absolute inset-x-0 top-0 -z-10 h-[30%] w-full [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] lg:h-[78%] lg:[mask-image:none]" />
      <PageContainer className="flex min-h-[calc(100svh-var(--spacing-nav))] flex-col pt-8 pb-8 md:pt-12">
        <div className="flex items-center justify-between gap-6 animate-fade">
          <p className="-mx-2 flex items-center gap-3 bg-background px-2 py-1 font-mono text-meta uppercase text-ink">
            <span aria-hidden="true" className="inline-block size-1.5 bg-accent" />
            {hero.eyebrow}
          </p>
          <p className="-mx-2 hidden bg-background px-2 py-1 font-mono text-meta uppercase text-ink sm:block">
            Engineering portfolio
          </p>
        </div>

        <h1
          id="hero-title"
          className="mt-auto pt-16 pb-10 font-display text-display font-medium uppercase md:pt-24 md:pb-14"
        >
          {hero.headline.map((line, i) => (
            <span
              key={line}
              className={cn('block animate-lift', i === 1 && 'md:pl-[16.666%]')}
              style={{ animationDelay: `${i * 70}ms` }}
            >
              {i === last ? <AccentPeriod text={line} /> : line}
            </span>
          ))}
        </h1>

        <div className="grid grid-cols-12 items-end gap-x-6 gap-y-8 animate-fade [animation-delay:200ms]">
          <div className="col-span-12 flex flex-col gap-1 text-body-lg md:col-span-7 lg:col-span-6">
            {hero.supporting.map((line, i) => (
              <p key={line} className={i === 0 ? 'text-ink' : 'text-ink-muted'}>
                {line}
              </p>
            ))}
          </div>
          <div className="col-span-12 md:col-span-5 md:justify-self-end lg:col-span-4 lg:col-start-9">
            <Button href={hero.cta.href} size="lg" arrow="se" className="w-full sm:w-auto sm:min-w-72">
              {hero.cta.label}
            </Button>
          </div>
        </div>

        <Divider strong draw className="mt-10 md:mt-14" />

        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 pt-5 animate-fade [animation-delay:300ms] md:grid-cols-4">
          {siteConfig.heroMeta.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <dt className="font-mono text-micro uppercase text-ink-muted">{item.label}</dt>
              <dd className="font-mono text-meta text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </PageContainer>
    </section>
  );
}

function AboutPreview({ number }: { number: string }) {
  const { intro, interests } = aboutContent;
  return (
    <>
      <SectionHeader id="about-title" number={number} title={homeContent.aboutPreview.title} />
      <div className="grid grid-cols-12 gap-x-6 gap-y-12">
        <div className="col-span-12 flex flex-col gap-8 md:col-span-10 md:col-start-3 lg:col-span-6 lg:col-start-3">
          <p className="font-display text-h3 font-normal text-ink">{intro}</p>
          <TextLink href={paths.about} arrow="e" className="w-fit text-small font-medium uppercase tracking-[0.08em]">
            {homeContent.aboutPreview.linkLabel}
          </TextLink>
        </div>
        {interests.length > 0 && (
          <div className="col-span-12 md:col-span-10 md:col-start-3 lg:col-span-3 lg:col-start-10">
            <p className="label mb-4">Interests</p>
            <ol className="border-b border-line">
              {interests.map((interest, i) => (
                <li key={interest} className="flex items-baseline justify-between border-t border-line py-3 text-body">
                  <span>{interest}</span>
                  <span className="font-mono text-micro text-ink-muted">{padNumber(i + 1)}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </>
  );
}
