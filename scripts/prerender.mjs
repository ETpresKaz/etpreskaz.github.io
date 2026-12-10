/**
 * Static site generation.
 *
 * Runs after `vite build` (client) and `vite build --ssr` (server bundle in .ssr/):
 *   1. Renders every route from getStaticPaths() to dist/<route>/index.html
 *   2. Renders the 404 page to dist/404.html (served by GitHub Pages for unknown URLs)
 *   3. Writes sitemap.xml and robots.txt
 *
 * Every page is real HTML with its own <title>, meta tags and content, so links,
 * refreshes and crawlers work without client-side routing tricks.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, '.ssr');

const template = await readFile(join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--app-html-->') || !template.includes('<!--app-head-->')) {
  throw new Error('dist/index.html is missing the <!--app-head--> / <!--app-html--> placeholders.');
}

const { render, getStaticPaths, getRouteSources, siteConfig, basePath } = await import(
  pathToFileURL(join(ssrDir, 'entry-server.js')).href
);

const manifestPath = join(dist, '.vite', 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

/** <link rel="modulepreload"> for a route's chunks, so they download in parallel with the entry. */
function modulePreloads(urlPath) {
  const files = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || files.has(chunk.file)) return;
    files.add(chunk.file);
    (chunk.imports ?? []).forEach(visit);
  };
  getRouteSources(urlPath).forEach(visit);
  const entryFiles = new Set(Object.values(manifest).filter((c) => c.isEntry).map((c) => c.file));
  return [...files]
    .filter((f) => f.endsWith('.js') && !entryFiles.has(f))
    .map((f) => `<link rel="modulepreload" crossorigin href="${basePath}${f}">`);
}

const fontPreloads = await getFontPreloads();

async function getFontPreloads() {
  // Preload the two primary latin font files so headings and body text render without a late swap.
  const files = await readdir(join(dist, 'assets'));
  const wanted = [/^barlow-condensed-latin-600-normal.*\.woff2$/, /^instrument-sans-latin-wght-normal.*\.woff2$/];
  return wanted
    .map((pattern) => files.find((f) => pattern.test(f)))
    .filter(Boolean)
    .map((f) => `<link rel="preload" href="${basePath}assets/${f}" as="font" type="font/woff2" crossorigin>`);
}

function toHtml({ html, head }, urlPath) {
  return template
    .replace('<!--app-head-->', [head, ...fontPreloads, ...modulePreloads(urlPath)].join('\n    '))
    .replace('<!--app-html-->', html);
}

async function writePage(urlPath, file) {
  const page = await render(urlPath);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, toHtml(page, urlPath));
}

const paths = getStaticPaths();
for (const urlPath of paths) {
  const file = join(dist, urlPath, 'index.html');
  await writePage(urlPath, file);
  console.log(`  prerendered ${urlPath}`);
}

await writePage('/__not-found__/', join(dist, '404.html'));
console.log('  prerendered 404.html');

// Sitemap + robots.txt — sitemap URLs must be absolute, so it requires the site URL.
const siteUrl = siteConfig.url;
if (siteUrl) {
  const urls = paths.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n');
  await writeFile(
    join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  console.log(`  wrote sitemap.xml (${paths.length} URLs)`);
} else {
  console.warn('  ⚠ VITE_SITE_URL not set — skipped sitemap.xml and canonical URLs (set automatically in CI).');
}

const robots = ['User-agent: *', 'Allow: /', ...(siteUrl ? [`Sitemap: ${siteUrl}/sitemap.xml`] : [])].join('\n');
await writeFile(join(dist, 'robots.txt'), `${robots}\n`);

if (existsSync(ssrDir)) await rm(ssrDir, { recursive: true });
await rm(join(dist, '.vite'), { recursive: true, force: true });
console.log(`✓ Static generation complete: ${paths.length} pages + 404.`);
