import { describe, expect, it } from 'vitest';
import { validateExperience, validateProject, validateProjectCollection } from '@/lib/validation';
import { makeProject } from './fixtures';

const at = 'src/content/projects/test-project/project.ts';

describe('validateProject', () => {
  it('accepts a minimal valid project', () => {
    expect(validateProject(makeProject(), at, { folder: 'test-project', demoIds: [] })).toEqual([]);
  });

  it('reports every missing required field', () => {
    const issues = validateProject({}, at);
    for (const field of ['id', 'slug', 'title', 'subtitle', 'description', 'category', 'technologies', 'year', 'status', 'featured']) {
      expect(issues.some((i) => i.includes(`"${field}"`))).toBe(true);
    }
  });

  it('rejects a non-object default export', () => {
    expect(validateProject(undefined, at)[0]).toMatch(/must default-export a project object/);
  });

  it('requires kebab-case slugs that match the folder', () => {
    expect(validateProject(makeProject({ slug: 'Bad Slug' }), at, { folder: 'Bad Slug' }).join()).toMatch(/kebab-case/);
    expect(validateProject(makeProject({ slug: 'other' }), at, { folder: 'test-project' }).join()).toMatch(/must match its folder/);
  });

  it('lets drafts keep TODO placeholders but blocks publishing them', () => {
    const draft = makeProject({ description: 'TODO: write this', published: false });
    expect(validateProject(draft, at, { folder: 'test-project', demoIds: [] })).toEqual([]);
    const live = makeProject({ description: 'TODO: write this', published: true });
    expect(validateProject(live, at, { folder: 'test-project', demoIds: [] }).join()).toMatch(/"description" still contains a TODO/);
  });

  it('catches typos via unknown fields', () => {
    const issues = validateProject({ ...makeProject(), feature: true }, at);
    expect(issues.join()).toMatch(/unknown field "feature"/);
  });

  it('validates enum, year and URL fields', () => {
    const issues = validateProject(
      makeProject({ status: 'done' as never, year: 26, githubUrl: 'github.com/x', liveUrl: 'javascript:alert(1)' }),
      at,
    ).join('\n');
    expect(issues).toMatch(/"status" must be one of/);
    expect(issues).toMatch(/"year"/);
    expect(issues).toMatch(/"githubUrl" must be an absolute http/);
    expect(issues).toMatch(/"liveUrl" must be an absolute http/);
  });

  it('requires alt text when images are provided', () => {
    expect(validateProject(makeProject({ coverImage: '/x.jpg' }), at).join()).toMatch(/coverImageAlt/);
    expect(validateProject(makeProject({ coverImage: '/x.jpg', coverImageAlt: 'Rover' }), at)).toEqual([]);
  });

  it('requires enabled demos to be registered', () => {
    const p = makeProject({ demo: { enabled: true, componentId: 'missing' } });
    expect(validateProject(p, at, { demoIds: [] }).join()).toMatch(/not registered/);
    expect(validateProject(p, at, { demoIds: ['missing'] })).toEqual([]);
    expect(validateProject(makeProject({ demo: { enabled: true } }), at).join()).toMatch(/componentId/);
    expect(validateProject(makeProject({ demo: { enabled: false } }), at, { demoIds: [] })).toEqual([]);
  });

  it('checks heroMedia points at existing media', () => {
    expect(validateProject(makeProject({ heroMedia: 'video' }), at).join()).toMatch(/no "video"/);
  });
});

describe('validateProjectCollection', () => {
  it('flags duplicate ids and slugs', () => {
    const issues = validateProjectCollection([makeProject(), makeProject()]);
    expect(issues).toHaveLength(2);
  });
});

describe('validateExperience', () => {
  const entry = { id: 'a', type: 'education', organization: 'Org', role: 'Role', start: '2026' };

  it('accepts valid entries', () => {
    expect(validateExperience([entry, { ...entry, id: 'b', start: '2024-09', end: '2025-05' }])).toEqual([]);
  });

  it('rejects bad dates, types, ranges and duplicate ids', () => {
    const issues = validateExperience([
      { ...entry, start: 'Fall 2026' },
      { ...entry, id: 'c', type: 'job' },
      { ...entry, id: 'd', start: '2026', end: '2025' },
      entry,
      entry,
    ]).join('\n');
    expect(issues).toMatch(/"start" must be "YYYY"/);
    expect(issues).toMatch(/"type" must be one of/);
    expect(issues).toMatch(/before "start"/);
    expect(issues).toMatch(/id "a" is used more than once/);
  });
});
