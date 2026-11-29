/**
 * Post-build smoke test: every expected route exists as static HTML with a title,
 * description, an <h1> and correctly based asset URLs.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const base = process.env.BASE_PATH ? `/${process.env.BASE_PATH.replace(/^\/|\/$/g, '')}/`.replace('//', '/') : '/';
const failures = [];

const expected = ['index.html', 'projects/index.html', 'about/index.html', 'experience/index.html', 'contact/index.html', '404.html'];

for (const file of expected) {
  const path = join(dist, file);
  if (!existsSync(path)) {
    failures.push(`${file}: missing`);
    continue;
  }
  const html = readFileSync(path, 'utf8');
  if (!/<title>[^<]+<\/title>/.test(html)) failures.push(`${file}: no <title>`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) failures.push(`${file}: no meta description`);
  if (!/<h1[\s>]/.test(html)) failures.push(`${file}: no <h1> in prerendered markup`);
  if (html.includes('<!--app-')) failures.push(`${file}: unreplaced template placeholder`);
  for (const [, src] of html.matchAll(/(?:src|href)="(\/assets\/[^"]+|\/[^"]*\/assets\/[^"]+)"/g)) {
    if (!src.startsWith(`${base}assets/`)) failures.push(`${file}: asset ${src} does not use base ${base}`);
  }
}

if (!existsSync(join(dist, 'robots.txt'))) failures.push('robots.txt: missing');
const home = existsSync(join(dist, 'index.html')) ? readFileSync(join(dist, 'index.html'), 'utf8') : '';
if (!home.includes('<title>Ethan Kazenske — Software Engineer &amp; Builder</title>')) {
  failures.push('index.html: unexpected homepage title');
}

if (failures.length) {
  console.error(`✗ dist verification failed:\n${failures.map((f) => `  • ${f}`).join('\n')}`);
  process.exit(1);
}
console.log(`✓ dist verified (${expected.length} pages, base "${base}")`);
