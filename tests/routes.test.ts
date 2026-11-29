import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { siteConfig } from '@/config/site';
import { buildProjectIndex } from '@/lib/content';
import { appRoutes, getRouteSources, getStaticPaths } from '@/routes';
import { asModules, makeProject } from './fixtures';

describe('route generation', () => {
  it('generates the core pages with zero projects', () => {
    expect(getStaticPaths([])).toEqual(['/', '/projects/', '/about/', '/experience/', '/contact/']);
  });

  it('adds one route per published project', () => {
    const list = buildProjectIndex(
      asModules([makeProject({ slug: 'alpha' }), makeProject({ slug: 'beta' }), makeProject({ slug: 'hidden', published: false })]),
      [],
      [],
    );
    const paths = getStaticPaths(list);
    expect(paths).toContain('/projects/alpha/');
    expect(paths).toContain('/projects/beta/');
    expect(paths).not.toContain('/projects/hidden/');
  });

  it('uses trailing slashes everywhere (matches the prerendered directories)', () => {
    for (const path of getStaticPaths([])) expect(path.endsWith('/')).toBe(true);
  });

  it('points every route at an existing page module', () => {
    for (const route of appRoutes) expect(existsSync(`src/pages/${route.page}.tsx`)).toBe(true);
    expect(getRouteSources('/no/such/page/')).toEqual(['src/pages/NotFound.tsx']);
    expect(getRouteSources('/about/')).toEqual(['src/pages/About.tsx']);
  });

  it('only links navigation to routes that exist', () => {
    const paths = getStaticPaths([]);
    for (const item of siteConfig.navigation) expect(paths).toContain(item.href);
  });
});
