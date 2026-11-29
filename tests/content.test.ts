import { describe, expect, it } from 'vitest';
import {
  buildExperience,
  buildProjectIndex,
  getAdjacentProjects,
  getFeaturedProjects,
  getProjectBySlug,
} from '@/lib/content';
import { formatDateRange } from '@/lib/format';
import { ContentValidationError } from '@/lib/validation';
import { asModules, makeProject } from './fixtures';

describe('buildProjectIndex', () => {
  it('handles zero projects', () => {
    const list = buildProjectIndex({}, [], []);
    expect(list).toEqual([]);
    expect(getFeaturedProjects(list)).toEqual([]);
    expect(getAdjacentProjects('anything', list)).toEqual({});
    expect(getProjectBySlug('anything', list)).toBeUndefined();
  });

  it('orders by explicit order, then newest year, then title, and numbers entries', () => {
    const list = buildProjectIndex(
      asModules([
        makeProject({ slug: 'b-old', title: 'B', year: 2025 }),
        makeProject({ slug: 'a-new', title: 'A', year: 2027 }),
        makeProject({ slug: 'pinned', title: 'Z', year: 2020, order: 1 }),
        makeProject({ slug: 'c-new', title: 'C', year: 2027 }),
      ]),
      [],
      [],
    );
    expect(list.map((p) => p.slug)).toEqual(['pinned', 'a-new', 'c-new', 'b-old']);
    expect(list.map((p) => p.number)).toEqual(['01', '02', '03', '04']);
  });

  it('excludes unpublished projects everywhere', () => {
    const list = buildProjectIndex(
      asModules([makeProject({ slug: 'live' }), makeProject({ slug: 'draft', published: false, featured: true })]),
      [],
      [],
    );
    expect(list.map((p) => p.slug)).toEqual(['live']);
    expect(getFeaturedProjects(list)).toEqual([]);
  });

  it('selects featured projects by featuredOrder', () => {
    const list = buildProjectIndex(
      asModules([
        makeProject({ slug: 'one', featured: true, featuredOrder: 2 }),
        makeProject({ slug: 'two', featured: true, featuredOrder: 1 }),
        makeProject({ slug: 'three' }),
      ]),
      [],
      [],
    );
    expect(getFeaturedProjects(list).map((p) => p.slug)).toEqual(['two', 'one']);
  });

  it('links case studies and rejects orphaned ones', () => {
    const modules = asModules([makeProject({ slug: 'with-study' }), makeProject({ slug: 'without' })]);
    const list = buildProjectIndex(modules, ['/src/content/projects/with-study/case-study.mdx'], []);
    expect(getProjectBySlug('with-study', list)?.hasCaseStudy).toBe(true);
    expect(getProjectBySlug('without', list)?.hasCaseStudy).toBe(false);
    expect(() => buildProjectIndex(modules, ['/src/content/projects/ghost/case-study.mdx'], [])).toThrow(/no matching project/);
  });

  it('computes neighbours without wrapping', () => {
    const list = buildProjectIndex(
      asModules([makeProject({ slug: 'p1', order: 1 }), makeProject({ slug: 'p2', order: 2 }), makeProject({ slug: 'p3', order: 3 })]),
      [],
      [],
    );
    expect(getAdjacentProjects('p1', list)).toMatchObject({ previous: undefined, next: { slug: 'p2' } });
    expect(getAdjacentProjects('p3', list)).toMatchObject({ previous: { slug: 'p2' }, next: undefined });
    const single = buildProjectIndex(asModules([makeProject()]), [], []);
    expect(getAdjacentProjects('test-project', single)).toEqual({ previous: undefined, next: undefined });
  });

  it('throws one aggregated, readable error for invalid content', () => {
    try {
      buildProjectIndex(asModules([makeProject({ title: '' }), makeProject({ slug: 'x', year: 1 })]), [], []);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ContentValidationError);
      expect((error as ContentValidationError).issues.length).toBeGreaterThanOrEqual(2);
      expect((error as Error).message).toMatch(/src\/content\/projects\/test-project\/project.ts: "title"/);
    }
  });
});

describe('experience', () => {
  it('sorts ongoing entries first, then by most recent start', () => {
    const sorted = buildExperience([
      { id: 'old', type: 'employment', organization: 'A', role: 'R', start: '2020', end: '2021' },
      { id: 'recent', type: 'internship', organization: 'B', role: 'R', start: '2027-06', end: '2027-08' },
      { id: 'now', type: 'education', organization: 'C', role: 'R', start: '2026', end: null },
    ]);
    expect(sorted.map((e) => e.id)).toEqual(['now', 'recent', 'old']);
  });

  it('formats date ranges', () => {
    expect(formatDateRange({ start: '2026', end: null, type: 'education' })).toBe('2026–Present');
    expect(formatDateRange({ start: '2026-08', end: '2027-05', type: 'internship' })).toBe('Aug 2026 – May 2027');
    expect(formatDateRange({ start: '2027-04', type: 'award' })).toBe('Apr 2027');
  });
});
