import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from '@/App';
import { preloadRoute } from '@/routes';

/** Renders the full app at `path`, with the route's code preloaded like the browser entry does. */
export async function renderApp(path: string) {
  await preloadRoute(path);
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
