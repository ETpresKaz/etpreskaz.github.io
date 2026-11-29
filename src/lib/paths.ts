/** Canonical internal paths. All use trailing slashes to match the prerendered directory structure. */
export const paths = {
  home: '/',
  projects: '/projects/',
  project: (slug: string) => `/projects/${slug}/`,
  about: '/about/',
  experience: '/experience/',
  contact: '/contact/',
} as const;
