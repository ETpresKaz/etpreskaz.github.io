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
  description: 'A 2D spaceflight simulator, built in Java, that models a spacecraft orbiting Earth.',
  intro:
    'A 2D spaceflight simulator I built in Java and JavaFX, shown here as a browser companion that runs the same orbital physics.',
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
    'A frame from the simulator: after one speed-up the spacecraft’s path (blue) swings out beyond its starting orbit (dashed) around Earth.',
  demo: { enabled: true, componentId: 'orbital-simulator' },
});
