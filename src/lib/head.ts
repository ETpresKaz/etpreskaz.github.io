/**
 * Page metadata model shared by the prerenderer (serialised into static HTML)
 * and the browser (applied to document.head on client-side navigation).
 */
import { siteConfig } from '@/config/site';
import { absoluteUrl, publicFileExists, withBase } from '@/lib/utils';

export interface PageMeta {
  /** Page title without the site name. Omit for the homepage. */
  title?: string;
  description?: string;
  /** Internal path, e.g. "/about/". */
  path: string;
  /** Social preview image: path inside /public or imported asset URL. */
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article' | 'profile';
  /** Structured data (schema.org JSON-LD). */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noindex?: boolean;
}

export interface HeadTag {
  tag: 'meta' | 'link' | 'script';
  attrs: Record<string, string>;
  content?: string;
}

export interface ResolvedHead {
  title: string;
  tags: HeadTag[];
}

export function formatTitle(title?: string): string {
  return title ? `${title} — ${siteConfig.name}` : `${siteConfig.name} — ${siteConfig.title}`;
}

function defaultImage(): string | undefined {
  const file = siteConfig.seo.defaultImage;
  return file && publicFileExists(file) ? withBase(file) : undefined;
}

export function resolveHead(meta: PageMeta): ResolvedHead {
  const title = formatTitle(meta.title);
  const description = meta.description ?? siteConfig.description;
  const canonical = absoluteUrl(meta.path);
  const imagePath = meta.image ?? defaultImage();
  const image = imagePath ? absoluteUrl(imagePath) : undefined;

  const tags: HeadTag[] = [
    { tag: 'meta', attrs: { name: 'description', content: description } },
    { tag: 'meta', attrs: { property: 'og:title', content: title } },
    { tag: 'meta', attrs: { property: 'og:description', content: description } },
    { tag: 'meta', attrs: { property: 'og:type', content: meta.type ?? 'website' } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: siteConfig.name } },
    { tag: 'meta', attrs: { property: 'og:locale', content: siteConfig.seo.locale } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: description } },
  ];
  if (canonical && !meta.noindex) {
    tags.push({ tag: 'link', attrs: { rel: 'canonical', href: canonical } });
    tags.push({ tag: 'meta', attrs: { property: 'og:url', content: canonical } });
  }
  if (image) {
    tags.push({ tag: 'meta', attrs: { property: 'og:image', content: image } });
    tags.push({ tag: 'meta', attrs: { name: 'twitter:image', content: image } });
    if (meta.imageAlt) tags.push({ tag: 'meta', attrs: { property: 'og:image:alt', content: meta.imageAlt } });
  }
  if (siteConfig.seo.twitterHandle) {
    tags.push({ tag: 'meta', attrs: { name: 'twitter:site', content: siteConfig.seo.twitterHandle } });
  }
  if (meta.noindex) {
    tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, follow' } });
  }
  if (meta.jsonLd) {
    tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, content: serializeJsonLd(meta.jsonLd) });
  }
  return { title, tags };
}

/** JSON for a <script> element, with "<" escaped so content can never close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Serialises resolved metadata to HTML for the prerenderer. */
export function renderHeadToString(head: ResolvedHead): string {
  const lines = [`<title>${escapeHtml(head.title)}</title>`];
  for (const { tag, attrs, content } of head.tags) {
    const attrString = Object.entries(attrs)
      .map(([k, v]) => `${k}="${escapeHtml(v)}"`)
      .join(' ');
    lines.push(tag === 'script' ? `<script ${attrString} data-head>${content ?? ''}</script>` : `<${tag} ${attrString} data-head>`);
  }
  return lines.join('\n    ');
}

/** Replaces managed head elements in the browser. */
export function applyHead(head: ResolvedHead, doc: Document = document): void {
  doc.title = head.title;
  doc.head.querySelectorAll('[data-head]').forEach((el) => el.remove());
  for (const { tag, attrs, content } of head.tags) {
    const el = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.setAttribute('data-head', '');
    if (content) el.textContent = content;
    doc.head.appendChild(el);
  }
}

/* ───────────────────────── Structured data helpers ───────────────────────── */

export function personJsonLd(): Record<string, unknown> {
  const sameAs = [siteConfig.social.github, siteConfig.social.linkedin].filter(Boolean);
  return {
    '@type': 'Person',
    name: siteConfig.name,
    ...(siteConfig.url ? { url: `${siteConfig.url}/` } : {}),
    jobTitle: siteConfig.title,
    affiliation: { '@type': 'CollegeOrUniversity', name: siteConfig.university },
    knowsAbout: ['Software Engineering', 'Artificial Intelligence', 'Robotics'],
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    description: siteConfig.description,
    ...(siteConfig.url ? { url: `${siteConfig.url}/` } : {}),
    author: personJsonLd(),
  };
}
