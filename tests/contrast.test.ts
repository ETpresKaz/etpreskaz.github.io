/** Guards WCAG AA contrast for the token pairings components actually use. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8');
const palette = Object.fromEntries([...css.matchAll(/--palette-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([, k, v]) => [k, v]));

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(palette[a]!), luminance(palette[b]!)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe('colour contrast (WCAG 2.2 AA)', () => {
  it.each([
    // [foreground, background, minimum]
    ['ink', 'paper', 4.5], // body text
    ['muted', 'paper', 4.5], // secondary text
    ['cobalt', 'paper', 4.5], // link hover/focus states
    ['paper', 'cobalt', 4.5], // text selection
    ['ink', 'plate', 4.5], // text over empty media frames
    ['muted', 'plate', 4.5], // the "to come" caption in empty frames
    ['paper', 'ink', 4.5], // code blocks, dark demo stages
    ['cobalt', 'paper', 3], // focus rings and the hero rule (non-text, 3:1)
  ] as const)('%s on %s ≥ %s:1', (fg, bg, min) => {
    expect(palette[fg], `missing --palette-${fg}`).toBeDefined();
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
  });
});
