import { defineProject } from '@/content/define';

/*
 * ✏️  Published with the details known so far. Add `role`, `technologies`, a cover
 * image and the case study (case-study.mdx) as they're ready. See EDIT_CONTENT.md.
 */
// import cover from './cover.jpg';

export default defineProject({
  id: 'checkpoint',
  slug: 'checkpoint',
  title: 'Checkpoint',
  subtitle: 'Building a social accountability platform.',
  description: 'A social accountability platform for following through on commitments.',
  intro:
    'Checkpoint is a social accountability platform I’m building to help people follow through on commitments. The idea is simple: decide what you want to do, share it with someone who can hold you to it, and check in as you make progress.',
  category: 'Software',
  technologies: [],
  year: 2026,
  status: 'in-progress',
  featured: false,
  order: 4,
  published: true,
  // role: '',
  // period: '',
  // githubUrl: '',
  // liveUrl: '',
  // coverImage: cover,
  // coverImageAlt: '',
  // coverImagePosition: '50% 40%', // which part of the photo stays in frame when cropped
  // demo: { enabled: true, componentId: 'checkpoint' },
});
