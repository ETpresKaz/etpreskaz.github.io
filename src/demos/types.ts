import type { ComponentType } from 'react';

/** Props every demonstration component receives from DemoContainer. */
export interface DemoProps {
  /** True when the visitor prefers reduced motion — pause or simplify animation. */
  reducedMotion: boolean;
  /** True while the demo container is in fullscreen mode. */
  isFullscreen: boolean;
}

export interface DemoDefinition {
  title: string;
  description?: string;
  /**
   * Dynamic import of the demo component. Its dependencies (e.g. three.js) are
   * split into a separate chunk that only loads when the demo is shown.
   */
  load: () => Promise<{ default: ComponentType<DemoProps> }>;
  /** CSS aspect-ratio of the stage. Default '16 / 9'. */
  aspectRatio?: string;
  /**
   * 'stage' (default): the demo fills a fixed-ratio box.
   * 'flow': the demo lays itself out (e.g. a viewport with controls underneath);
   * the fixed-ratio box is used only for the fallback.
   */
  layout?: 'stage' | 'flow';
  /** Extra classes for the fallback box in 'flow' layout (e.g. responsive aspect ratios). */
  fallbackClassName?: string;
  /**
   * 'visible' (default): load when scrolled near the viewport.
   * 'click': show a launch button first — best for heavy WebGL scenes.
   */
  activation?: 'visible' | 'click';
  /** Show a fullscreen toggle. Default true. */
  allowFullscreen?: boolean;
  /** Stage background. Default 'dark'. */
  theme?: 'dark' | 'light';
  /** Shown before the demo loads, if it fails, and to visitors without JavaScript. */
  fallback?: {
    /** Image path inside /public or an imported asset. */
    image?: string;
    alt?: string;
    text?: string;
  };
}
