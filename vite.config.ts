/// <reference types="vitest/config" />
import { existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import mdx from '@mdx-js/rollup';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import remarkGfm from 'remark-gfm';
import { defineConfig } from 'vite';

/**
 * BASE_PATH controls where the site is hosted:
 *   "/"          → user/organization site or custom domain (default)
 *   "/my-repo/"  → project site at https://<user>.github.io/my-repo/
 * The GitHub Actions workflow sets this automatically from the Pages config.
 */
function normalizeBase(raw: string | undefined): string {
  if (!raw || raw.trim() === '' || raw.trim() === '/') return '/';
  let base = raw.trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

/** Top-level files in /public, so components can avoid linking to files that don't exist (e.g. resume.pdf). */
function listPublicFiles(): string[] {
  const dir = fileURLToPath(new URL('./public', import.meta.url));
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => statSync(`${dir}/${name}`).isFile());
}

export default defineConfig({
  base: normalizeBase(process.env.BASE_PATH),
  plugins: [
    { enforce: 'pre', ...mdx({ remarkPlugins: [remarkGfm] }) },
    react({ include: /\.(mdx|[jt]sx?)$/ }),
    tailwindcss(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  define: {
    __PUBLIC_FILES__: JSON.stringify(listPublicFiles()),
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  build: {
    target: 'es2022',
    manifest: true,
    cssCodeSplit: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    css: false,
  },
});
