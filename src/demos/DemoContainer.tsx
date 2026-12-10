import { Suspense, use, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { LoadingState } from '@/components/ui/LoadingState';
import { useClientValue, usePrefersReducedMotion } from '@/lib/hooks';
import { cn, withBase } from '@/lib/utils';
import { getDemo } from './registry';
import type { DemoDefinition, DemoProps } from './types';

const buttonClass = 'cursor-pointer border border-current bg-paper px-5 py-3 text-small font-medium text-ink hover:text-cobalt';

type DemoModule = { default: ComponentType<DemoProps> };
const moduleCache = new Map<string, Promise<DemoModule>>();

/** One shared download per demo; a failed download is evicted so "Try again" refetches. */
function loadDemo(id: string, def: DemoDefinition): Promise<DemoModule> {
  let promise = moduleCache.get(id);
  if (!promise) {
    promise = def.load();
    promise.catch(() => moduleCache.delete(id));
    moduleCache.set(id, promise);
  }
  return promise;
}

/** Suspends until the demo's code has loaded, then renders it. */
function DemoLoader({ id, def, ...props }: DemoProps & { id: string; def: DemoDefinition }) {
  const Demo = use(loadDemo(id, def)).default;
  return <Demo {...props} />;
}

export interface DemoContainerProps {
  /** ID registered in src/demos/registry.ts. */
  id: string;
  /** Caption shown under the stage. Defaults to the registered description. */
  caption?: string;
  className?: string;
}

/**
 * Hosts an interactive demonstration:
 *  - never rendered on the server (prerendered HTML shows the fallback instead)
 *  - code is fetched only when the stage nears the viewport, or on click
 *  - loading state, error boundary with retry, fullscreen toggle, reduced-motion flag
 */
export function DemoContainer({ id, caption, className }: DemoContainerProps) {
  const def = getDemo(id);
  if (!def) {
    if (import.meta.env.DEV) {
      return (
        <div role="alert" className="border border-ink p-6 text-small">
          Unknown demo “{id}”. Register it in src/demos/registry.ts.
        </div>
      );
    }
    return null;
  }
  return <DemoStage id={id} def={def} caption={caption ?? def.description} className={className} />;
}

function DemoStage({ id, def, caption, className }: { id: string; def: DemoDefinition; caption?: string; className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canFullscreen = useClientValue(() => (def.allowFullscreen ?? true) && Boolean(document.fullscreenEnabled), false);
  const reducedMotion = usePrefersReducedMotion();
  const activation = def.activation ?? 'visible';
  const dark = (def.theme ?? 'dark') === 'dark';

  // Activate when the stage approaches the viewport.
  useEffect(() => {
    if (activation !== 'visible' || active) return;
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setActive(true);
        observer.disconnect();
      }
    }, { rootMargin: '200px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, [activation, active]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stageRef.current?.requestFullscreen();
  }, []);

  const fallback = <DemoFallback def={def} />;

  if (def.layout === 'flow') {
    // The demo lays out its own viewport and controls; the box is only for the fallback.
    const box = (children: ReactNode) => (
      <div
        className={cn('relative w-full overflow-hidden', dark ? 'bg-ink text-paper' : 'bg-plate', def.fallbackClassName)}
        style={def.fallbackClassName ? undefined : { aspectRatio: def.aspectRatio ?? '16 / 9' }}
      >
        {children}
      </div>
    );
    return (
      <figure className={cn('flex flex-col gap-3', className)}>
        <div ref={stageRef} role="region" aria-label={`Interactive demonstration: ${def.title}`}>
          {active ? (
            <ErrorBoundary
              fallback={(_error, reset) =>
                box(
                  <div className="absolute inset-0 flex flex-col items-start justify-end gap-4 p-6">
                    <p role="alert" className="text-small">The demonstration failed to load.</p>
                    <button type="button" onClick={reset} className={buttonClass}>
                      Try again
                    </button>
                  </div>,
                )
              }
            >
              <Suspense fallback={box(<LoadingState label="Loading demonstration" className="absolute inset-0 justify-center px-6" />)}>
                <DemoLoader id={id} def={def} reducedMotion={reducedMotion} isFullscreen={false} />
              </Suspense>
            </ErrorBoundary>
          ) : (
            box(
              <>
                {fallback}
                {activation === 'click' && (
                  <div className="absolute inset-0 flex items-end p-6">
                    <button type="button" onClick={() => setActive(true)} className={buttonClass}>
                      Launch interactive demo
                    </button>
                  </div>
                )}
              </>,
            )
          )}
        </div>
        {caption && <figcaption className="text-small text-muted">{caption}</figcaption>}
      </figure>
    );
  }

  return (
    <figure className={cn('flex flex-col gap-3', className)}>
      <div
        ref={stageRef}
        role="region"
        aria-label={`Interactive demonstration: ${def.title}`}
        className={cn(
          'relative w-full overflow-hidden',
          dark ? 'bg-ink text-paper' : 'bg-plate',
          isFullscreen && 'flex items-center justify-center',
        )}
        style={isFullscreen ? undefined : { aspectRatio: def.aspectRatio ?? '16 / 9' }}
      >
        {active ? (
          <ErrorBoundary
            fallback={(_error, reset) => (
              <div className="absolute inset-0 flex flex-col items-start justify-end gap-4 p-6">
                {fallback}
                <p role="alert" className="text-small">The demonstration failed to load.</p>
                <button type="button" onClick={reset} className={buttonClass}>
                  Try again
                </button>
              </div>
            )}
          >
            <Suspense fallback={<LoadingState label="Loading demonstration" className="absolute inset-0 justify-center px-6" />}>
              <div className="absolute inset-0">
                <DemoLoader id={id} def={def} reducedMotion={reducedMotion} isFullscreen={isFullscreen} />
              </div>
            </Suspense>
          </ErrorBoundary>
        ) : (
          <div className="absolute inset-0">
            {fallback}
            {activation === 'click' && (
              <div className="absolute inset-0 flex items-end p-6">
                <button type="button" onClick={() => setActive(true)} className={buttonClass}>
                  Launch interactive demo
                </button>
              </div>
            )}
          </div>
        )}

        {active && canFullscreen && (
          <button
            type="button"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            onClick={toggleFullscreen}
            className="absolute top-3 right-3 z-10 grid size-10 cursor-pointer place-items-center border border-ink bg-paper text-ink"
          >
            <span aria-hidden="true">{isFullscreen ? '⤡' : '⤢'}</span>
          </button>
        )}
      </div>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="text-small font-medium">{def.title}</span>
        {caption && <span className="text-small text-muted">{caption}</span>}
      </figcaption>
    </figure>
  );
}

function DemoFallback({ def }: { def: DemoDefinition }) {
  const { image, alt, text } = def.fallback ?? {};
  if (image) {
    return <img src={withBase(image)} alt={alt ?? def.title} loading="lazy" className="absolute inset-0 size-full object-cover" />;
  }
  return (
    <div className="absolute inset-0 flex items-start p-6">
      <p className="max-w-[48ch] text-small opacity-80">{text ?? `${def.title} — interactive demonstration (requires JavaScript).`}</p>
    </div>
  );
}
