import type { ProjectEntry } from '@/types/content';

/** Chooses the case study's lead media: demo → video → cover image (or as set by `heroMedia`). */
export function resolveHeroMedia(project: ProjectEntry): 'image' | 'video' | 'demo' | null {
  if (project.heroMedia) return project.heroMedia;
  if (project.demo?.enabled && project.demo.componentId) return 'demo';
  if (project.video) return 'video';
  if (project.coverImage) return 'image';
  return null;
}

/** Whether the project has a photo or clip to show. */
export function hasProjectMedia(project: ProjectEntry): boolean {
  return Boolean(project.video || project.coverImage || project.thumbnail);
}
