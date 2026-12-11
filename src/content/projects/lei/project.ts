import { defineProject } from '@/content/define';

import cover from './banner.png';
import icon from './icon.png';

export default defineProject({
  id: 'lei',
  slug: 'lei',
  title: 'lei',
  subtitle: 'Living together, made easy.',
  description:
    'An iPhone app that helps college roommates manage the day-to-day of living together: splitting expenses, rotating chores, sharing grocery lists and planning meals.',
  intro:
    'lei is an iPhone app that helps college roommates manage the day-to-day of living together. It gives each household one place to split expenses, rotate chores, share grocery lists, and plan meals. I’m a co-founder.',
  /* Shown over the cover image when someone hovers over it on the homepage and Work page. */
  summary:
    'One place for a household of roommates: split expenses and settle up, rotate chores, share grocery lists, and plan the week’s meals together.',
  category: 'Startup',
  technologies: ['React Native', 'Expo', 'TypeScript', 'Expo Router', 'Supabase', 'PostgreSQL', 'Node.js', 'Vercel'],
  year: 2026,
  status: 'in-progress',
  featured: false,
  order: 0,
  published: true,
  role: 'Co-founder',
  // period: '',
  // liveUrl: '',
  /* The icon shows on the homepage and Work page; the banner leads the project page. */
  thumbnail: icon,
  coverImage: cover,
  coverImageAlt: 'The lei logo: a lowercase “lei” with an orange square dotting the i.',
});
