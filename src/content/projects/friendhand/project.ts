import { defineProject } from '@/content/define';

/*
 * ✏️  Published with the details known so far. Add `role`, `technologies`, a cover
 * image and the case study (case-study.mdx) as they're ready. See EDIT_CONTENT.md.
 */
// import cover from './cover.jpg';

export default defineProject({
  id: 'friendhand',
  slug: 'friendhand',
  title: 'FriendHand',
  subtitle: 'Developing a robotic arm with kinematics and computer vision.',
  description: 'A robotic arm, developed with kinematics and computer vision.',
  category: 'Robotics',
  technologies: [],
  year: 2026,
  status: 'in-progress',
  featured: true,
  order: 1,
  published: true,
  // role: '',
  // period: '',
  // githubUrl: '',
  // liveUrl: '',
  // coverImage: cover,
  // coverImageAlt: '',
  // coverImagePosition: '50% 40%', // which part of the photo stays in frame when cropped
  // demo: { enabled: true, componentId: 'friendhand' },
});
