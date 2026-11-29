/**
 * Prerender entry — bundled by `vite build --ssr` and executed by scripts/prerender.mjs.
 * Never shipped to the browser.
 */
import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import { App } from '@/App';
import { siteConfig } from '@/config/site';
import { renderHeadToString } from '@/lib/head';
import { createHeadCollector, HeadContext } from '@/lib/seo';
import { getRouteSources, getStaticPaths, preloadRoute } from '@/routes';

export { getRouteSources, getStaticPaths, siteConfig };
export const basePath: string = import.meta.env.BASE_URL;

export async function render(url: string): Promise<{ html: string; head: string }> {
  // Load the page's chunks first so nothing suspends and all content is emitted inline.
  // (A deferred boundary is sent as a fallback plus a script that swaps content in,
  // which would hide content from crawlers and no-JS visitors.)
  await preloadRoute(url);
  const collector = createHeadCollector();
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
  const location = basename === '/' ? url : `${basename}${url}`;

  const { prelude } = await prerender(
    <StrictMode>
      <HeadContext.Provider value={collector}>
        <StaticRouter location={location} basename={basename}>
          <App />
        </StaticRouter>
      </HeadContext.Provider>
    </StrictMode>,
    // Never outline large boundaries into deferred chunks: static HTML must be complete.
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER },
  );
  const html = await new Response(prelude).text();

  if (!collector.head) throw new Error(`Page at ${url} did not render a <Seo> component.`);
  if (html.includes('<template id="B:')) throw new Error(`Page at ${url} rendered a deferred Suspense boundary; its content would depend on JavaScript.`);
  return { html, head: renderHeadToString(collector.head) };
}
