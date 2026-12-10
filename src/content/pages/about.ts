import portrait from './media/portrait.jpg';

/**
 * About page content. Any section left empty is hidden automatically.
 * Education is pulled from the experience timeline (entries with type "education").
 */
export interface AboutContent {
  headline: string[];
  intro: string;
  /** Additional biography paragraphs. */
  biography: string[];
  interests: string[];
  /** What you're working on right now. */
  currentFocus: { title: string; description: string }[];
  /** Background outside engineering. */
  personal: string[];
  /** Optional portrait. Import an image or use a path inside /public. */
  photo?: { src: string; alt: string };
}

/*
 * ✏️  YOUR BIO — edit the text below. Each string is one paragraph.
 *     Save the file and the dev server (npm run dev) updates instantly.
 *     Delete everything inside a [ ] list to hide that section.
 */
export const aboutContent: AboutContent = {
  /** Big title at the top of the About page; one line per item. */
  headline: ['Engineer.', 'Builder.', 'Student.'],
  /** One or two sentences. Also used on the homepage and as the page's search-engine description. */
  intro:
    "I'm a Computer Science student at Purdue University, focused on building software products and exploring intelligent systems.",
  /** The rest of your bio, one paragraph per string. */
  biography: [
    'My work spans full-stack application development, robotics, artificial intelligence, and physics simulation.',
    'I enjoy trying new things, and then taking those projects from an initial concept to a functional system.',
  ],
  /** Shown as coloured tiles. */
  interests: ['Software Engineering', 'Artificial Intelligence', 'Robotics'],
  /** "Currently focused on" — what you're working on right now. */
  currentFocus: [
    { title: 'Checkpoint', description: 'Building a social accountability platform.' },
    { title: 'FriendHand', description: 'Developing a robotic arm with kinematics and computer vision.' },
    { title: 'Orbital Simulator', description: 'Simulating spacecraft motion and orbital mechanics.' },
    { title: 'NASA SUITS', description: 'Developing voice-enabled AI systems for astronaut assistance.' },
  ],
  /** "Outside engineering" paragraphs (hobbies, background). Empty = hidden. */
  personal: [],
  photo: {
    src: portrait,
    alt: 'Ethan Kazenske in a navy suit and plaid tie, smiling on a stone balcony.',
  },
};
