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

export const aboutContent: AboutContent = {
  /** Big title at the top of the About page; one line per item. */
  headline: ['About Me'],
  /** One or two sentences. Also used on the homepage and as the page's search-engine description. */
  intro:
    "I am a Computer Science student at Purdue University that builds software that solves problems.",
  /** The rest of your bio, one paragraph per string. */
  biography: [
    'I started programming freshman year of high school, and I have been fixated on building ever since. I started with simple games and little demos, but as I learned more I realized that I wanted to make projects that solved real problems.',
    'Once I started my freshman year at Purdue University, I met so many wonderful people that inspired me to build even more. I have been working on many different projects, and learning many new skills along the way.',
    'I love a challenging problem, because I feel like they give me an opportunity to learn something new about computer science but also myself. I am always looking for a new problem to solve, and excited to see how I can solve it.'
  ],
  /** Shown as coloured tiles. */
  interests: ['Software Engineering', 'Artificial Intelligence', 'Robotics'],
  /** "Currently focused on" — what you're working on right now. */
  currentFocus: [
    { title: 'Lei', description: 'Co-founding a startup focused on easier roommate life.' },
    { title: 'Checkpoint', description: 'Building a social accountability app.' },
    { title: 'FriendHand', description: 'Developing a robotic arm with kinematics and computer vision.' },
    { title: 'Orbital Simulator', description: 'Simulating spacecraft motion and orbital mechanics.' },
  ],
  /** "Outside engineering" paragraphs (hobbies, background). Empty = hidden. */
  personal: [],
  photo: {
    src: portrait,
    alt: 'Ethan Kazenske in a navy suit and plaid tie, smiling on a balcony.',
  },
};
