import type { MDXModule } from 'mdx/types';

/* ────────────────────────────── Projects ────────────────────────────── */

export const PROJECT_STATUSES = ['completed', 'in-progress', 'planned'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

/**
 * Shape of `src/content/projects/<slug>/project.ts`.
 * Image fields accept either an imported asset (`import cover from './cover.jpg'`)
 * or a path inside /public (e.g. '/images/projects/<slug>/cover.jpg').
 */
export interface Project {
  /** Stable unique identifier. Usually the same as the slug. */
  id: string;
  /** URL segment — must match the folder name. kebab-case. */
  slug: string;

  title: string;
  /** One line shown under the title. */
  subtitle: string;
  /** Short overview paragraph used on index pages, the case-study overview and SEO. */
  description: string;
  /** Longer opening shown under the title on the project page. Defaults to `description`. */
  intro?: string;
  /**
   * A few sentences revealed over the cover image when someone hovers over it (or taps
   * it on a phone) on the homepage and Work page.
   */
  summary?: string;

  /** Discipline, e.g. "Robotics". Free text. */
  category: string;
  technologies: string[];

  year: number;
  status: ProjectStatus;

  /** Show on the homepage "Selected Work" section. */
  featured: boolean;
  /** Lower numbers appear first among featured projects. */
  featuredOrder?: number;
  /** Lower numbers appear first in the project index. Defaults to newest-first by year. */
  order?: number;
  /** Set false to exclude from every page, route and the sitemap. Defaults to true. */
  published?: boolean;

  /** Your role, e.g. "Lead developer". */
  role?: string;
  /** Human-readable development period, e.g. "Jan – Apr 2027". */
  period?: string;

  githubUrl?: string;
  liveUrl?: string;

  /** Image used in index listings. Falls back to coverImage. */
  thumbnail?: string;
  /** Large image used in showcases and the case-study hero. */
  coverImage?: string;
  /** Alt text for cover/thumbnail. Required when an image is provided. */
  coverImageAlt?: string;
  /**
   * CSS object-position for the cover when it is cropped (e.g. the homepage feature),
   * so the important part stays in frame. Example: '30% 45%'. Default 'center'.
   */
  coverImagePosition?: string;

  /** Hero video for the case study. */
  video?: {
    src: string;
    poster?: string;
    /** Describes the video for screen readers. */
    description: string;
    /** WebVTT captions file — required for videos with speech. */
    captions?: string;
  };

  /** Interactive demonstration registered in src/demos/registry.ts. */
  demo?: {
    enabled: boolean;
    componentId?: string;
  };

  /** Which media leads the case study. Defaults to demo → video → cover image. */
  heroMedia?: 'image' | 'video' | 'demo';
}

/** A validated, published project enriched with derived fields. */
export interface ProjectEntry extends Project {
  published: true;
  /** 1-based position in the project index. */
  index: number;
  /** Zero-padded index for display, e.g. "01". */
  number: string;
  /** Whether a case-study.mdx file exists for this project. */
  hasCaseStudy: boolean;
}

export type CaseStudyLoader = () => Promise<MDXModule>;

/* ───────────────────────────── Experience ───────────────────────────── */

export const EXPERIENCE_TYPES = [
  'education',
  'internship',
  'research',
  'employment',
  'organization',
  'award',
] as const;
export type ExperienceType = (typeof EXPERIENCE_TYPES)[number];

export interface ExperienceEntry {
  id: string;
  type: ExperienceType;
  organization: string;
  role: string;
  /** "YYYY" or "YYYY-MM". */
  start: string;
  /** "YYYY" or "YYYY-MM"; omit or null for "Present". For awards, omit and use start as the date. */
  end?: string | null;
  location?: string;
  description?: string;
  link?: string;
  accomplishments?: string[];
}
