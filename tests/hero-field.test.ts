import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const svg = readFileSync('public/hero-field.svg', 'utf8');
const tokens = readFileSync('src/styles/tokens.css', 'utf8');

describe('hero dot field', () => {
  it('is completely static (no SVG or CSS animation)', () => {
    expect(svg).not.toMatch(/<animate|<set|@keyframes|animation/i);
  });

  it('only uses rust colours from the design tokens', () => {
    const fills = [...svg.matchAll(/fill="(#[0-9a-f]{6})"/gi)].map((m) => m[1]!.toLowerCase());
    expect(fills.length).toBeGreaterThan(0);
    for (const fill of fills) expect(tokens.toLowerCase()).toContain(fill);
  });
});
