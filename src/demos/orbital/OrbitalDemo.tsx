import { useCallback, useEffect, useRef, useState } from 'react';
import type { DemoProps } from '../types';
import { advance, BURN_DELTA_V, burn, initialShip, PLANET_RADIUS, TIME_STEP, type Ship } from './physics';

/** Half the shorter side of the stage shows this many planet radii. */
const VIEW_RADIUS = 2.0;
/** Simulation time per real second: one lap of the starting orbit takes about 7 s. */
const RATE = 1.6;
/** Longest real-time gap a single frame may simulate (e.g. after a stalled tab). */
const MAX_FRAME_SECONDS = 0.1;

interface View {
  width: number;
  height: number;
  scale: number;
}

const button =
  'inline-flex min-h-10 cursor-pointer items-center justify-center border border-ink px-4 text-small font-medium transition-[color,border-color] hover:border-cobalt hover:text-cobalt';

/**
 * A planet (a cobalt ring) and a ship on a circular orbit around it. Prograde and
 * Retrograde burns reshape the orbit; leaving the stage or hitting the planet
 * puts the ship back on its starting orbit.
 */
export default function OrbitalDemo(_props: DemoProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shipRef = useRef<Ship>(initialShip());
  const viewRef = useRef<View | null>(null);
  const colorsRef = useRef({ planet: '#2049e8', ship: '#191919' });
  const accRef = useRef(0);
  const [onScreen, setOnScreen] = useState(true);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    const view = viewRef.current;
    if (!ctx || !view) return;
    const { width, height, scale } = view;
    const cx = width / 2;
    const cy = height / 2;
    const s = shipRef.current;
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = colorsRef.current.planet;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, PLANET_RADIUS * scale, 0, Math.PI * 2);
    ctx.stroke();

    // Ship: a small triangle pointing along its velocity. World y is up, canvas y is down.
    ctx.save();
    ctx.translate(cx + s.x * scale, cy - s.y * scale);
    ctx.rotate(Math.atan2(-s.vy, s.vx));
    ctx.fillStyle = colorsRef.current.ship;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-6, 5);
    ctx.lineTo(-6, -5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, []);

  // Size the canvas to its box (sharp on high-DPI screens) and redraw on resize.
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;
    const css = getComputedStyle(wrap);
    colorsRef.current = {
      planet: css.getPropertyValue('--palette-cobalt').trim() || '#2049e8',
      ship: css.getPropertyValue('--palette-ink').trim() || '#191919',
    };
    const layout = () => {
      const { clientWidth: w, clientHeight: h } = wrap;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      viewRef.current = { width: w, height: h, scale: Math.min(w, h) / 2 / VIEW_RADIUS };
      draw();
    };
    layout();
    const resize = new ResizeObserver(layout);
    resize.observe(wrap);
    // Do no work while the demo is scrolled out of view.
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? true));
    io.observe(wrap);
    return () => {
      resize.disconnect();
      io.disconnect();
    };
  }, [draw]);

  useEffect(() => {
    if (!onScreen) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const real = last ? Math.min(MAX_FRAME_SECONDS, (now - last) / 1000) : 0;
      last = now;
      accRef.current += real * RATE;
      const steps = Math.floor(accRef.current / TIME_STEP);
      accRef.current -= steps * TIME_STEP;
      const s = shipRef.current;
      const crashed = advance(s, steps) === 'crashed';
      const view = viewRef.current;
      const left =
        view !== null && (Math.abs(s.x) * view.scale > view.width / 2 || Math.abs(s.y) * view.scale > view.height / 2);
      if (crashed || left) {
        shipRef.current = initialShip();
        accRef.current = 0;
      }
      draw();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onScreen, draw]);

  const fire = (direction: 1 | -1) => {
    burn(shipRef.current, direction * BURN_DELTA_V);
    draw();
  };

  return (
    <div className="flex flex-col">
      <div ref={wrapRef} className="relative aspect-[6/5] w-full overflow-hidden sm:aspect-auto sm:h-[clamp(16rem,calc(100svh-30rem),40rem)]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A ship, drawn as a small triangle, orbiting a planet drawn as a blue circle."
          className="absolute inset-0 size-full"
        />
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => fire(1)} className={button}>
          Prograde
        </button>
        <button type="button" onClick={() => fire(-1)} className={button}>
          Retrograde
        </button>
      </div>
    </div>
  );
}
