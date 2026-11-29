import { EXPERIENCE_TYPE_LABELS } from '@/components/content/ExperienceEntry';
import { ExperienceTimeline } from '@/components/content/ExperienceTimeline';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { MetaList } from '@/components/ui/MetaList';
import { siteConfig } from '@/config/site';
import { experience } from '@/lib/content';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';
import { getResumeUrl, padNumber } from '@/lib/utils';
import { EXPERIENCE_TYPES } from '@/types/content';

export default function Experience() {
  const resume = getResumeUrl();
  const counts = EXPERIENCE_TYPES.map((type) => ({
    label: EXPERIENCE_TYPE_LABELS[type],
    count: experience.filter((e) => e.type === type).length,
  })).filter((c) => c.count > 0);

  return (
    <>
      <Seo
        path={paths.experience}
        title="Experience"
        description={`Education and experience of ${siteConfig.name}, ${siteConfig.degree} student at ${siteConfig.university}.`}
      />
      <PageHeader
        eyebrow="Record"
        title="Experience."
        intro="Education, research, work and organizations — a chronological record."
        aside={
          <MetaList
            columns={2}
            items={[
              ...counts.map((c) => ({ label: c.label, value: <span className="font-mono">{padNumber(c.count)}</span> })),
              { label: 'Based in', value: siteConfig.locationShort },
            ]}
          />
        }
      />
      <PageContainer className="py-stack">
        <ExperienceTimeline entries={experience} />
        {resume && (
          <div className="mt-stack flex flex-col items-start gap-4 border-t border-line-strong pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="label">Full résumé — PDF</p>
            <Button href={resume} arrow="se" download>
              Download résumé
            </Button>
          </div>
        )}
      </PageContainer>
      <div className="pb-section" />
    </>
  );
}
