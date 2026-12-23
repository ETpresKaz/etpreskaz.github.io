import { defineProject } from '@/content/define';

/*
 * ✏️  Published with the details known so far. Add `role`, `technologies`, a cover
 * image and the case study (case-study.mdx) as they're ready. See EDIT_CONTENT.md.
 */
import cover from './cover.png';

export default defineProject({
  id: 'orbital-simulator',
  slug: 'orbital-simulator',
  title: 'Orbital Simulator',
  subtitle: 'Simulating spacecraft motion and orbital mechanics.',
  description:
    'A 3D spaceflight simulator, built in Java, with the Sun, eight planets, eleven moons and up to five spacecraft.',
  intro:
    'A 3D spaceflight simulator I built in Java and JavaFX. Fly a ship by hand, predict where it will coast, or let an autopilot fly it to a new orbit, a moon or another planet.',
  /* Shown over the cover image when someone hovers over it on the homepage and Work page. */
  summary:
    'The Sun, eight planets, eleven moons and up to five ships, stepped forward with velocity Verlet in three dimensions. You fly with six thrust directions, two of which tilt the orbit, while a math panel shows every calculation with the live numbers. A transfer planner, a coast predictor and three autopilots fly altitude changes, trips to moons and planet-to-planet transfers, correcting course on the way.',
  category: 'Simulation',
  technologies: ['Java', 'JavaFX', 'Maven', 'JUnit 5'],
  year: 2026,
  status: 'in-progress',
  featured: false,
  order: 2,
  published: true,
  // role: '',
  // period: '',
  githubUrl: 'https://github.com/ETpresKaz/CS-193-PROJECT',
  // liveUrl: '',
  coverImage: cover,
  coverImageAlt:
    'The Java simulator mid-flight to the Moon: the autopilot is coasting the spacecraft away from Earth along a grey trail, a dashed orange line shows its predicted path, and the HUD lists altitude, speed, apoapsis, periapsis, Δv and a Hohmann transfer plan.',
  demo: { enabled: true, componentId: 'orbital-simulator' },
});
