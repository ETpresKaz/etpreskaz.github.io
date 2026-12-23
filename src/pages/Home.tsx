import { useState } from 'react';
import { Link } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { ProjectMedia } from '@/components/projects/ProjectMedia';
import { ProjectRows } from '@/components/projects/ProjectRows';
import { Webring } from '@/components/content/Webring';
import { aboutContent } from '@/content/pages/about';
import { homeContent } from '@/content/pages/home';
import { projects } from '@/lib/content';
import { websiteJsonLd } from '@/lib/head';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { cn, withBase } from '@/lib/utils';
import type { ProjectEntry } from '@/types/content';

type Side = 'left' | 'right';

/*
 * The homepage is one continuous cobalt line. It drops from the introduction into the
 * portrait (right), then zigzags down through each project's photo, alternating
 * left and right.
 *
 * Every row below is a full-width 12-column grid, so columns line up from row to row.
 * A photo on the right spans columns 7–12 (3–12 on phones); one on the left spans 1–6
 * (1–10 on phones). The line leaves and enters photos at the start of column 4 on the
 * left and the end of column 9 on the right, both well inside the photo.
 */
const row = 'grid grid-cols-12 gap-x-4 lg:gap-x-6';
const photoCols: Record<Side, string> = {
  right: 'col-[3/13] lg:col-[7/13]',
  left: 'col-[1/11] lg:col-[1/7]',
};
const textCols: Record<Side, string> = {
  right: 'col-[3/13] lg:col-[1/6] lg:row-start-1',
  left: 'col-[1/11] lg:col-[8/13] lg:row-start-1',
};

export default function Home() {
  const sequence = homeContent.sequence
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is ProjectEntry => Boolean(p));
  const rest = projects.filter((p) => !sequence.includes(p));

  return (
    <>
      <Seo path={paths.home} jsonLd={websiteJsonLd()} />
      <Opening />

      {sequence.length > 0 && (
        <section aria-labelledby="projects-title">
          <PageContainer>
            <h2 id="projects-title" className="sr-only">
              Projects
            </h2>
            {sequence.map((project, i) => {
              // The portrait is on the right, so the first project is on the left.
              const side: Side = i % 2 === 0 ? 'left' : 'right';
              return (
                <article key={project.slug} aria-labelledby={`${project.slug}-title`}>
                  <Connector from={side === 'left' ? 'right' : 'left'} className="scroll-draw" />
                  <ProjectStop project={project} side={side} />
                </article>
              );
            })}
          </PageContainer>
        </section>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="more-work-title" className="mt-section">
          <PageContainer>
            <h2 id="more-work-title" className="sr-only">
              More projects
            </h2>
            <ProjectRows projects={rest} />
          </PageContainer>
        </section>
      )}

      <div className="mb-section" />
    </>
  );
}

/**
 * The opening: the name on two staggered lines, the introduction in the pocket beside
 * the surname, and the line that drops from the introduction into the portrait.
 *
 * Desktop: the line runs down the gutter left of the surname, then right into the
 * portrait's left edge. Phones: it runs down the introduction's left edge, then right
 * and down into the portrait's top.
 */
function Opening() {
  const { name, intro } = homeContent.hero;
  // Pulls an element up so its top meets the surname's cap height.
  const besideSurname = 'lg:mt-[calc(var(--name-size)*-0.7)]';

  return (
    <section className="hero" aria-labelledby="hero-title">
      <PageContainer>
        <div className={`${row} lg:grid-rows-[auto_auto]`}>
          <h1
            id="hero-title"
            className="col-span-12 font-display leading-[0.8] font-semibold whitespace-nowrap uppercase [font-size:var(--name-size)]"
          >
            <span className="block">{name[0]}</span>{' '}
            <span className="block pl-(--step)">{name[1]}</span>
          </h1>

          <div
            className={`col-span-12 mt-6 border-l-[3px] border-cobalt pb-8 pl-[calc(var(--step)-3px)] lg:col-[1/4] lg:row-start-2 lg:border-0 lg:p-0 lg:pr-4 ${besideSurname}`}
          >
            <p className="max-w-[34ch] text-body lg:text-small xl:text-body">
              {intro.map((line) => (
                <span key={line} className="block text-balance">
                  {line}
                </span>
              ))}
            </p>
            <Webring className="mt-4" />
          </div>

          {/*
           * Desktop line: from the surname's cap height down to 40% of the way into the
           * portrait, then right into its edge. The portrait is six columns wide
           * (W = (frame − 1.5rem) / 2) at 4:5, sits 3rem below the surname, so 40% of its
           * height is W / 2 = (frame − 1.5rem) / 4.
           */}
          <div
            aria-hidden="true"
            className={`hidden self-start border-b-[3px] border-l-[3px] border-cobalt lg:col-[4/7] lg:row-start-2 lg:-mr-6 lg:-ml-3 lg:block lg:h-[calc(var(--name-size)*0.7+3rem+(var(--frame)-1.5rem)/4)] ${besideSurname}`}
          />
          <Connector from="edge" className="col-span-12 lg:hidden" />

          <Portrait className={`${photoCols.right} lg:row-start-2 lg:mt-12`} />
        </div>
      </PageContainer>
    </section>
  );
}

/**
 * The photo of you. Hovering over it (or tapping it on a phone) fades the photo out to
 * show the About text underneath. Longer text scrolls inside the frame.
 */
function Portrait({ className }: { className?: string }) {
  const [revealed, setRevealed] = useState(false);
  const { photo, intro, biography } = aboutContent;
  const hidePhoto = cn(
    'group-hover:pointer-events-none group-hover:opacity-0 group-has-[a:focus-visible]:opacity-0',
    revealed && 'pointer-events-none opacity-0',
  );

  return (
    <div className={cn('group relative aspect-[4/5] overflow-hidden bg-cobalt text-paper', className)}>
      <div id="portrait-about" className="flex h-full flex-col justify-end-safe gap-3 overflow-y-auto p-5 text-small sm:gap-4 sm:p-8 sm:text-body lg:text-small xl:text-body">
        <p className="text-body sm:text-lead">{intro}</p>
        {biography.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="mt-2">
          <Link to={paths.about} className="link link-inverse font-medium">
            {homeContent.portrait.linkLabel}
          </Link>
        </p>
      </div>

      {photo && (
        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          aria-expanded={revealed}
          aria-controls="portrait-about"
          className={cn('absolute inset-0 cursor-default transition-opacity duration-300', hidePhoto)}
        >
          <img
            src={withBase(photo.src)}
            alt={photo.alt}
            fetchPriority="high"
            decoding="async"
            className="size-full object-cover object-[50%_25%]"
          />
          <span className="sr-only">{revealed ? 'Show photo' : 'Show about me'}</span>
        </button>
      )}
    </div>
  );
}

function ProjectStop({ project, side }: { project: ProjectEntry; side: Side }) {
  return (
    <div className={`${row} gap-y-5`}>
      <div className={cn(photoCols[side], 'scroll-reveal lg:row-start-1')}>
        <ProjectMedia project={project} aspectRatio="3 / 2" preferThumbnail pendingLabel={homeContent.project.mediaPending} revealSummary />
      </div>
      <div className={cn(textCols[side], 'scroll-reveal lg:self-end')}>
        <h3 id={`${project.slug}-title`} className="font-display text-h2 text-cobalt uppercase">
          {project.title}
        </h3>
        <p className="mt-3 max-w-[36ch] text-body">{project.description}</p>
        <Link to={paths.project(project.slug)} className="link mt-5 inline-block text-body font-medium">
          {homeContent.project.linkLabel}
          <span className="sr-only">: {project.title}</span>
        </Link>
      </div>
    </div>
  );
}

/**
 * One step of the line: down from the photo above, across, and down into the photo
 * below. `from` is where the line comes from: a photo on the left or right, or the
 * frame's left edge (the introduction's rule on phones).
 */
function Connector({ from, className }: { from: Side | 'edge'; className?: string }) {
  const fromRight = from === 'right';
  return (
    <div aria-hidden="true" className={cn(row, 'h-14 lg:h-24', className)}>
      <div className={cn('flex flex-col', from === 'edge' ? 'col-[1/10]' : 'col-[4/10]')}>
        <div className={cn('flex-1 border-b-[3px] border-cobalt', fromRight ? 'border-r-[3px]' : 'border-l-[3px]')} />
        <div className={cn('-mt-[3px] flex-1 border-cobalt', fromRight ? 'border-l-[3px]' : 'border-r-[3px]')} />
      </div>
    </div>
  );
}
