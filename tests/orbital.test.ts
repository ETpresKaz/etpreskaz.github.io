import { describe, expect, it } from 'vitest';
import { advance, BURN_DELTA_V, burn, circularSpeed, initialShip, radius, START_RADIUS, TIME_STEP } from '@/demos/orbital/physics';

const PERIOD = 2 * Math.PI * START_RADIUS ** 1.5;
const steps = (t: number) => Math.round(t / TIME_STEP);

describe('orbit demo physics', () => {
  it('keeps the starting circular orbit circular for several laps', () => {
    const s = initialShip();
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < 100; i++) {
      expect(advance(s, steps((3 * PERIOD) / 100))).toBeNull();
      min = Math.min(min, radius(s));
      max = Math.max(max, radius(s));
    }
    expect(min).toBeGreaterThan(START_RADIUS * 0.999);
    expect(max).toBeLessThan(START_RADIUS * 1.001);
  });

  it('changes speed along the direction of travel', () => {
    const s = initialShip();
    burn(s, BURN_DELTA_V);
    expect(Math.hypot(s.vx, s.vy)).toBeCloseTo(circularSpeed(START_RADIUS) + BURN_DELTA_V);
    burn(s, -2 * BURN_DELTA_V);
    expect(Math.hypot(s.vx, s.vy)).toBeCloseTo(circularSpeed(START_RADIUS) - BURN_DELTA_V);
  });

  it('crashes after enough retrograde burns', () => {
    const s = initialShip();
    for (let i = 0; i < 6; i++) burn(s, -BURN_DELTA_V);
    expect(advance(s, steps(PERIOD))).toBe('crashed');
  });
});
