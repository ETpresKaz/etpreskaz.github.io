/**
 * Route table. Pages are code-split: each `load` becomes its own chunk.
 * Adding a page = add an entry here (+ optionally a nav item in src/config/site.ts).
 * Project routes are generated from content — never add them by hand.
 */
import type { ComponentType } from 'react';
import { matchPath } from 'react-router';
import { getCaseStudy, projects } from '@/lib/content';
import { preloadable } from '@/lib/lazy';
import { paths } from '@/lib/paths';
import type { ProjectEntry } from '@/types/content';

export interface AppRoute {
  /** React Router pattern. */
  pattern: string;
  /** Page module in src/pages (used by the prerenderer to preload the page's chunk). */
  page: string;
  load: () => Promise<{ default: ComponentType }>;
  /** Concrete URLs to prerender for this route. */
  staticPaths: (projectList: readonly ProjectEntry[]) => string[];
}

export const appRoutes: AppRoute[] = [
  { pattern: '/', page: 'Home', load: () => import('@/pages/Home'), staticPaths: () => [paths.home] },
  { pattern: '/projects', page: 'Projects', load: () => import('@/pages/Projects'), staticPaths: () => [paths.projects] },
  {
    pattern: '/projects/:slug',
    page: 'ProjectPage',
    load: () => import('@/pages/ProjectPage'),
    staticPaths: (list) => list.map((p) => paths.project(p.slug)),
  },
  { pattern: '/about', page: 'About', load: () => import('@/pages/About'), staticPaths: () => [paths.about] },
  { pattern: '/experience', page: 'Experience', load: () => import('@/pages/Experience'), staticPaths: () => [paths.experience] },
  { pattern: '/contact', page: 'Contact', load: () => import('@/pages/Contact'), staticPaths: () => [paths.contact] },
];

export const loadNotFound = () => import('@/pages/NotFound');

/** Source files whose chunks a URL needs — page module plus, for projects, its case study. */
export function getRouteSources(url: string, projectList: readonly ProjectEntry[] = projects): string[] {
  const route = appRoutes.find((r) => matchPath(r.pattern, url));
  if (!route) return ['src/pages/NotFound.tsx'];
  const sources = [`src/pages/${route.page}.tsx`];
  const slug = matchPath('/projects/:slug', url)?.params.slug;
  const project = slug ? projectList.find((p) => p.slug === slug) : undefined;
  if (project?.hasCaseStudy) sources.push(`src/content/projects/${project.slug}/case-study.mdx`);
  return sources;
}

/** Every URL that should exist as a static HTML file (and appear in the sitemap). */
export function getStaticPaths(projectList: readonly ProjectEntry[] = projects): string[] {
  return appRoutes.flatMap((route) => route.staticPaths(projectList));
}

export const routeComponents = appRoutes.map((route) => ({ pattern: route.pattern, ...preloadable(route.load) }));
export const notFoundPage = preloadable(loadNotFound);

/** Downloads everything the page at `pathname` needs to render without suspending. */
export async function preloadRoute(pathname: string): Promise<void> {
  const index = appRoutes.findIndex((r) => matchPath(r.pattern, pathname));
  const tasks: Promise<unknown>[] = [index === -1 ? notFoundPage.preload() : routeComponents[index]!.preload()];
  const slug = matchPath('/projects/:slug', pathname)?.params.slug;
  if (slug) {
    const caseStudy = getCaseStudy(slug);
    if (caseStudy) tasks.push(caseStudy.preload());
  }
  await Promise.all(tasks);
}
