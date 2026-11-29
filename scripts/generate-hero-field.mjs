/**
 * Generates public/hero-field.svg — the static dithered "shader" at the top of the homepage.
 *
 * A grid of square dots whose density follows a blocky noise field, rendered with
 * ordered (Bayer) dithering — the look of a low-resolution fragment shader, frozen.
 * Colours are read from src/styles/tokens.css so the field always matches the palette.
 * Deterministic: the same SEED always produces the same image.
 *
 *   node scripts/generate-hero-field.mjs        (runs automatically before dev and build)
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SEED = 20261121;
const COLS = 168; // dots across
const ROWS = 77; // dots down
const PITCH = 10; // SVG units between dot centres
const DOT = 6; // dot size in SVG units

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const palette = (name) => {
  const match = tokens.match(new RegExp(`--palette-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) throw new Error(`--palette-${name} not found in tokens.css`);
  return match[1];
};
const colors = { light: palette('rust-light'), base: palette('rust'), deep: palette('rust-ink') };

/* ── Seeded value noise ── */
function hash(x, y) {
  let h = (x * 374761393 + y * 668265263 + SEED * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const smooth = (t) => t * t * (3 - 2 * t);
function valueNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const top = hash(xi, yi) * (1 - xf) + hash(xi + 1, yi) * xf;
  const bottom = hash(xi, yi + 1) * (1 - xf) + hash(xi + 1, yi + 1) * xf;
  return top * (1 - yf) + bottom * yf;
}
function fbm(x, y) {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let octave = 0; octave < 4; octave++) {
    value += amplitude * valueNoise(x * frequency, y * frequency);
    amplitude *= 0.5;
    frequency *= 2;
  }
  return value / 0.9375;
}

/* ── Ordered dithering ── */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** Density 0–1 for a grid cell. */
function density(col, row) {
  // Blocky regions: sample noise on coarse blocks so region edges are rectilinear.
  const block = 4;
  const bx = Math.floor(col / block);
  const by = Math.floor(row / block);
  const field = fbm(bx * 0.16, by * 0.22);
  // Quantise into a few discrete density levels, like a posterised shader output.
  const levels = [0, 0.35, 0.6, 0.8, 0.95, 1];
  const level = levels[Math.min(levels.length - 1, Math.floor(clamp01((field - 0.22) / 0.45) * levels.length))];

  // Composition: strongest top-right, thinning toward the bottom-left where the headline sits.
  const u = col / (COLS - 1);
  const v = row / (ROWS - 1);
  const weight = clamp01(0.6 + 1.2 * u - 0.6 * v);
  // Keep the headline area (left ~70%, lower 60%) clear, and thin the bottom edge
  // so the field never crowds the supporting text and call to action.
  const headline = clamp01((0.76 - u) / 0.06) * clamp01((v - 0.36) / 0.08);
  const bottom = clamp01((v - 0.78) / 0.2);
  return level * weight * (1 - headline) * (1 - bottom);
}

const paths = { light: [], base: [], deep: [] };
let dots = 0;
for (let row = 0; row < ROWS; row++) {
  for (let col = 0; col < COLS; col++) {
    if (density(col, row) <= BAYER[row % 4][col % 4]) continue;
    // Tone varies by position (lighter at the top) with a little noise, in coarse bands.
    const tone = clamp01(row / ROWS + (fbm(col * 0.05 + 40, row * 0.05) - 0.5) * 0.8);
    const key = tone < 0.33 ? 'light' : tone < 0.7 ? 'base' : 'deep';
    paths[key].push(`M${col * PITCH + (PITCH - DOT) / 2} ${row * PITCH + (PITCH - DOT) / 2}h${DOT}v${DOT}h-${DOT}z`);
    dots++;
  }
}

const width = COLS * PITCH;
const height = ROWS * PITCH;
const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" shape-rendering="crispEdges">`,
  ...Object.entries(paths)
    .filter(([, d]) => d.length)
    .map(([key, d]) => `<path fill="${colors[key]}" d="${d.join('')}"/>`),
  '</svg>',
  '',
].join('\n');

writeFileSync('public/hero-field.svg', svg);
console.log(`✓ hero-field.svg: ${dots} dots, ${(svg.length / 1024).toFixed(1)} KB`);
