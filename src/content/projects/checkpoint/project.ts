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
  subtitle: 'Building a social accountability app.',
  description:
    'A social accountability app for iPhone that helps people build habits and stick to personal goals, with daily photo check-ins that friends verify.',
  intro:
    'Checkpoint is a social accountability app for iPhone that helps people build habits and stick to personal goals. You set a goal and log your progress with one photo check-in per goal each day, and friends approve or reject them to build verified streaks.',
  /* Shown over the cover image when someone hovers over it on the homepage and Work page. */
  summary:
    'Set a goal and check in with one photo a day. Friends review your check-ins, approved ones build verified streaks, and a goal calendar shows how far you’ve come.',
  category: 'Software',
  technologies: ['Swift', 'SwiftUI', 'Java', 'Spring Boot', 'PostgreSQL', 'Flyway', 'Amazon S3', 'Cloudflare R2'],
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
