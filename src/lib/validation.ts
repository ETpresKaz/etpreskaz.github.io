/**
 * Lightweight, dependency-free content validation.
 *
 * Every content file is validated when the site loads. Problems are collected and
 * thrown together as a single ContentValidationError, which fails `npm run build`
 * and shows in the Vite error overlay during development — malformed content
 * never ships silently.
 */
import {
  EXPERIENCE_TYPES,
  PROJECT_STATUSES,
  type ExperienceEntry,
  type Project,
} from '@/types/content';

export class ContentValidationError extends Error {
  readonly issues: string[];
  constructor(issues: string[]) {
    super(
      `Content validation failed with ${issues.length} issue${issues.length === 1 ? '' : 's'}:\n` +
        issues.map((issue) => `  • ${issue}`).join('\n'),
    );
    this.name = 'ContentValidationError';
    this.issues = issues;
  }
}

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PARTIAL_DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;

type Issues = string[];
type Rec = Record<string, unknown>;

const isRecord = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function checkUnknownKeys(obj: Rec, allowed: readonly string[], where: string, issues: Issues) {
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) {
      issues.push(`${where}: unknown field "${key}" (allowed: ${allowed.join(', ')})`);
    }
  }
}

function requireString(obj: Rec, key: string, where: string, issues: Issues) {
  const v = obj[key];
  if (typeof v !== 'string' || v.trim() === '') {
    issues.push(`${where}: "${key}" is required and must be a non-empty string`);
  }
}

function optionalString(obj: Rec, key: string, where: string, issues: Issues) {
  const v = obj[key];
  if (v !== undefined && (typeof v !== 'string' || v.trim() === '')) {
    issues.push(`${where}: "${key}" must be a non-empty string when provided`);
  }
}

function optionalUrl(obj: Rec, key: string, where: string, issues: Issues) {
  const v = obj[key];
  if (v === undefined) return;
  if (typeof v !== 'string' || !isHttpUrl(v)) {
    issues.push(`${where}: "${key}" must be an absolute http(s) URL`);
  }
}

function optionalNumber(obj: Rec, key: string, where: string, issues: Issues) {
  const v = obj[key];
  if (v !== undefined && (typeof v !== 'number' || !Number.isFinite(v))) {
    issues.push(`${where}: "${key}" must be a number when provided`);
  }
}

/* ────────────────────────────── Projects ────────────────────────────── */

const PROJECT_KEYS = [
  'id',
  'slug',
  'title',
  'subtitle',
  'description',
  'intro',
  'summary',
  'category',
  'technologies',
  'year',
  'status',
  'featured',
  'featuredOrder',
  'order',
  'published',
  'role',
  'period',
  'githubUrl',
  'liveUrl',
  'thumbnail',
  'coverImage',
  'coverImageAlt',
  'coverImagePosition',
  'video',
  'demo',
  'heroMedia',
] as const satisfies readonly (keyof Project)[];

export interface ProjectValidationContext {
  /** Folder name the project was loaded from; the slug must match it. */
  folder?: string;
  /** Registered demo IDs; a referenced demo must exist. */
  demoIds?: readonly string[];
}

/** Validates one project. Returns a list of human-readable issues (empty when valid). */
export function validateProject(
  input: unknown,
  where: string,
  context: ProjectValidationContext = {},
): Issues {
  const issues: Issues = [];
  if (!isRecord(input)) {
    return [`${where}: must default-export a project object (use defineProject({...}))`];
  }

  checkUnknownKeys(input, PROJECT_KEYS, where, issues);

  for (const key of ['id', 'slug', 'title', 'subtitle', 'description', 'category'] as const) {
    requireString(input, key, where, issues);
  }

  for (const key of ['id', 'slug'] as const) {
    const v = input[key];
    if (typeof v === 'string' && v !== '' && !KEBAB_CASE.test(v)) {
      issues.push(`${where}: "${key}" must be kebab-case (lowercase letters, numbers, hyphens), got "${v}"`);
    }
  }

  if (context.folder !== undefined && typeof input.slug === 'string' && input.slug !== context.folder) {
    issues.push(`${where}: slug "${input.slug}" must match its folder name "${context.folder}"`);
  }

  const tech = input.technologies;
  if (!Array.isArray(tech) || tech.some((t) => typeof t !== 'string' || t.trim() === '')) {
    issues.push(`${where}: "technologies" must be an array of non-empty strings (use [] for none)`);
  }

  const year = input.year;
  if (typeof year !== 'number' || !Number.isInteger(year) || year < 1990 || year > 2100) {
    issues.push(`${where}: "year" must be a four-digit integer`);
  }

  if (!PROJECT_STATUSES.includes(input.status as never)) {
    issues.push(`${where}: "status" must be one of ${PROJECT_STATUSES.join(' | ')}`);
  }

  if (typeof input.featured !== 'boolean') {
    issues.push(`${where}: "featured" is required and must be true or false`);
  }
  if (input.published !== undefined && typeof input.published !== 'boolean') {
    issues.push(`${where}: "published" must be true or false when provided`);
  }

  optionalNumber(input, 'featuredOrder', where, issues);
  optionalNumber(input, 'order', where, issues);
  for (const key of ['intro', 'summary', 'role', 'period', 'thumbnail', 'coverImage', 'coverImageAlt', 'coverImagePosition'] as const) {
    optionalString(input, key, where, issues);
  }
  optionalUrl(input, 'githubUrl', where, issues);
  optionalUrl(input, 'liveUrl', where, issues);

  if ((input.coverImage !== undefined || input.thumbnail !== undefined) && input.coverImageAlt === undefined) {
    issues.push(`${where}: "coverImageAlt" is required when an image is provided (describe the image for screen readers)`);
  }

  if (input.video !== undefined) {
    if (!isRecord(input.video)) {
      issues.push(`${where}: "video" must be an object { src, poster?, description }`);
    } else {
      checkUnknownKeys(input.video, ['src', 'poster', 'description', 'captions'], `${where} → video`, issues);
      requireString(input.video, 'src', `${where} → video`, issues);
      requireString(input.video, 'description', `${where} → video`, issues);
      optionalString(input.video, 'poster', `${where} → video`, issues);
      optionalString(input.video, 'captions', `${where} → video`, issues);
    }
  }

  if (input.demo !== undefined) {
    if (!isRecord(input.demo) || typeof input.demo.enabled !== 'boolean') {
      issues.push(`${where}: "demo" must be an object { enabled: boolean, componentId?: string }`);
    } else {
      checkUnknownKeys(input.demo, ['enabled', 'componentId'], `${where} → demo`, issues);
      const id = input.demo.componentId;
      if (input.demo.enabled) {
        if (typeof id !== 'string' || id === '') {
          issues.push(`${where} → demo: "componentId" is required when the demo is enabled`);
        } else if (context.demoIds && !context.demoIds.includes(id)) {
          issues.push(
            `${where} → demo: "${id}" is not registered in src/demos/registry.ts` +
              (context.demoIds.length ? ` (registered: ${context.demoIds.join(', ')})` : ' (no demos registered yet)'),
          );
        }
      }
    }
  }

  const hero = input.heroMedia;
  if (hero !== undefined) {
    if (!['image', 'video', 'demo'].includes(hero as string)) {
      issues.push(`${where}: "heroMedia" must be "image", "video" or "demo"`);
    } else if (hero === 'image' && !input.coverImage) {
      issues.push(`${where}: heroMedia is "image" but no "coverImage" is set`);
    } else if (hero === 'video' && !input.video) {
      issues.push(`${where}: heroMedia is "video" but no "video" is set`);
    } else if (hero === 'demo' && !(isRecord(input.demo) && input.demo.enabled)) {
      issues.push(`${where}: heroMedia is "demo" but no enabled "demo" is set`);
    }
  }

  // Drafts may keep TODO placeholders; a published project may not.
  if (input.published !== false) {
    for (const [key, value] of Object.entries(input)) {
      const texts = typeof value === 'string' ? [value] : Array.isArray(value) ? value.filter((v) => typeof v === 'string') : [];
      if (texts.some((t) => /\bTODO\b/.test(t))) {
        issues.push(`${where}: "${key}" still contains a TODO placeholder — fill it in before publishing`);
      }
    }
  }

  return issues;
}

/** Cross-project checks: unique IDs and slugs. */
export function validateProjectCollection(projects: readonly Pick<Project, 'id' | 'slug'>[]): Issues {
  const issues: Issues = [];
  const seen = { id: new Map<string, number>(), slug: new Map<string, number>() };
  for (const p of projects) {
    for (const key of ['id', 'slug'] as const) {
      seen[key].set(p[key], (seen[key].get(p[key]) ?? 0) + 1);
    }
  }
  for (const key of ['id', 'slug'] as const) {
    for (const [value, count] of seen[key]) {
      if (count > 1) issues.push(`projects: ${key} "${value}" is used by ${count} projects`);
    }
  }
  return issues;
}

/* ───────────────────────────── Experience ───────────────────────────── */

const EXPERIENCE_KEYS = [
  'id',
  'type',
  'organization',
  'role',
  'start',
  'end',
  'location',
  'description',
  'link',
  'accomplishments',
] as const satisfies readonly (keyof ExperienceEntry)[];

export function validateExperienceEntry(input: unknown, where: string): Issues {
  const issues: Issues = [];
  if (!isRecord(input)) return [`${where}: must be an object`];

  checkUnknownKeys(input, EXPERIENCE_KEYS, where, issues);
  for (const key of ['id', 'organization', 'role', 'start'] as const) {
    requireString(input, key, where, issues);
  }
  if (!EXPERIENCE_TYPES.includes(input.type as never)) {
    issues.push(`${where}: "type" must be one of ${EXPERIENCE_TYPES.join(' | ')}`);
  }
  if (typeof input.start === 'string' && !PARTIAL_DATE.test(input.start)) {
    issues.push(`${where}: "start" must be "YYYY" or "YYYY-MM", got "${input.start}"`);
  }
  const end = input.end;
  if (end !== undefined && end !== null) {
    if (typeof end !== 'string' || !PARTIAL_DATE.test(end)) {
      issues.push(`${where}: "end" must be "YYYY", "YYYY-MM", or null for present`);
    } else if (typeof input.start === 'string' && end < input.start) {
      issues.push(`${where}: "end" (${end}) is before "start" (${input.start})`);
    }
  }
  optionalString(input, 'location', where, issues);
  optionalString(input, 'description', where, issues);
  optionalUrl(input, 'link', where, issues);
  const acc = input.accomplishments;
  if (acc !== undefined && (!Array.isArray(acc) || acc.some((a) => typeof a !== 'string' || a.trim() === ''))) {
    issues.push(`${where}: "accomplishments" must be an array of non-empty strings`);
  }
  return issues;
}

export function validateExperience(entries: readonly unknown[]): Issues {
  const issues = entries.flatMap((entry, i) => {
    const id = isRecord(entry) && typeof entry.id === 'string' ? entry.id : `#${i + 1}`;
    return validateExperienceEntry(entry, `experience "${id}"`);
  });
  const ids = entries.map((e) => (isRecord(e) ? e.id : undefined)).filter(Boolean);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  for (const id of new Set(dupes)) issues.push(`experience: id "${String(id)}" is used more than once`);
  return issues;
}
