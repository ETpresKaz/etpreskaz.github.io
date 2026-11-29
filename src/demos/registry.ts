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
export const demoRegistry: Record<string, DemoDefinition> = {};

export const demoIds = Object.keys(demoRegistry);

export function getDemo(id: string): DemoDefinition | undefined {
  return Object.hasOwn(demoRegistry, id) ? demoRegistry[id] : undefined;
}
