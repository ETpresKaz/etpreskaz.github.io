import { createContext, useContext, useEffect } from 'react';
import { applyHead, resolveHead, type PageMeta, type ResolvedHead } from '@/lib/head';

/** During prerendering, the page's resolved metadata is written here. */
export interface HeadCollector {
  head?: ResolvedHead;
}

export function createHeadCollector(): HeadCollector & { set: (head: ResolvedHead) => void } {
  const collector: HeadCollector & { set: (head: ResolvedHead) => void } = {
    set: (head) => {
      collector.head = head;
    },
  };
  return collector;
}

export const HeadContext = createContext<{ set: (head: ResolvedHead) => void } | null>(null);

/**
 * Declares metadata for the current page. Render exactly one per page.
 * Server: recorded for the static HTML. Browser: applied to document.head.
 */
export function Seo(props: PageMeta) {
  const collector = useContext(HeadContext);
  const head = resolveHead(props);
  collector?.set(head);

  const serialized = JSON.stringify(head);
  useEffect(() => {
    applyHead(JSON.parse(serialized) as ResolvedHead);
  }, [serialized]);

  return null;
}
