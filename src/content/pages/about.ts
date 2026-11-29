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
  headline: ['Engineer.', 'Builder.', 'Student.'],
  intro:
    "I'm a Computer Science student at Purdue University, focused on building software products and exploring intelligent systems.",
  biography: [
    'My work spans full-stack application development, robotics, artificial intelligence, and physics simulation.',
    'I enjoy trying new things, and then taking those projects from an initial concept to a functional system.',
  ],
  interests: ['Software Engineering', 'Artificial Intelligence', 'Robotics'],
  currentFocus: [
    { title: 'Checkpoint', description: 'Building a social accountability platform.' },
    { title: 'FriendHand', description: 'Developing a robotic arm with kinematics and computer vision.' },
    { title: 'Orbital Simulator', description: 'Simulating spacecraft motion and orbital mechanics.' },
    { title: 'NASA SUITS', description: 'Developing voice-enabled AI systems for astronaut assistance.' },
  ],
  personal: [],
  photo: undefined,
};
