import { siteConfig } from '@/config/site';

/** Joins class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** Zero-pads an index for display: 1 → "01". */
export function padNumber(n: number, width = 2): string {
  return String(n).padStart(width, '0');
}

/** True for absolute http(s), mailto: and tel: URLs. */
export function isExternalUrl(href: string): boolean {
  return /^(https?:)?\/\//i.test(href) || /^(mailto|tel):/i.test(href);
}

/** The configured base path, always with leading and trailing slash ("/" or "/repo/"). */
export const BASE_PATH: string = import.meta.env.BASE_URL;

/**
 * Resolves a path inside /public (or an already-resolved imported asset URL)
 * against the base path, so assets work at the domain root and in a repo subdirectory.
 */
export function withBase(path: string): string {
  if (isExternalUrl(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
  if (BASE_PATH !== '/' && path.startsWith(BASE_PATH)) return path; // already resolved by Vite import
  return BASE_PATH + path.replace(/^\/+/, '');
}

/** Absolute URL for canonical/OG tags, or undefined when the site URL isn't configured. */
export function absoluteUrl(path: string, siteUrl = siteConfig.url): string | undefined {
  if (!siteUrl) return undefined;
  if (isExternalUrl(path)) return path;
  const origin = siteUrl.replace(/\/+$/, '');
  // siteUrl already contains the base path; strip it from asset paths that include it.
  const relative = BASE_PATH !== '/' && path.startsWith(BASE_PATH) ? path.slice(BASE_PATH.length - 1) : path;
  return origin + (relative.startsWith('/') ? relative : `/${relative}`);
}

/** Whether a top-level file exists in /public at build time. */
export function publicFileExists(name: string): boolean {
  return __PUBLIC_FILES__.includes(name.replace(/^\/+/, ''));
}

/** Resume URL if enabled and the file is present, otherwise undefined. */
export function getResumeUrl(config = siteConfig): string | undefined {
  const { enabled, file } = config.resume;
  return enabled && file && publicFileExists(file) ? withBase(file) : undefined;
}
