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
    'A 2D spaceflight simulator, built in Java, where Earth, the Moon and a spacecraft all pull on each other.',
  intro:
    'A 2D spaceflight simulator I built in Java and JavaFX, with a transfer planner and an autopilot that flies to the Moon and back.',
  /* Shown over the cover image when someone hovers over it on the homepage and Work page. */
  summary:
    'Earth, the Moon and a spacecraft all pull on each other, stepped forward with velocity Verlet. You fly with W/A/S/D burns while a HUD tracks altitude, speed, apoapsis, periapsis and Δv. A Hohmann and Moon transfer planner, a predicted path and an autopilot that reaches the Moon in about a minute of real time sit on top, backed by 226 tests.',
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
  // The browser demo is off while it's reworked. Turn it back on with:
  // demo: { enabled: true, componentId: 'orbital-simulator' },
});
