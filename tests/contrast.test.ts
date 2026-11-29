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
    ['charcoal', 'ivory', 4.5],
    ['charcoal', 'soft-white', 4.5],
    ['muted-ink', 'ivory', 4.5],
    ['rust-ink', 'ivory', 4.5],
    ['soft-white', 'rust-ink', 4.5],
    ['ivory', 'deep-charcoal', 4.5],
    ['ivory', 'charcoal', 4.5],
    ['muted-light', 'deep-charcoal', 4.5],
    ['muted-light', 'charcoal', 4.5],
    ['rust-light', 'deep-charcoal', 4.5],
    ['rust-light', 'charcoal', 4.5],
    ['deep-charcoal', 'rust-light', 4.5],
    // Large display text and non-text indicators only need 3:1.
    ['rust', 'ivory', 3],
    ['rust', 'charcoal', 3],
  ] as const)('%s on %s ≥ %s:1', (fg, bg, min) => {
    expect(palette[fg], `missing --palette-${fg}`).toBeDefined();
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
  });
});
