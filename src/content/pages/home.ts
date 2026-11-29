/** Homepage copy. Personal details (name, university…) come from src/config/site.ts. */
export const homeContent = {
  hero: {
    eyebrow: 'Ethan Kazenske',
    /** Each array item is rendered on its own line at large sizes. */
    headline: ['I build', 'things that', 'matter.'],
    supporting: ['Computer Science @ Purdue University', 'Software Engineering / AI / Robotics'],
    cta: { label: 'Explore my work', href: '#work' },
  },
  selectedWork: {
    title: 'Selected Work',
    intro: 'Engineering projects across software, AI and robotics, documented as in-depth case studies.',
    emptyTitle: 'Case studies in preparation.',
    emptyBody:
      'Detailed write-ups of selected engineering projects will be published here, each with technical notes and, where possible, interactive demonstrations.',
  },
  aboutPreview: {
    title: 'About',
    linkLabel: 'More about me',
  },
  experiencePreview: {
    title: 'Experience',
    linkLabel: 'Full experience',
  },
  contactCta: {
    eyebrow: 'Contact',
    headline: 'Have something interesting in mind?',
    action: "Let's talk.",
  },
};
