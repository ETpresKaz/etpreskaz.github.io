import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource-variable/instrument-sans/wght.css';
import '@/styles/global.css';

import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from '@/App';
import { preloadRoute } from '@/routes';

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
const container = document.getElementById('root')!;

const app = (
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>
);

async function start() {
  if (container.firstElementChild) {
    // Prerendered page: load the current route's chunks before hydrating so the
    // first client render matches the static HTML without suspending.
    const pathname = window.location.pathname.slice(basename === '/' ? 0 : basename.length) || '/';
    await preloadRoute(pathname).catch(() => undefined);
    hydrateRoot(container, app);
  } else {
    createRoot(container).render(app);
  }
}

void start();
