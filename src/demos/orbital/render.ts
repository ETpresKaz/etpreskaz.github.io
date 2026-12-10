/** Canvas drawing for the orbit demo. A pure function of physics state, trail and view. */
import { EARTH_RADIUS, START_RADIUS, type OrbitState } from './physics';
import type { Trail } from './trail';

export interface Colors {
  background: string;
  earth: string;
  guide: string;
  trail: string;
  craft: string;
  craftEdge: string;
}

export interface View {
  width: number;
  height: number;
  /** Pixels per metre. */
  scale: number;
}

/**
 * Half the shorter side of the viewport shows this many metres, so the starting
 * orbit (16,371 km) fills about 60% of it and one burn visibly reshapes it.
 */
export const VIEW_RADIUS = 26_000_000;

export function makeView(width: number, height: number): View {
  return { width, height, scale: Math.min(width, height) / 2 / VIEW_RADIUS };
}

/** Whether a world position is inside the visible area. */
export function isVisible(view: View, x: number, y: number): boolean {
  return Math.abs(x) * view.scale <= view.width / 2 && Math.abs(y) * view.scale <= view.height / 2;
}

export function draw(ctx: CanvasRenderingContext2D, s: OrbitState, trail: Trail, view: View, c: Colors): void {
  const { width, height, scale } = view;
  const cx = width / 2;
  const cy = height / 2;
  // World y points up; canvas y points down.
  const px = (x: number) => cx + x * scale;
  const py = (y: number) => cy - y * scale;

  ctx.fillStyle = c.background;
  ctx.fillRect(0, 0, width, height);

  // Faint guide: the starting orbit.
  ctx.save();
  ctx.strokeStyle = c.guide;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, START_RADIUS * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Earth, to scale.
  ctx.fillStyle = c.earth;
  ctx.beginPath();
  ctx.arc(cx, cy, EARTH_RADIUS * scale, 0, Math.PI * 2);
  ctx.fill();

  // Trail actually flown: brighter and solid, fading in from its oldest end.
  if (trail.length > 1) {
    ctx.save();
    ctx.strokeStyle = c.trail;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Drawn in a few chunks, each a little more opaque, so the oldest part fades out.
    const chunk = Math.max(1, Math.ceil(trail.length / 8));
    trail.forEach((x, y, i) => {
      const sx = px(x);
      const sy = py(y);
      if (i === 0) {
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        return;
      }
      ctx.lineTo(sx, sy);
      if (i % chunk === 0) {
        ctx.stroke();
        ctx.globalAlpha = 0.45 + 0.55 * (i / trail.length);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
      }
    });
    // Finish at the spacecraft's exact position.
    ctx.lineTo(px(s.x), py(s.y));
    ctx.stroke();
    ctx.restore();
  }

  // Spacecraft: a triangle pointing along its direction of travel.
  const angle = Math.atan2(-s.vy, s.vx);
  const size = Math.max(7, Math.min(width, height) * 0.022);
  ctx.save();
  ctx.translate(px(s.x), py(s.y));
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(-size * 0.7, size * 0.6);
  ctx.lineTo(-size * 0.7, -size * 0.6);
  ctx.closePath();
  ctx.fillStyle = c.craft;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = c.craftEdge;
  ctx.stroke();
  ctx.restore();
}
