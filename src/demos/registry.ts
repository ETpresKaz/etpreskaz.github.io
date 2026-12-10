import type { DemoDefinition } from './types';

/**
 * Interactive demonstration registry.
 *
 * Register a demo by adding an entry keyed by its ID, then reference that ID from a
 * project (`demo: { enabled: true, componentId: '<id>' }`) or embed it in MDX with
 * `<Demo id="<id>" />`. Components are imported lazily, so nothing here adds to the
 * initial bundle.
 *
 * Example:
 *   'orbit-sim': {
 *     title: 'Orbital transfer simulator',
 *     load: () => import('./orbit-sim/OrbitSim'),
 *     activation: 'click',
 *     fallback: { image: '/images/projects/orbit-sim/still.jpg', alt: '…' },
 *   },
 */
export const demoRegistry: Record<string, DemoDefinition> = {
  'orbital-simulator': {
    title: 'Orbital simulator',
    description:
      'A browser companion to the original Java project: the same Newtonian gravity and velocity-Verlet integrator, ported to TypeScript. Each Speed up or Slow down press changes the spacecraft’s speed by 250 m/s.',
    load: () => import('./orbital/OrbitalDemo'),
    layout: 'flow',
    theme: 'light',
    allowFullscreen: false,
    fallbackClassName: 'aspect-[6/5] sm:aspect-auto sm:h-[clamp(16rem,calc(100svh-30rem),40rem)]',
    fallback: {
      text: 'Interactive orbit demo: needs JavaScript. The original project is linked below.',
    },
  },
};

export const demoIds = Object.keys(demoRegistry);

export function getDemo(id: string): DemoDefinition | undefined {
  return Object.hasOwn(demoRegistry, id) ? demoRegistry[id] : undefined;
}
