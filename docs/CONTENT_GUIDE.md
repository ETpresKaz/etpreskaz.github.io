# Content Guide

How to update the site without touching its architecture. Every path below is relative to the repository root.

**Quick map**

| To change…                               | Edit                                         |
| ---------------------------------------- | -------------------------------------------- |
| Name, email, social links, résumé, nav   | `src/config/site.ts`                         |
| Homepage copy (hero, section text)       | `src/content/pages/home.ts`                  |
| About page                               | `src/content/pages/about.ts`                 |
| Projects page / Contact page copy        | `src/content/pages/projects.ts`, `contact.ts` |
| Experience timeline                      | `src/content/experience/entries.ts`          |
| Projects                                 | `src/content/projects/<slug>/`               |
| Interactive demos                        | `src/demos/`                                 |
| Colours, type, spacing, motion           | `src/styles/tokens.css`                      |

Before committing, run `npm run verify`, which validates content, type-checks, lints, tests, builds and checks the output — the same steps CI runs.

---

## 1. Adding a project

### 1.1 Create the folder

```sh
npm run new:project rover-autonomy
```

This creates:

```
src/content/projects/rover-autonomy/
├── project.ts       ← metadata (required)
└── case-study.mdx   ← long-form write-up (optional — delete it if you don't need one)
```

The folder name **is** the URL: `/projects/rover-autonomy/`. Use kebab-case. The scaffold starts with `published: false`, so nothing goes live until you flip it.

You never edit routing, navigation or a registry. The site discovers every `src/content/projects/*/project.ts` at build time, generates its page, adds it to the Projects index, the homepage (if featured), previous/next links and the sitemap.

### 1.2 Fill in `project.ts`

```ts
import { defineProject } from '@/content/define';
import cover from './cover.jpg';

export default defineProject({
  id: 'rover-autonomy',
  slug: 'rover-autonomy',          // must equal the folder name
  title: 'Rover Autonomy Stack',
  subtitle: 'One line shown under the title',
  description: 'Two or three sentences. Used on index pages, the case-study overview and search results.',
  category: 'Robotics',
  technologies: ['C++', 'ROS 2'],
  year: 2027,
  status: 'completed',             // 'completed' | 'in-progress' | 'planned'
  featured: true,
  featuredOrder: 1,
  coverImage: cover,
  coverImageAlt: 'Describe what the image shows',
  published: true,
});
```

**Required fields:** `id`, `slug`, `title`, `subtitle`, `description`, `category`, `technologies` (may be `[]`), `year`, `status`, `featured`.

**Optional fields:**

| Field            | Purpose                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `published`      | `false` hides the project from every page, route and the sitemap. Default `true`.         |
| `order`          | Position in the Projects index (lower first). Default: newest `year` first, then title.   |
| `featuredOrder`  | Position among featured projects on the homepage (lower first).                           |
| `role`, `period` | Shown in the case study's spec sidebar, e.g. `'Lead developer'`, `'Jan – Apr 2027'`.      |
| `githubUrl`, `liveUrl` | Absolute `https://` URLs, shown as "Source code" / "Visit deployment".              |
| `coverImage`     | Large image for the homepage showcase and case-study hero.                                |
| `thumbnail`      | Smaller image for listings (falls back to `coverImage`).                                  |
| `coverImageAlt`  | **Required whenever an image is set.**                                                    |
| `video`          | `{ src, poster?, description, captions? }`: hero video. `captions` is a `.vtt` file; include one for any video with speech. |
| `demo`           | `{ enabled: true, componentId: 'my-demo' }`: interactive demo from the registry (section 2). |
| `heroMedia`      | Force the hero: `'image' \| 'video' \| 'demo'`. Default: demo → video → cover image.        |

**Validation.** Content is checked every time the site loads. A typo'd field name, a missing required field, a bad URL, an unregistered demo, a slug that doesn't match its folder, duplicate IDs or missing alt text all produce a readable error that names the file and field. You'll see it in the dev-server overlay, and `npm run build` fails, so broken content can't deploy. Run `npm run validate` to check content alone.

### 1.3 Add images

**Recommended: keep images next to the project and import them.**

```
src/content/projects/rover-autonomy/cover.jpg
```

```ts
import cover from './cover.jpg';
// …
coverImage: cover,
```

Imported images get content-hashed filenames (long-term caching) and the correct base path automatically. Vite also reports a missing file at build time.

**Alternative: `public/`.** Put files in `public/images/projects/<slug>/` and reference them by path (`coverImage: '/images/projects/rover-autonomy/cover.jpg'`). Paths are resolved against the base path for you. Use this for very large media you don't want processed.

Guidelines: export cover images at 2400px wide (16:10 is how showcases frame them), compress them (WebP or quality-80 JPEG), and keep them under ~400 KB. Frames have fixed aspect ratios, so images never cause layout shift.

### 1.4 Write the case study (`case-study.mdx`)

Standard Markdown, plus GitHub-flavoured tables, plus components:

````mdx
import diagram from './architecture.png';

## Problem

Paragraphs, **bold**, [links](/about/) and `inline code`.

- Lists
- Work

| Sensor | Rate   |
| ------ | ------ |
| IMU    | 200 Hz |

```cpp
int main() { return 0; }
```

<Figure src={diagram} alt="System architecture" caption="Fig. 1 — Data flow." ratio="4 / 3" wide />

<Demo id="rover-sim" caption="Drag to reposition the goal." />
````

- Start sections at `##`. The page title is the `<h1>`, and "Overview" is generated from `description`.
- `<Figure>` takes `src`, `alt`, `caption?`, `ratio?` (default `'16 / 9'`) and `wide?` (bleeds past the text column on desktop).
- `<Demo>` embeds any registered demo inline (section 2).
- Plain Markdown images (`![alt](./img.png)`) work too, at their natural ratio.
- Any React component can be imported and used directly in MDX.
- Styling lives in `src/components/content/RichTextContent.tsx` (the `mdxComponents` map).

The case study is code-split: it downloads only on its own page.

### 1.5 Featured projects and ordering

- `featured: true` puts the project in homepage **Selected Work** as a full-width showcase. Showcases alternate image left/right.
- `featuredOrder` orders featured projects; `order` orders the full index.
- Project numbers ("01", "02"…) come from index position, so they update automatically.
- If projects exist but none is featured, the homepage keeps its designed empty state with a link to the index.

### 1.6 Publish / unpublish

Set `published: true` or `false`. Unpublished projects are excluded from every page, the homepage, previous/next links, generated routes and the sitemap. Their files stay in the repo.

---

## 2. Adding an interactive demonstration

### 2.1 Where demos live

```
src/demos/
├── registry.ts          ← register demos here
├── DemoContainer.tsx    ← loading, errors, fullscreen (don't edit per demo)
├── types.ts
└── rover-sim/
    └── RoverSim.tsx     ← your demo component (default export)
```

A demo is a React component that receives `DemoProps`:

```tsx
import type { DemoProps } from '../types';

export default function RoverSim({ reducedMotion, isFullscreen }: DemoProps) {
  // Fill the parent: it is absolutely positioned with a fixed aspect ratio.
  return <canvas className="size-full" />;
}
```

- `reducedMotion`: the visitor prefers reduced motion. Pause autoplay, skip easing, or render a static frame.
- `isFullscreen`: the stage is fullscreen. Re-measure the canvas if needed.

### 2.2 Register it

```ts
// src/demos/registry.ts
export const demoRegistry: Record<string, DemoDefinition> = {
  'rover-sim': {
    title: 'Rover path-planning simulator',
    description: 'A* over a live occupancy grid.',
    load: () => import('./rover-sim/RoverSim'),
    aspectRatio: '16 / 9',          // default
    activation: 'click',            // 'visible' (default) or 'click'
    theme: 'dark',                  // stage background: 'dark' (default) or 'light'
    allowFullscreen: true,          // default
    fallback: {
      image: '/images/projects/rover/sim-still.jpg',
      alt: 'Rover simulator showing a planned path',
      text: 'Interactive simulator — requires JavaScript.',
    },
  },
};
```

### 2.3 Attach it to a project

```ts
demo: { enabled: true, componentId: 'rover-sim' },
```

It becomes the case-study hero, unless `heroMedia` says otherwise. To place it inside the write-up instead, use `<Demo id="rover-sim" />` in the MDX. Validation fails the build if a project references an ID that isn't registered.

### 2.4 How lazy loading works

- `load` is a dynamic `import()`, so the demo and all of its dependencies become a separate chunk. Nothing downloads on other pages, or on the demo's own page before it's needed.
- Demos never run during prerendering. The static HTML shows the `fallback` image or text, which is also what visitors without JavaScript see.
- `activation: 'visible'` starts loading when the stage comes within 200px of the viewport. `'click'` shows a **Launch interactive demo** button first; use it for heavy WebGL scenes.

### 2.5 Loading and failure states

`DemoContainer` already provides:

- a loading indicator while the chunk downloads;
- an error boundary: if the demo throws or its chunk fails to load, the fallback shows with a **Try again** button, and the rest of the page is unaffected;
- a fullscreen toggle (where the browser supports it);
- an accessible region label ("Interactive demonstration: <title>") and a caption.

For interaction instructions, put them in the demo or in `caption`. If the demo conveys information visually, describe that information in the case-study text too.

### 2.6 Adding heavy dependencies (Three.js, physics, etc.)

Install them only when a demo needs them, and import them **only from inside the demo's folder**:

```sh
npm install three @react-three/fiber @react-three/drei
```

Because the demo is reached only through `load: () => import(...)`, Vite keeps those libraries in the demo's chunk. Importing them anywhere else, such as a shared component, would pull them into every page. After adding one, run `npm run build:client` and check that the large chunk is named after your demo, not `index-*.js`.

---

## 3. Editing personal information

All in **`src/config/site.ts`**:

| Field                     | Notes                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| `name`, `shortName`       | `shortName` is the logo ("EK" — the rust period is added automatically).                  |
| `title`, `description`    | Homepage `<title>` suffix and default meta description.                                   |
| `university`, `degree`    | Used in the footer and structured data.                                                   |
| `location`, `locationShort` | Long and short forms.                                                                   |
| `email`                   | Empty hides every email link. When set, "Let's talk" becomes a `mailto:` link.           |
| `social.github`, `social.linkedin` | Full `https://` URLs. Empty hides them (GitHub also appears in the nav when set). |
| `resume.enabled`, `resume.file` | See below.                                                                          |
| `seo.defaultImage`        | Social preview image in `public/` (1200×630). Currently `og-image.png`.                   |
| `navigation`              | Nav items, in order.                                                                      |
| `heroMeta`                | Label/value row under the hero. Add `{ label: 'Currently', value: '…' }` for temporary status, and remove it when it's out of date. |
| `url`                     | Site URL for canonical tags and the sitemap. Set automatically in CI (section 7).         |

**Biography and interests:** `src/content/pages/about.ts` (`intro`, `biography`, `interests`, `currentFocus`, `personal`). Empty arrays hide their sections. Education on the About page comes from the experience timeline.

**Portrait:** add the image (e.g. `src/assets/portrait.jpg`) and set `photo: { src: portrait, alt: '…' }` in `about.ts`, after adding `import portrait from '@/assets/portrait.jpg'` at the top. The layout switches to two columns automatically.

**Résumé:** put the PDF at **`public/resume.pdf`**. Download links appear on About, Experience, Contact and in the footer, but only if the file exists at build time. Delete the file, or set `resume.enabled: false`, to hide them. No broken links are possible.

---

## 4. Adding experience

Edit **`src/content/experience/entries.ts`**:

```ts
{
  id: 'acme-swe-intern-2027',          // unique
  type: 'internship',                  // education | internship | research | employment | organization | award
  organization: 'Acme Robotics',
  role: 'Software Engineering Intern',
  start: '2027-05',                    // 'YYYY' or 'YYYY-MM'
  end: '2027-08',                      // same format; null or omitted = "Present"
  location: 'Pittsburgh, PA',          // optional
  description: 'One-paragraph summary.',            // optional
  link: 'https://example.com',                      // optional, absolute URL
  accomplishments: ['Shipped X', 'Reduced Y by Z'], // optional
},
```

- Order doesn't matter: ongoing entries come first, then by most recent start.
- Awards: give a `start` date only. They show a single date, never "Present".
- The homepage shows the three most recent entries in compact form (no description or accomplishments).
- Dates render as `2026–Present` or `Aug 2026 – May 2027`.

---

## 5. Adding a new page

1. Create `src/pages/Research.tsx`:

   ```tsx
   import { PageContainer } from '@/components/layout/PageContainer';
   import { PageHeader } from '@/components/layout/PageHeader';
   import { Seo } from '@/lib/seo';

   export default function Research() {
     return (
       <>
         <Seo path="/research/" title="Research" description="…" />
         <PageHeader eyebrow="Research" title="Research." intro="…" />
         <PageContainer className="py-stack">…</PageContainer>
       </>
     );
   }
   ```

2. Register it in `src/routes.tsx`:

   ```ts
   { pattern: '/research', page: 'Research', load: () => import('@/pages/Research'), staticPaths: () => ['/research/'] },
   ```

   `page` must match the filename. It's used to preload the page's code.

3. Optionally add `{ label: 'Research', href: '/research/' }` to `navigation` in `site.ts`.

That's all. The page is code-split, prerendered to `dist/research/index.html`, added to the sitemap, and its `<Seo>` metadata ends up in the static HTML.

**Routing:** paths always end in `/`, because every page is a real `index.html` in a folder. Use the `paths` helpers in `src/lib/paths.ts` and `<Link>` / `TextLink` / `Button` for internal links; they apply the base path automatically. A plain `<a href="/...">` would break on repository-subdirectory hosting.

**SEO:** every page renders exactly one `<Seo>`. Props: `path` (required), `title`, `description`, `image`, `imageAlt`, `type` (`website | article | profile`), `jsonLd`, `noindex`. The build fails if a page forgets it.

---

## 6. Updating the design

| Aspect       | Where                                       | How                                                                                                                                                                    |
| ------------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colours      | `src/styles/tokens.css`                     | Change a `--palette-*` value to restyle everywhere. Semantic tokens (`--color-ink`, `--color-accent`…) map palette to role and become Tailwind utilities (`text-ink`, `bg-accent`). `.theme-dark` / `.theme-charcoal` remap them for dark sections. `tests/contrast.test.ts` fails if a change breaks WCAG AA, so add new pairings there. |
| Typography   | `tokens.css` → `--font-*`, `--text-*`       | Fluid `clamp()` sizes with paired line-height and letter-spacing (`text-display`, `text-h1`…`text-micro`). Fonts are self-hosted via Fontsource, imported in `src/main.tsx`; preloads are added by `scripts/prerender.mjs`. |
| Spacing      | `tokens.css` → `--spacing-*`                | 4px base used on an 8px rhythm (`p-2`=8px, `p-4`=16px…). Named tokens: `px-gutter` (page margins), `py-section` (between sections), `py-stack` (between blocks). Avoid naming a token after an existing utility (e.g. `block`), because Tailwind generates `inline-<name>` sizing classes from spacing names. |
| Layout widths | `tokens.css` → `--container-*`             | `reading` 720, `content` 1280, `wide` 1440. Used by `PageContainer size="…"`.                                                                                         |
| Radius       | `tokens.css` → `--radius-*`                 | `sm` 2px, `md` 4px, `lg` 8px.                                                                                                                                          |
| Components   | `src/components/{layout,ui,content,projects}` | Each component styles itself with token utilities. There are no hard-coded colours.                                                                                   |
| Animation    | `tokens.css` → `--animate-*`, keyframes; `src/lib/motion.ts`; `src/styles/global.css` | CSS handles entrances (`animate-lift`, `animate-fade`, `animate-draw`) and hover underlines. `motionConfig` sets durations for Motion (used only by the mobile menu). `<Reveal>` handles scroll reveals. `prefers-reduced-motion` disables all of it globally. |

**Homepage dot field.** The static rust "shader" at the top of the homepage is `public/hero-field.svg`, generated by `scripts/generate-hero-field.mjs`. It runs automatically before `dev` and `build`. Its colours come from the `--palette-rust*` tokens, so a palette change updates it too. To change the pattern, edit the constants at the top of the script: `SEED` picks a different arrangement, `COLS`/`ROWS`/`PITCH`/`DOT` set the grid, `levels` sets cluster density, and the `weight`/`headline` terms keep the area behind the headline clear. Placement is set by the `HeroShader` classes in `src/pages/Home.tsx` (a band above the headline on phones and tablets, wrapping around it on desktop). It is deliberately never animated.

Principles that keep the system coherent:

- Rust (`accent`) is an accent: active states, rules, the signature period, primary CTA. Use `text-accent-ink` for small rust text (the base rust fails AA at small sizes).
- Large headings are uppercase Space Grotesk, labels are IBM Plex Mono via `.label`, and body text is Inter.
- Headlines animate with transform only (`animate-lift`), never opacity, so the largest text paints immediately.
