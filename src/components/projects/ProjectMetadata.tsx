import { Badge } from '@/components/ui/Badge';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { MetaList, type MetaItem } from '@/components/ui/MetaList';
import { TagList } from '@/components/ui/Tag';
import type { ProjectEntry } from '@/types/content';

/** Technical specification block for a case study. Only filled fields are shown. */
export function ProjectMetadata({ project }: { project: ProjectEntry }) {
  const items: MetaItem[] = [
    { label: 'Discipline', value: project.category },
    { label: 'Year', value: <span className="font-mono">{project.year}</span> },
    { label: 'Status', value: <Badge status={project.status} className="text-ink" /> },
  ];
  if (project.role) items.push({ label: 'Role', value: project.role });
  if (project.period) items.push({ label: 'Period', value: project.period });
  if (project.githubUrl) items.push({ label: 'Repository', value: <ExternalLink href={project.githubUrl}>Source code</ExternalLink> });
  if (project.liveUrl) items.push({ label: 'Live', value: <ExternalLink href={project.liveUrl}>Visit deployment</ExternalLink> });

  return (
    <div className="flex flex-col gap-8">
      <MetaList items={items} columns={2} />
      {project.technologies.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-line pt-3">
          <p className="font-mono text-micro uppercase text-ink-muted">
            Technologies
          </p>
          <TagList items={project.technologies} label="Technologies" />
        </div>
      )}
    </div>
  );
}
