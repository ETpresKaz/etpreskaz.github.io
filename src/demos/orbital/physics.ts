/**
 * Orbital physics, ported from the original Java project (ETpresKaz/CS-193-PROJECT):
 * Earth is a fixed body at the origin, the spacecraft feels Newtonian gravity, and
 * its state advances with velocity Verlet on a fixed timestep. SI units throughout
 * (metres, seconds, m/s). No drawing or UI code lives here.
 */

/** Constants.java */
export const GRAVITATIONAL_CONSTANT = 6.6743e-11;
export const EARTH_MASS = 5.9722e24;
export const EARTH_RADIUS = 6.371e6;
export const MU = GRAVITATIONAL_CONSTANT * EARTH_MASS;

/** SimulationApp.TIME_STEP: one physics step, in simulated seconds. Never changes with time speed. */
export const TIME_STEP = 0.1;

/** Scenarios.highOrbit: a circular orbit 10,000 km above the surface. */
export const START_ALTITUDE = 10_000_000;
export const START_RADIUS = EARTH_RADIUS + START_ALTITUDE;

/** Velocity change per Speed up / Slow down press. */
export const BURN_DELTA_V = 250;

/** Mutable state of the spacecraft relative to Earth's centre. */
export interface OrbitState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Simulated seconds since the start. */
  time: number;
}

/** Scenarios.circularSpeed */
export function circularSpeed(radius: number): number {
  return Math.sqrt(MU / radius);
}

/** Scenarios.build: start on the +x axis moving in +y, so the orbit runs counter-clockwise. */
export function initialState(): OrbitState {
  return { x: START_RADIUS, y: 0, vx: 0, vy: circularSpeed(START_RADIUS), time: 0 };
}

export function radius(s: OrbitState): number {
  return Math.hypot(s.x, s.y);
}

export function speed(s: OrbitState): number {
  return Math.hypot(s.vx, s.vy);
}

export function altitude(s: OrbitState): number {
  return radius(s) - EARTH_RADIUS;
}

/** Gravity.calculateAcceleration, toward Earth at the origin. Writes into `out`. */
function gravity(x: number, y: number, out: [number, number]): void {
  const r2 = x * x + y * y;
  const scale = -MU / (r2 * Math.sqrt(r2));
  out[0] = scale * x;
  out[1] = scale * y;
}

const a0: [number, number] = [0, 0];
const a1: [number, number] = [0, 0];

/** Integrator.step: one velocity-Verlet step of `dt` seconds, in place. */
export function step(s: OrbitState, dt = TIME_STEP): void {
  gravity(s.x, s.y, a0);
  s.x += s.vx * dt + 0.5 * a0[0] * dt * dt;
  s.y += s.vy * dt + 0.5 * a0[1] * dt * dt;
  gravity(s.x, s.y, a1);
  s.vx += 0.5 * (a0[0] + a1[0]) * dt;
  s.vy += 0.5 * (a0[1] + a1[1]) * dt;
  s.time += dt;
}

/**
 * Advances `steps` fixed steps. Stops early, returning 'crashed', if the spacecraft
 * reaches Earth's surface. `onStep` runs after each step (used to sample the trail).
 */
export function advance(s: OrbitState, steps: number, onStep?: (s: OrbitState) => void): 'ok' | 'crashed' {
  for (let i = 0; i < steps; i++) {
    step(s);
    onStep?.(s);
    if (s.x * s.x + s.y * s.y <= EARTH_RADIUS * EARTH_RADIUS) return 'crashed';
  }
  return 'ok';
}

/**
 * An instantaneous prograde (+) or retrograde (−) burn: changes the speed by `deltaV`
 * along the current direction of travel (BurnMode.PROGRADE / RETROGRADE).
 */
export function burn(s: OrbitState, deltaV: number): void {
  const v = speed(s);
  if (v === 0) return;
  const k = (v + deltaV) / v;
  s.vx *= k;
  s.vy *= k;
}

export interface OrbitShape {
  /** Lowest altitude of the current orbit, metres (negative = it hits Earth). */
  lowAltitude: number;
  /** Highest altitude, or null when the spacecraft is on an escape path. */
  highAltitude: number | null;
  /** Time for one lap, seconds, or null on an escape path. */
  period: number | null;
}

/** The orbit the spacecraft is on right now, from its energy and angular momentum. */
export function orbitShape(s: OrbitState): OrbitShape {
  const r = radius(s);
  const v2 = s.vx * s.vx + s.vy * s.vy;
  const energy = v2 / 2 - MU / r;
  const h = s.x * s.vy - s.y * s.vx;
  const e = Math.sqrt(Math.max(0, 1 + (2 * energy * h * h) / (MU * MU)));
  const p = (h * h) / MU; // semi-latus rectum
  const periapsis = p / (1 + e);
  if (energy >= 0 || e >= 1) return { lowAltitude: periapsis - EARTH_RADIUS, highAltitude: null, period: null };
  const a = -MU / (2 * energy);
  return {
    lowAltitude: periapsis - EARTH_RADIUS,
    highAltitude: a * (1 + e) - EARTH_RADIUS,
    period: 2 * Math.PI * Math.sqrt((a * a * a) / MU),
  };
}
