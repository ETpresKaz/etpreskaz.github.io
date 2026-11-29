import { afterEach, describe, expect, it } from 'vitest';
import { siteConfig } from '@/config/site';
import { applyHead, formatTitle, renderHeadToString, resolveHead, serializeJsonLd } from '@/lib/head';

const originalUrl = siteConfig.url;
afterEach(() => {
  siteConfig.url = originalUrl;
});

const find = (tags: ReturnType<typeof resolveHead>['tags'], key: string) =>
  tags.find((t) => t.attrs.name === key || t.attrs.property === key || t.attrs.rel === key);

describe('page metadata', () => {
  it('uses the specified homepage title and description', () => {
    expect(formatTitle()).toBe('Ethan Kazenske — Software Engineer & Builder');
    const head = resolveHead({ path: '/' });
    expect(find(head.tags, 'description')?.attrs.content).toBe(
      'Ethan Kazenske is a Computer Science student at Purdue University interested in software engineering, artificial intelligence, and robotics.',
    );
  });

  it('suffixes page titles with the site name', () => {
    expect(resolveHead({ path: '/about/', title: 'About' }).title).toBe('About — Ethan Kazenske');
  });

  it('emits canonical and og:url only when the site URL is known', () => {
    siteConfig.url = '';
    expect(find(resolveHead({ path: '/about/' }).tags, 'canonical')).toBeUndefined();
    siteConfig.url = 'https://example.com';
    const head = resolveHead({ path: '/about/' });
    expect(find(head.tags, 'canonical')?.attrs.href).toBe('https://example.com/about/');
    expect(find(head.tags, 'og:url')?.attrs.content).toBe('https://example.com/about/');
  });

  it('marks noindex pages and omits their canonical', () => {
    siteConfig.url = 'https://example.com';
    const head = resolveHead({ path: '/404/', noindex: true });
    expect(find(head.tags, 'robots')?.attrs.content).toMatch(/noindex/);
    expect(find(head.tags, 'canonical')).toBeUndefined();
  });

  it('escapes content so metadata cannot inject markup', () => {
    expect(serializeJsonLd({ name: '</script><script>alert(1)</script>' })).not.toContain('</script>');
    const html = renderHeadToString(resolveHead({ path: '/', title: '"><img src=x onerror=alert(1)>' }));
    expect(html).not.toContain('<img');
  });

  it('replaces managed tags in the browser without duplicating them', () => {
    applyHead(resolveHead({ path: '/a/', title: 'A' }));
    applyHead(resolveHead({ path: '/b/', title: 'B' }));
    expect(document.title).toBe('B — Ethan Kazenske');
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
  });
});
