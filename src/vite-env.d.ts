/// <reference types="vite/client" />

/** Top-level filenames present in /public at build time (see vite.config.ts). */
declare const __PUBLIC_FILES__: string[];
/** Year the site was built — used for the copyright line so server and client markup always match. */
declare const __BUILD_YEAR__: number;

interface ImportMetaEnv {
  /** Absolute site URL including any base path, e.g. https://example.com or https://user.github.io/repo */
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
