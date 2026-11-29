/**
 * Validates the real content in src/content. Run alone with `npm run validate`.
 * Importing the loader runs every check; any problem throws with a readable list.
 */
import { describe, expect, it } from 'vitest';
import experienceEntries from '@/content/experience/entries';
import { demoRegistry } from '@/demos/registry';
import { experience, projects } from '@/lib/content';
import { validateExperience } from '@/lib/validation';

describe('site content', () => {
  it('loads and validates all projects (zero is valid)', () => {
    expect(Array.isArray(projects)).toBe(true);
    for (const p of projects) expect(p.published).toBe(true);
  });

  it('has valid experience entries', () => {
    expect(validateExperience(experienceEntries)).toEqual([]);
    expect(experience.length).toBe(experienceEntries.length);
  });

  it('has well-formed demo registrations', () => {
    for (const [id, def] of Object.entries(demoRegistry)) {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(def.title.trim()).not.toBe('');
      expect(typeof def.load).toBe('function');
    }
  });
});
