/**
 * Content loader.
 *
 * Projects are discovered from src/content/projects/<slug>/project.ts at build time.
 * Case studies (case-study.mdx) are code-split and only loaded on their own page.
 * Everything is validated on load; invalid content throws a ContentValidationError
 * that fails the build and shows in the dev overlay.
 */
import type { MDXModule } from 'mdx/types';
import type { ComponentType } from 'react';
import experienceEntries from '@/content/experience/entries';
import { demoIds } from '@/demos/registry';
import { preloadable, type PreloadableComponent } from '@/lib/lazy';
import { padNumber } from '@/lib/utils';
import {
  ContentValidationError,
  validateExperience,
  validateProject,
  validateProjectCollection,
} from '@/lib/validation';
import type { CaseStudyLoader, ExperienceEntry, Project, ProjectEntry } from '@/types/content';

type ProjectModule = { default: unknown };

const projectModules = import.meta.glob<ProjectModule>('/src/content/projects/*/project.ts', { eager: true });
const caseStudyModules = import.meta.glob<MDXModule>('/src/content/projects/*/case-study.mdx');

/** "/src/content/projects/my-slug/project.ts" → "my-slug" */
export function folderOf(path: string): string {
  return path.split('/').at(-2) ?? '';
}

/** Index ordering: explicit `order` first (ascending), then newest year, then title. */
export function compareProjects(a: Project, b: Project): number {
  const ao = a.order ?? Number.POSITIVE_INFINITY;
  const bo = b.order ?? Number.POSITIVE_INFINITY;
  if (ao !== bo) return ao - bo;
  if (a.year !== b.year) return b.year - a.year;
  return a.title.localeCompare(b.title);
}

/**
 * Validates raw project modules and returns published projects in display order.
 * Exported for tests; the site uses the precomputed `projects` below.
 */
export function buildProjectIndex(
  modules: Record<string, ProjectModule>,
  caseStudyPaths: readonly string[] = [],
  registeredDemoIds: readonly string[] = demoIds,
): ProjectEntry[] {
  const issues: string[] = [];
  const valid: Project[] = [];

  for (const [path, mod] of Object.entries(modules).sort(([a], [b]) => a.localeCompare(b))) {
    const projectIssues = validateProject(mod.default, path.replace(/^\//, ''), {
      folder: folderOf(path),
      demoIds: registeredDemoIds,
    });
    if (projectIssues.length) issues.push(...projectIssues);
    else valid.push(mod.default as Project);
  }
  issues.push(...validateProjectCollection(valid));

  const projectFolders = new Set(Object.keys(modules).map(folderOf));
  for (const path of caseStudyPaths) {
    if (!projectFolders.has(folderOf(path))) {
      issues.push(`${path.replace(/^\//, '')}: case study has no matching project.ts in its folder`);
    }
  }

  if (issues.length) throw new ContentValidationError(issues);

  const caseStudySlugs = new Set(caseStudyPaths.map(folderOf));
  return valid
    .filter((p) => p.published !== false)
    .sort(compareProjects)
    .map((p, i) => ({
      ...p,
      published: true as const,
      index: i + 1,
      number: padNumber(i + 1),
      hasCaseStudy: caseStudySlugs.has(p.slug),
    }));
}

/** All published projects, in index order. May be empty. */
export const projects: ProjectEntry[] = buildProjectIndex(projectModules, Object.keys(caseStudyModules));

export function getFeaturedProjects(list: readonly ProjectEntry[] = projects): ProjectEntry[] {
  return list
    .filter((p) => p.featured)
    .sort((a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity) || a.index - b.index);
}

export function getProjectBySlug(slug: string, list: readonly ProjectEntry[] = projects): ProjectEntry | undefined {
  return list.find((p) => p.slug === slug);
}

/** Neighbours in index order. Either side is undefined at the ends (no wrap-around). */
export function getAdjacentProjects(
  slug: string,
  list: readonly ProjectEntry[] = projects,
): { previous?: ProjectEntry; next?: ProjectEntry } {
  const i = list.findIndex((p) => p.slug === slug);
  if (i === -1) return {};
  return { previous: list[i - 1], next: list[i + 1] };
}

export function getCaseStudyLoader(slug: string): CaseStudyLoader | undefined {
  return caseStudyModules[`/src/content/projects/${slug}/case-study.mdx`];
}

export type CaseStudyProps = { components?: import('mdx/types').MDXComponents };
const caseStudyComponents = new Map<string, PreloadableComponent<CaseStudyProps>>();

/** Code-split case-study component for a project, or undefined if it has no case-study.mdx. */
export function getCaseStudy(slug: string): PreloadableComponent<CaseStudyProps> | undefined {
  const loader = getCaseStudyLoader(slug);
  if (!loader) return undefined;
  let entry = caseStudyComponents.get(slug);
  if (!entry) {
    entry = preloadable(loader as () => Promise<{ default: ComponentType<CaseStudyProps> }>);
    caseStudyComponents.set(slug, entry);
  }
  return entry;
}

/* ───────────────────────────── Experience ───────────────────────────── */

export function buildExperience(entries: readonly unknown[]): ExperienceEntry[] {
  const issues = validateExperience(entries);
  if (issues.length) throw new ContentValidationError(issues);
  // Ongoing entries first, then by most recent start.
  return [...(entries as ExperienceEntry[])].sort((a, b) => {
    const aOngoing = !a.end && a.type !== 'award' ? 1 : 0;
    const bOngoing = !b.end && b.type !== 'award' ? 1 : 0;
    if (aOngoing !== bOngoing) return bOngoing - aOngoing;
    return b.start.localeCompare(a.start);
  });
}

export const experience: ExperienceEntry[] = buildExperience(experienceEntries);
