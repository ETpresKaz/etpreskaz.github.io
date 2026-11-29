import { defineExperience } from '@/content/define';

/**
 * Timeline entries for the Experience page and homepage preview.
 * Entries are sorted newest-first automatically; order here doesn't matter.
 * See docs/CONTENT_GUIDE.md → "Adding experience".
 */
export default defineExperience([
  {
    id: 'purdue-bs-cs',
    type: 'education',
    organization: 'Purdue University',
    role: 'B.S. Computer Science',
    start: '2026',
    end: null,
    location: 'West Lafayette, Indiana',
  },
]);
