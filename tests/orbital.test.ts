import { describe, expect, it } from 'vitest';
import {
  advance,
  BURN_DELTA_V,
  burn,
  circularSpeed,
  initialState,
  orbitShape,
  radius,
  START_ALTITUDE,
  START_RADIUS,
  TIME_STEP,
  type OrbitState,
} from '@/demos/orbital/physics';
import { Trail } from '@/demos/orbital/trail';

const PERIOD = 2 * Math.PI * Math.sqrt(START_RADIUS ** 3 / (START_RADIUS * circularSpeed(START_RADIUS) ** 2));
const stepsFor = (seconds: number) => Math.round(seconds / TIME_STEP);

/** Flies for `seconds` and reports the lowest and highest radius seen. */
function fly(s: OrbitState, seconds: number) {
  let min = Infinity;
  let max = -Infinity;
  const result = advance(s, stepsFor(seconds), (st) => {
    const r = radius(st);
    if (r < min) min = r;
    if (r > max) max = r;
  });
  return { min, max, result };
}

describe('orbital simulator physics', () => {
  it('starts on the original "high orbit": circular, 10,000 km up, about 5.8 hours per lap', () => {
    const s = initialState();
    expect(START_ALTITUDE).toBe(10_000_000);
    const shape = orbitShape(s);
    expect(shape.lowAltitude).toBeCloseTo(START_ALTITUDE, -3);
    expect(shape.highAltitude!).toBeCloseTo(START_ALTITUDE, -3);
    expect(shape.period! / 3600).toBeCloseTo(5.81, 1);
    expect(PERIOD).toBeCloseTo(shape.period!, 0);
  });

  it('keeps the starting orbit stable over five laps (same fixed timestep at every time speed)', () => {
    const s = initialState();
    const { min, max, result } = fly(s, 5 * PERIOD);
    expect(result).toBe('ok');
    // Radius stays within 1 km of 16,371 km over ~1 million steps.
    expect(min).toBeGreaterThan(START_RADIUS - 1_000);
    expect(max).toBeLessThan(START_RADIUS + 1_000);
  });

  it('speeding up raises the far side; slowing down lowers it, from the same starting point', () => {
    const up = initialState();
    burn(up, BURN_DELTA_V);
    const upLap = fly(up, orbitShape(up).period!);

    const down = initialState();
    burn(down, -BURN_DELTA_V);
    const downLap = fly(down, orbitShape(down).period!);

    // The burn point stays where it was; the opposite side moves by thousands of km.
    expect(upLap.min).toBeCloseTo(START_RADIUS, -4);
    expect(upLap.max - START_RADIUS).toBeGreaterThan(3_000_000);
    expect(downLap.max).toBeCloseTo(START_RADIUS, -4);
    expect(START_RADIUS - downLap.min).toBeGreaterThan(2_500_000);
    // The analytic orbit shape matches what the integrator actually flies.
    expect(orbitShape(up).highAltitude! + 6.371e6).toBeCloseTo(upLap.max, -4);
    expect(orbitShape(down).lowAltitude + 6.371e6).toBeCloseTo(downLap.min, -4);
  });

  it('crashes into Earth after enough slow-downs', () => {
    const s = initialState();
    for (let i = 0; i < 5; i++) burn(s, -BURN_DELTA_V);
    expect(orbitShape(s).lowAltitude).toBeLessThan(0);
    expect(fly(s, PERIOD).result).toBe('crashed');
  });

  it('reports an escape path when the spacecraft is fast enough to leave', () => {
    const s = initialState();
    burn(s, 2_100); // escape speed at this radius is ~6.98 km/s, circular is ~4.93
    expect(orbitShape(s).highAltitude).toBeNull();
  });

  it('resets to exactly the same starting state', () => {
    expect(initialState()).toEqual(initialState());
  });
});

describe('trail', () => {
  it('is bounded and can be cleared', () => {
    const t = new Trail(5);
    for (let i = 0; i < 12; i++) t.push(i, -i);
    expect(t.length).toBe(5);
    const pts: number[] = [];
    t.forEach((x) => pts.push(x));
    expect(pts).toEqual([7, 8, 9, 10, 11]); // oldest first
    t.clear();
    expect(t.length).toBe(0);
  });
});
