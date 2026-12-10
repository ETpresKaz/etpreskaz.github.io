# Editing your site — start here

Everything you write lives in **`src/content/`** (plus a few personal details in `src/config/site.ts`).
You never need to touch layout code to change text.

Run `npm run dev` and open http://localhost:5173. Every save updates the page instantly.

## 1. Your bio → `src/content/pages/about.ts`

| Field          | What it is                                                       |
| -------------- | ---------------------------------------------------------------- |
| `intro`        | One or two sentences. Shown big on About and on the homepage.    |
| `biography`    | More paragraphs, one string each.                                |
| `interests`    | Short phrases, listed beside the bio on About.                   |
| `currentFocus` | `{ title, description }` pairs for "Currently focused on".       |
| `personal`     | Optional "Outside engineering" paragraphs. Leave `[]` to hide.   |
| `photo`        | Optional portrait (see the comment in the file).                 |

## 2. Projects → `src/content/projects/<name>/`

Four projects are published, in this order: FriendHand (featured on the homepage), Orbital Simulator, NASA SUITS, Checkpoint.

```
src/content/projects/checkpoint/
src/content/projects/friendhand/
src/content/projects/orbital-simulator/
src/content/projects/nasa-suits/
```

Each folder has two files:

- **`project.ts`**: the summary. `description` is the one sentence shown in the index rows; `intro` (optional) replaces it under the title on the project page. Add `role`, `technologies`, `githubUrl`/`liveUrl` when you have them; they appear on the project page automatically. `featured: true` puts a project in the big slot under your name; `order` sets the order everywhere.
- **`case-study.mdx`**: the write-up. It currently holds a commented-out outline, so nothing shows yet. Remove the `{/*` and `*/}` markers and write in plain Markdown. `<Figure>` adds a captioned image; wrap two or three in `<Figures>` to show them side by side (prototype stages, screens in order).

The site refuses to build a published project that still has a `TODO` in it, so a half-finished project can't go live by accident.

To add another project: `npm run new:project my-project-name`.

Images: put `cover.jpg` in the project folder, then uncomment `import cover from './cover.jpg'`, `coverImage: cover` and `coverImageAlt: '…'`. The homepage crops the featured cover to 3:2. If the important part (the gripper, say) gets cut off, set `coverImagePosition: '30% 40%'` (horizontal then vertical). A short clip works too: `video: { src, poster, description }` plays in place.

## 3. Homepage words → `src/content/pages/home.ts`

The two lines of your name, the short introduction beside the surname, and the featured link label.

## 4. Experience → `src/content/experience/entries.ts`

Jobs, research, clubs and awards. Copy the Purdue entry and change it.

## 5. Contact details → `src/config/site.ts`

`email`, GitHub and LinkedIn links, and the three header links (`navigation`). Adding an `email` also adds it to Contact and the homepage. To add a résumé, drop `resume.pdf` into `public/`; a link appears on Experience and About.

---

Before pushing, run `npm run verify` (the same checks GitHub runs). Full reference: [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md).
