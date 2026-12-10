# Ethan Kazenske — Portfolio

A statically generated engineering portfolio built with React, TypeScript, Vite, Tailwind CSS and MDX, and deployed to GitHub Pages.

- **Editing your text:** start with [`EDIT_CONTENT.md`](EDIT_CONTENT.md): where your bio, projects and homepage copy live.
- **Content guide:** [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md) covers adding projects, demos, experience and pages, and changing the design.
- **Stack:** React 19 · React Router 7 · Vite 8 · Tailwind CSS 4 · MDX 3 · Vitest.

## Requirements

Node.js 22.12+ (CI uses the version in `.nvmrc`) and npm.

## Commands

| Command                       | What it does                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------- |
| `npm install`                 | Install dependencies.                                                            |
| `npm run dev`                 | Dev server at http://localhost:5173 with hot reload and content-error overlay.   |
| `npm run build`               | Production build into `dist/`: client bundle → server bundle → static HTML for every route, `404.html`, `sitemap.xml`, `robots.txt`. |
| `npm run preview`             | Serve `dist/` locally.                                                           |
| `npm run validate`            | Validate content (projects, experience, demo registry).                         |
| `npm run typecheck`           | TypeScript.                                                                      |
| `npm run lint`                | ESLint (TypeScript, React Hooks, jsx-a11y).                                      |
| `npm test`                    | Vitest suite.                                                                    |
| `npm run verify`              | Everything above, plus a check of the built HTML. Run before pushing.            |
| `npm run new:project <slug>`  | Scaffold `src/content/projects/<slug>/`.                                         |

## How it works

```
src/
├── config/site.ts         Personal details, links, nav, résumé, SEO defaults
├── content/               All editable content (no layout code)
│   ├── projects/<slug>/   project.ts + case-study.mdx + images  (auto-discovered)
│   ├── experience/        Timeline entries
│   └── pages/             Page copy
├── demos/                 Interactive demo registry + lazy-loading container
├── components/            layout/ · ui/ · content/ · projects/
├── pages/                 One component per route (code-split)
├── lib/                   Content loader + validation, SEO/head, paths, hooks
├── styles/                tokens.css (design tokens) · global.css
├── routes.tsx             Route table and static-path generation
├── main.tsx               Browser entry (hydrates prerendered HTML)
└── entry-server.tsx       Prerender entry (build-time only)
scripts/
├── prerender.mjs          Writes dist/<route>/index.html, 404.html, sitemap, robots
├── verify-dist.mjs        Post-build smoke test
└── new-project.mjs        Project scaffolder
```

**Static generation, not an SPA fallback.** Every route, including each project, is rendered at build time to its own `index.html` with complete content and metadata. Visiting or refreshing any URL serves real HTML, crawlers see full content without running JavaScript, and React then hydrates the page for client-side navigation. Unknown URLs get GitHub Pages' `404.html`, which is the prerendered not-found page.

**Performance.** Each page and case study is its own chunk and is preloaded via `<link rel="modulepreload">` in its HTML. Fonts are self-hosted (latin subsets, Barlow Condensed and Instrument Sans preloaded). Heavy demo libraries are only ever loaded by the demo that needs them.

**Content safety.** Content is validated on load. Errors name the file and field, show in the dev overlay, and fail the build. With zero projects the site builds and renders designed empty states.

## Deploying to GitHub Pages

Deployment is automated by `.github/workflows/deploy.yml`. This site lives on the **`portfolio`** branch of [`ETpresKaz/etpreskaz.github.io`](https://github.com/ETpresKaz/etpreskaz.github.io) (the `main` branch holds the older Jekyll blog). Every push to `portfolio` validates content, type-checks, lints, tests, builds, verifies the output and deploys. Pull requests into `portfolio` run the same checks without deploying.

One-time setup to switch the live site to this branch:

1. **Settings → Environments → `github-pages` → Deployment branches and tags**: add `portfolio` (by default only the default branch may deploy).
2. Optionally make `portfolio` the default branch (**Settings → General → Default branch**) and disable the Jekyll workflow on `main`, so a push to `main` doesn't redeploy the old site over this one.
3. **Settings → Pages → Source** must be **GitHub Actions** (already the case). Run the workflow from **Actions → Deploy to GitHub Pages → Run workflow** on `portfolio`, or push to it.

**Hosting location is detected automatically.** The workflow reads the Pages configuration and passes the base path and public URL to the build:

| Repository name             | URL                                   | Base path   |
| --------------------------- | ------------------------------------- | ----------- |
| `<user>.github.io`          | `https://<user>.github.io/`           | `/`         |
| any other, e.g. `portfolio` | `https://<user>.github.io/portfolio/` | `/portfolio/` |
| any, with a custom domain   | `https://yourdomain.com/`             | `/`         |

To build a specific configuration locally:

```sh
BASE_PATH=/portfolio/ VITE_SITE_URL=https://<user>.github.io/portfolio npm run build
```

Without `VITE_SITE_URL`, local builds omit canonical URLs and the sitemap, and print a warning. CI always sets it.

## Custom domain

The site is served at `ethankazenske.com`. `public/CNAME` is copied into the build for reference, but with Actions-based deployment GitHub uses the custom domain stored in **Settings → Pages**.

1. **Add the domain in GitHub:** Settings → Pages → Custom domain → enter `example.com` (or `www.example.com`) → Save.
2. **Configure DNS at your registrar:**
   - Apex domain (`example.com`): four `A` records pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. Optionally also add `AAAA` records for `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
   - `www` subdomain: a `CNAME` record from `www` to `<user>.github.io`.
   - Using both? Configure both, and set the one you prefer as the custom domain in GitHub; it redirects the other.
   - Recommended: verify the domain under your GitHub account (Settings → Pages → Verified domains) to prevent takeover.
3. **Enable HTTPS:** once DNS propagates and GitHub issues the certificate (minutes to a few hours), tick **Enforce HTTPS** in Settings → Pages.
4. **Canonical URLs:** re-run the workflow (Actions → Deploy to GitHub Pages → Run workflow, or push a commit). `configure-pages` now reports the custom domain, so canonical tags, Open Graph URLs and the sitemap all use it.
5. **Optional:** to pin the canonical domain regardless of Pages settings, replace the `url:` line in `src/config/site.ts` with your literal URL, e.g. `url: 'https://example.com'`.

## Remaining configuration

These values are intentionally empty until supplied. Their UI is hidden until set:

- `email` in `src/config/site.ts`: makes "Let's talk" a mailto link and adds email to the contact list.
- `public/resume.pdf`: add the file to show résumé download links.
- Optional portrait: `photo` in `src/content/pages/about.ts`.
