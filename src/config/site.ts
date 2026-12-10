/**
 * Global site configuration — personal details, links and site-wide settings.
 *
 * Components read from here; nothing personal should be hard-coded elsewhere.
 * Empty strings mean "not configured": the related link or element is hidden
 * rather than rendered broken.
 */

export interface NavItem {
  label: string;
  /** Internal path with trailing slash, e.g. "/about/". */
  href: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  title: string;
  description: string;
  university: string;
  degree: string;
  location: string;
  locationShort: string;
  url: string;
  email: string;
  social: { github: string; linkedin: string };
  resume: { enabled: boolean; file: string };
  seo: { defaultImage: string; twitterHandle: string; locale: string };
  navigation: NavItem[];
}

export const siteConfig: SiteConfig = {
  name: 'Ethan Kazenske',
  shortName: 'EK',
  title: 'Software Engineer & Builder',
  description:
    'Ethan Kazenske is a Computer Science student at Purdue University interested in software engineering, artificial intelligence, and robotics.',

  university: 'Purdue University',
  degree: 'B.S. Computer Science',
  location: 'West Lafayette, Indiana',
  locationShort: 'West Lafayette, IN',

  /**
   * Absolute URL of the deployed site including any base path, without a trailing slash.
   * The deploy workflow sets VITE_SITE_URL automatically from GitHub Pages; the
   * fallback is used for local builds. If you add a custom domain, change the fallback.
   * Used for canonical URLs, Open Graph tags and the sitemap.
   */
  url: (import.meta.env.VITE_SITE_URL || 'https://ethankazenske.com').replace(/\/+$/, ''),

  /** Public contact address. Leave empty to hide email links. */
  email: '',

  social: {
    /** Full profile URL, e.g. https://github.com/username */
    github: 'https://github.com/ETpresKaz',
    /** Full profile URL, e.g. https://www.linkedin.com/in/username */
    linkedin: 'https://www.linkedin.com/in/ethan-kazenske-23b3b5361',
  },

  resume: {
    /** Show resume links when public/resume.pdf exists. Set false to hide even if present. */
    enabled: true,
    /** Filename inside /public. */
    file: 'resume.pdf',
  },

  seo: {
    /** Social preview image inside /public (1200×630). Hidden from tags if the file is missing. */
    defaultImage: 'og-image.png',
    /** Optional, e.g. '@handle'. */
    twitterHandle: '',
    locale: 'en_US',
  },

  /** Header links, left to right. Experience is linked from the homepage and About page. */
  navigation: [
    { label: 'Work', href: '/projects/' },
    { label: 'About', href: '/about/' },
    { label: 'Contact', href: '/contact/' },
  ],
};
