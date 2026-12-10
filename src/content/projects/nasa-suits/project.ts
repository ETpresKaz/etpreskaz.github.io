import { defineProject } from '@/content/define';

/*
 * ✏️  Published with the details known so far. Add `role`, `technologies`, a cover
 * image and the case study (case-study.mdx) as they're ready. See EDIT_CONTENT.md.
 */
// import cover from './cover.jpg';

export default defineProject({
  id: 'nasa-suits',
  slug: 'nasa-suits',
  title: 'NASA SUITS',
  subtitle: 'Developing voice-enabled AI systems for astronaut assistance.',
  description: 'Voice-enabled AI systems for astronaut assistance.',
  category: 'Artificial intelligence',
  technologies: [],
  year: 2026,
  status: 'in-progress',
  featured: false,
  order: 3,
  published: true,
  // role: '',
  // period: '',
  // githubUrl: '',
  // liveUrl: '',
  // coverImage: cover,
  // coverImageAlt: '',
  // coverImagePosition: '50% 40%', // which part of the photo stays in frame when cropped
  // demo: { enabled: true, componentId: 'nasa-suits' },
});
