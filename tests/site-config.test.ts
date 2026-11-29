import { afterEach, describe, expect, it } from 'vitest';
import { getContactChannels } from '@/components/content/ContactLinks';
import { siteConfig } from '@/config/site';
import { getResumeUrl, publicFileExists, withBase } from '@/lib/utils';

const original = structuredClone({ email: siteConfig.email, social: siteConfig.social, resume: siteConfig.resume });
afterEach(() => Object.assign(siteConfig, structuredClone(original)));

describe('site configuration', () => {
  it('has the required identity fields', () => {
    for (const key of ['name', 'title', 'description', 'university', 'location'] as const) {
      expect(siteConfig[key].trim()).not.toBe('');
    }
  });

  it('uses valid formats for anything that is configured', () => {
    if (siteConfig.email) expect(siteConfig.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    for (const url of Object.values(siteConfig.social)) if (url) expect(url).toMatch(/^https:\/\//);
    if (siteConfig.url) expect(siteConfig.url).toMatch(/^https?:\/\/[^/]+.*[^/]$/);
  });

  it('never renders contact channels that are not configured', () => {
    Object.assign(siteConfig, { email: '', social: { github: '', linkedin: '' } });
    expect(getContactChannels().filter((c) => c.id !== 'resume')).toEqual([]);

    Object.assign(siteConfig, { email: 'me@example.com', social: { github: 'https://github.com/example', linkedin: '' } });
    const ids = getContactChannels().map((c) => c.id);
    expect(ids).toContain('email');
    expect(ids).toContain('github');
    expect(ids).not.toContain('linkedin');
  });

  it('hides the resume link unless the file exists and it is enabled', () => {
    Object.assign(siteConfig, { resume: { enabled: true, file: 'definitely-missing.pdf' } });
    expect(getResumeUrl()).toBeUndefined();
    if (publicFileExists('favicon.svg')) {
      Object.assign(siteConfig, { resume: { enabled: true, file: 'favicon.svg' } });
      expect(getResumeUrl()).toBe('/favicon.svg');
      Object.assign(siteConfig, { resume: { enabled: false, file: 'favicon.svg' } });
      expect(getResumeUrl()).toBeUndefined();
    }
  });

  it('resolves public assets against the base path', () => {
    expect(withBase('/images/a.jpg')).toBe('/images/a.jpg');
    expect(withBase('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
  });
});
