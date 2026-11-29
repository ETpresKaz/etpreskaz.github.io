import { use, type ComponentType } from 'react';

type Module<P> = { default: ComponentType<P> };
/** A promise annotated the way React's `use()` reads settled promises synchronously. */
type TrackedPromise<T> = Promise<T> & { status?: 'fulfilled'; value?: T };

export interface PreloadableComponent<P extends object> {
  Component: ComponentType<P>;
  /** Starts (or reuses) the download. Resolves once the module is ready. */
  preload: () => Promise<void>;
}

/**
 * Like React.lazy, but once preloaded the component renders synchronously.
 *
 * This matters for hydration: the browser entry preloads the current page's
 * chunks before hydrating, so the first client render never suspends and React
 * always reuses the prerendered HTML instead of falling back to a loading state.
 * Before preloading (client navigation, prerendering) it suspends normally.
 */
export function preloadable<P extends object>(load: () => Promise<Module<P>>): PreloadableComponent<P> {
  let promise: TrackedPromise<Module<P>> | undefined;

  const getModule = () => {
    if (!promise) {
      const tracked: TrackedPromise<Module<P>> = load();
      tracked.then(
        (mod) => {
          tracked.status = 'fulfilled';
          tracked.value = mod;
        },
        () => {
          promise = undefined; // allow a retry after a failed network request
        },
      );
      promise = tracked;
    }
    return promise;
  };

  function Preloadable(props: P) {
    const Loaded = use(getModule() as Promise<Module<P>>).default;
    return <Loaded {...props} />;
  }

  return { Component: Preloadable, preload: () => getModule().then(() => undefined) };
}
