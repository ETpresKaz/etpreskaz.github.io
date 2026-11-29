import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';

/**
 * Fades content up as it scrolls into view.
 *
 * Progressive enhancement: the prerendered HTML and first paint always show content.
 * Only elements that start *below* the fold are hidden after hydration, then revealed
 * once. Disabled entirely under prefers-reduced-motion (see global.css).
 */
export function Reveal({
  as: Tag = 'div',
  children,
  className,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<'idle' | 'armed' | 'shown'>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already visible: leave alone

    setState('armed');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('shown');
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={className} data-reveal={state === 'idle' ? undefined : state}>
      {children}
    </Tag>
  );
}
