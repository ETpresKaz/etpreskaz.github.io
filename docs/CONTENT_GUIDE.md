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
| `coverImage`     | Large image for the homepage feature (cropped 3:2), the Work index and the project page.  |
| `intro`          | Longer opening shown under the title on the project page (defaults to `description`, which stays short for index rows). |
| `coverImagePosition` | Focal point when the cover is cropped, e.g. `'30% 40%'`, so the key part stays in frame. |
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

- The homepage is one cobalt line: it drops from the introduction into your portrait (`photo` in `src/content/pages/about.ts`, on the right), then zigzags through the projects listed in `sequence` in `src/content/pages/home.ts`, alternating left, right, left… Reorder that list to reorder the homepage. Published projects left out of it appear as rows underneath.
- Hovering over the portrait (or tapping it on a phone) fades it out to show the About intro and biography from `about.ts`, with a link to the About page. Longer text scrolls inside the frame.
- `order` orders the Work index and the next-project links.
- Until a project has a `coverImage` or `video`, its homepage frame says "Photo to come" (text in `home.ts`). Homepage frames crop to 3:2, so set `coverImagePosition` if the subject sits off-centre.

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
- `layout: 'flow'` lets a demo lay out its own viewport and controls (the Orbital Simulator does this) instead of filling a fixed-ratio stage; `fallbackClassName` sizes the box shown before it loads. When a project's lead media is a demo and it has a `githubUrl`, the page adds **View original project on GitHub** directly below the demo, outside it, so the link survives if the demo fails.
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
| `name`, `shortName`       | `shortName` is the logo ("EK" — the coloured period is added automatically).                  |
| `title`, `description`    | Homepage `<title>` suffix and default meta description.                                   |
| `university`, `degree`    | Used in the footer and structured data.                                                   |
| `location`, `locationShort` | Long and short forms.                                                                   |
| `email`                   | Empty hides every email link. When set, "Let's talk" becomes a `mailto:` link.           |
| `social.github`, `social.linkedin` | Full `https://` URLs. Empty hides them (GitHub also appears in the nav when set). |
| `resume.enabled`, `resume.file` | See below.                                                                          |
| `seo.defaultImage`        | Social preview image in `public/` (1200×630). Currently `og-image.png`.                   |
| `navigation`              | Nav items, in order.                                                                      |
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
   import { PageTitle } from '@/components/layout/PageTitle';
   import { Seo } from '@/lib/seo';

   export default function Research() {
     return (
       <>
         <Seo path="/research/" title="Research" description="…" />
         <PageContainer className="pb-section">
           <PageTitle>Research</PageTitle>
           …
         </PageContainer>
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

**Routing:** paths always end in `/`, because every page is a real `index.html` in a folder. Use the `paths` helpers in `src/lib/paths.ts` and `<Link>` (add `className="link"` for the underlined style) for internal links; they apply the base path automatically. A plain `<a href="/...">` would break on repository-subdirectory hosting.

**SEO:** every page renders exactly one `<Seo>`. Props: `path` (required), `title`, `description`, `image`, `imageAlt`, `type` (`website | article | profile`), `jsonLd`, `noindex`. The build fails if a page forgets it.

---

## 6. Updating the design

| Aspect       | Where                                       | How                                                                                                                                                                    |
| ------------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colours      | `src/styles/tokens.css`                     | Three colours do all the work: warm gray paper `#EAE8E2`, near-black ink `#191919` and cobalt `#2049E8` (the homepage rule, link hover and focus). `muted`, `rule` and `plate` are supporting grays. They become utilities like `text-ink`, `border-rule`, `bg-plate`. Project media supplies every other colour. `tests/contrast.test.ts` fails if a change breaks WCAG AA. |
| Typography   | `tokens.css` → `--font-*`, `--text-*`       | Barlow Condensed (weight 600) for the name and titles, Instrument Sans for everything else. Fluid sizes: `text-title` (page and project titles, 56→96px), `text-h2`, `text-h3`, `text-lead`, `text-body`, `text-small`, `text-meta`. Fonts are imported in `src/main.tsx` and preloaded by `scripts/prerender.mjs`. |
| Spacing      | `tokens.css` → `--spacing-*`                | 4px base. Named tokens: `px-gutter` (page margins), `mt-section`/`my-section` (between major sections). |
| Layout       | `PageContainer`                             | Every page sits in one 1280px frame, so the header, titles, index rows and footer share a left edge. Only the homepage name and featured image break out of it, on purpose. |
| Links        | `.link` in `src/styles/global.css`          | Visible underline that turns cobalt and thickens on hover and focus. Index rows (`IndexRows`) underline their title in cobalt instead. |

**Homepage name.** The name is sized from the frame width so "KAZENSKE" always fits on one line: `.hero` in `global.css` sets `--name-size` from `--name-em` (the measured width of the word in Barlow Condensed 600) and `--step` (how far the surname is offset: 20px on phones, one column on tablets, a quarter of the frame on desktop). Short desktop screens cap the size so the featured image still peeks above the fold. If you change the font, weight or name, re-measure `--name-em`.

Principles that keep the system coherent:

- Flat surfaces, square corners, visible underlines and fine rules. No gradients, shadows, rounded cards, pills or decorative labels.
- Cobalt appears in exactly two roles: the homepage rule and link hover/focus. Don't use it as a fill.
- Generous space around the opening and featured project; tighter rows in indexes. Let the pace change as the page goes on.
