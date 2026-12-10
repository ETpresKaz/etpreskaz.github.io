import { useCallback, useEffect, useRef, useState, type Ref } from 'react';
import { cn } from '@/lib/utils';
import type { DemoProps } from '../types';
import {
  advance,
  altitude,
  BURN_DELTA_V,
  burn,
  initialState,
  orbitShape,
  speed,
  TIME_STEP,
  type OrbitState,
} from './physics';
import { draw, isVisible, makeView, type Colors, type View } from './render';
import { Trail } from './trail';

/** Simulated seconds per real second at 1×: one lap of the starting orbit takes ~42 s. */
const BASE_RATE = 500;
const TIME_SPEEDS = [1, 5, 20] as const;
type TimeSpeed = (typeof TIME_SPEEDS)[number];
/** Longest real-time gap a single frame may simulate (e.g. after a stalled tab). */
const MAX_FRAME_SECONDS = 0.1;
/** A trail point every 30 simulated seconds; 1,500 points ≈ two laps of the starting orbit. */
const TRAIL_EVERY_STEPS = Math.round(30 / TIME_STEP);
const TRAIL_POINTS = 1500;

type Status = null | 'crashed' | 'left';
const STATUS_TEXT: Record<Exclude<Status, null>, string> = {
  crashed: 'The spacecraft reached Earth’s surface.',
  left: 'The spacecraft left the visible area.',
};

function readColors(el: Element): Colors {
  const css = getComputedStyle(el);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    background: v('--palette-plate', '#dcd9d1'),
    earth: v('--palette-ink', '#191919'),
    guide: v('--palette-muted', '#5c5a55'),
    trail: v('--palette-cobalt', '#2049e8'),
    craft: v('--palette-ink', '#191919'),
    craftEdge: v('--palette-paper', '#eae8e2'),
  };
}

const km = (metres: number) => Math.round(metres / 1000).toLocaleString('en-US');

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
}

const button =
  'inline-flex min-h-10 cursor-pointer items-center justify-center border border-ink px-3 text-small font-medium sm:px-3.5 transition-[color,background-color,border-color] hover:border-cobalt hover:text-cobalt disabled:pointer-events-none disabled:opacity-40';
const selected = 'bg-ink text-paper hover:bg-cobalt hover:text-paper';

/**
 * Browser companion to the original Java orbital simulator. Earth sits at the
 * centre; the spacecraft starts on a circular orbit 10,000 km up. Speed up and Slow
 * down fire short burns along or against the direction of travel.
 */
export default function OrbitalDemo(_props: DemoProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<OrbitState>(initialState());
  const trailRef = useRef(new Trail(TRAIL_POINTS));
  const viewRef = useRef<View | null>(null);
  const colorsRef = useRef<Colors | null>(null);
  const accRef = useRef(0);
  const stepCountRef = useRef(0);
  const speedRef = useRef<HTMLElement>(null);
  const altitudeRef = useRef<HTMLElement>(null);
  const rangeRef = useRef<HTMLElement>(null);
  const elapsedRef = useRef<HTMLElement>(null);

  const [running, setRunning] = useState(false);
  const [timeSpeed, setTimeSpeed] = useState<TimeSpeed>(1);
  const [status, setStatus] = useState<Status>(null);
  const [onScreen, setOnScreen] = useState(true);

  /** Redraws the canvas and writes the readouts straight to the DOM (no React re-render per frame). */
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const view = viewRef.current;
    if (!ctx || !view || !colorsRef.current) return;
    const s = stateRef.current;
    draw(ctx, s, trailRef.current, view, colorsRef.current);

    const shape = orbitShape(s);
    const set = (ref: { current: HTMLElement | null }, text: string) => {
      if (ref.current) ref.current.textContent = text;
    };
    set(speedRef, `${(speed(s) / 1000).toFixed(2)} km/s`);
    set(altitudeRef, `${km(Math.max(0, altitude(s)))} km`);
    set(
      rangeRef,
      shape.highAltitude === null
        ? `${km(Math.max(0, shape.lowAltitude))} km – escaping`
        : `${km(Math.max(0, shape.lowAltitude))} – ${km(shape.highAltitude)} km`,
    );
    set(elapsedRef, formatElapsed(s.time));
  }, []);

  // Size the canvas to its box (sharp on high-DPI screens) and redraw on resize.
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;
    colorsRef.current = readColors(wrap);
    const layout = () => {
      const { clientWidth: w, clientHeight: h } = wrap;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      viewRef.current = makeView(w, h);
      render();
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
  }, [render]);

  // Animation loop: only while playing and on screen. Fixed physics step; faster
  // time speeds run more steps per frame, never bigger ones.
  useEffect(() => {
    if (!running || !onScreen) return;
    let frame = 0;
    let last = 0;
    const sampleTrail = (s: OrbitState) => {
      if (++stepCountRef.current % TRAIL_EVERY_STEPS === 0) trailRef.current.push(s.x, s.y);
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const realSeconds = last ? Math.min(MAX_FRAME_SECONDS, (now - last) / 1000) : 0;
      last = now;
      accRef.current += realSeconds * BASE_RATE * timeSpeed;
      const steps = Math.floor(accRef.current / TIME_STEP);
      accRef.current -= steps * TIME_STEP;
      const s = stateRef.current;
      const result = advance(s, steps, sampleTrail);
      render();
      const view = viewRef.current;
      const outcome: Status = result === 'crashed' ? 'crashed' : view && !isVisible(view, s.x, s.y) ? 'left' : null;
      if (outcome) {
        cancelAnimationFrame(frame);
        setRunning(false);
        setStatus(outcome);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, onScreen, timeSpeed, render]);

  const fire = (direction: 1 | -1) => {
    burn(stateRef.current, direction * BURN_DELTA_V);
    render();
  };

  const reset = () => {
    stateRef.current = initialState();
    trailRef.current.clear();
    accRef.current = 0;
    stepCountRef.current = 0;
    setRunning(false);
    setTimeSpeed(1);
    setStatus(null);
    render();
  };

  const ended = status !== null;

  return (
    <div className="flex flex-col">
      <div ref={wrapRef} className="relative aspect-[6/5] w-full overflow-hidden bg-plate sm:aspect-auto sm:h-[clamp(16rem,calc(100svh-30rem),40rem)]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Orbit view: Earth at the centre, the spacecraft as a small triangle, a dashed circle for the starting orbit and a solid blue line for the path the spacecraft has flown."
          className="absolute inset-0 size-full"
        />

        {/* Readouts sit in the four corners, which the circular orbit leaves clear. */}
        <dl className="pointer-events-none absolute inset-0 grid grid-cols-2 content-between p-3 text-meta sm:p-4 sm:text-small">
          <Readout label="Speed" valueRef={speedRef} />
          <Readout label="Altitude" valueRef={altitudeRef} className="text-right" />
          <Readout label="Orbit, low – high" valueRef={rangeRef} />
          <Readout label="Time flown" valueRef={elapsedRef} className="text-right" />
        </dl>

        <div role="status" aria-live="polite" className={cn(!ended && 'sr-only')}>
          {ended && (
            <div className="absolute inset-0 grid place-items-center p-4">
              <div className="flex flex-col items-start gap-3 border border-ink bg-paper p-5">
                <p className="text-body font-medium">{STATUS_TEXT[status]}</p>
                <button type="button" onClick={reset} className={cn(button, selected)}>
                  Reset orbit
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-small">
        Press play to follow the spacecraft. Try speeding up or slowing down and watch how the orbit changes.
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            disabled={ended}
            className={cn(button, selected, 'min-w-16 sm:min-w-20')}
          >
            {running ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => fire(1)} disabled={ended} className={button}>
            Speed up
          </button>
          <button type="button" onClick={() => fire(-1)} disabled={ended} className={button}>
            Slow down
          </button>
        </div>

        <div className="flex items-center gap-x-3 sm:gap-x-4">
          <div role="group" aria-labelledby="time-speed-label" className="flex items-center gap-2">
            <span id="time-speed-label" className="text-small text-muted">
              Time speed
            </span>
            <div className="flex">
              {TIME_SPEEDS.map((t, i) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={timeSpeed === t}
                  onClick={() => setTimeSpeed(t)}
                  className={cn(button, 'min-w-10 px-2 sm:min-w-11 sm:px-2.5', i > 0 && '-ml-px', timeSpeed === t && selected)}
                >
                  {t}×
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={reset} className={button}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

/** A label and a value the animation loop writes to directly. */
function Readout({ label, valueRef, className }: { label: string; valueRef: Ref<HTMLElement>; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-muted">{label}</dt>
      <dd ref={valueRef} className="font-medium tabular-nums" />
    </div>
  );
}
