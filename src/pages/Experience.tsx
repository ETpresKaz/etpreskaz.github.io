import { ExperienceEntry } from '@/components/content/ExperienceEntry';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageTitle } from '@/components/layout/PageTitle';
import { siteConfig } from '@/config/site';
import { experience } from '@/lib/content';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { getResumeUrl } from '@/lib/utils';

export default function Experience() {
  const resume = getResumeUrl();

  return (
    <>
      <Seo
        path={paths.experience}
        title="Experience"
        description={`Education and experience of ${siteConfig.name}, ${siteConfig.degree} student at ${siteConfig.university}.`}
      />
      <PageContainer className="pb-section">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <PageTitle>Experience</PageTitle>
          {resume && (
            <a href={resume} download className="link text-body font-medium">
              Download résumé (PDF)
            </a>
          )}
        </div>
        <ol className="mt-10 border-t-[3px] border-cobalt md:mt-14">
          {experience.map((entry) => (
            <ExperienceEntry key={entry.id} entry={entry} />
          ))}
        </ol>
      </PageContainer>
    </>
  );
}
