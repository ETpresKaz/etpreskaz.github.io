import type { Project } from '@/types/content';

/** Builds a valid project for tests. Not real content. */
export function makeProject(overrides: Partial<Project> = {}): Project {
  const slug = overrides.slug ?? 'test-project';
  return {
    id: slug,
    slug,
    title: 'Test Project',
    subtitle: 'Fixture subtitle',
    description: 'Fixture description.',
    category: 'Testing',
    technologies: ['TypeScript'],
    year: 2026,
    status: 'completed',
    featured: false,
    ...overrides,
  };
}

/** Wraps projects as the module map produced by import.meta.glob. */
export function asModules(projects: Project[]): Record<string, { default: unknown }> {
  return Object.fromEntries(projects.map((p) => [`/src/content/projects/${p.slug}/project.ts`, { default: p }]));
}
