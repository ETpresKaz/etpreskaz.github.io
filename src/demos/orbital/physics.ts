/**
 * Physics for the small orbit demo, in scaled units: the planet has radius 1 and
 * GM = 1, so a circular orbit at radius r has speed 1/√r. Positions advance with
 * velocity Verlet, the same integrator as the original Java project.
 */

export const PLANET_RADIUS = 1;
/** The ship starts on a circular orbit at this radius. */
export const START_RADIUS = 1.45;
/** Speed change from one Prograde or Retrograde press (about 6% of orbital speed). */
export const BURN_DELTA_V = 0.05;
/** Fixed integration step, in simulation time units. */
export const TIME_STEP = 0.002;

export interface Ship {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export const circularSpeed = (r: number) => 1 / Math.sqrt(r);

/** The ship on its starting circular orbit, moving anticlockwise. */
export function initialShip(): Ship {
  return { x: START_RADIUS, y: 0, vx: 0, vy: circularSpeed(START_RADIUS) };
}

export const radius = (s: Ship) => Math.hypot(s.x, s.y);

function gravity(x: number, y: number): [number, number] {
  const r2 = x * x + y * y;
  const k = -1 / (r2 * Math.sqrt(r2));
  return [k * x, k * y];
}

/** Advances `steps` fixed steps. Returns 'crashed' if the ship reaches the surface. */
export function advance(s: Ship, steps: number): 'crashed' | null {
  let [ax, ay] = gravity(s.x, s.y);
  const h = TIME_STEP;
  for (let i = 0; i < steps; i++) {
    s.x += s.vx * h + 0.5 * ax * h * h;
    s.y += s.vy * h + 0.5 * ay * h * h;
    const [nx, ny] = gravity(s.x, s.y);
    s.vx += 0.5 * (ax + nx) * h;
    s.vy += 0.5 * (ay + ny) * h;
    ax = nx;
    ay = ny;
    if (radius(s) <= PLANET_RADIUS) return 'crashed';
  }
  return null;
}

/** Changes speed along (+) or against (−) the direction of travel. */
export function burn(s: Ship, deltaV: number): void {
  const v = Math.hypot(s.vx, s.vy);
  if (v === 0) return;
  s.vx += (s.vx / v) * deltaV;
  s.vy += (s.vy / v) * deltaV;
}
