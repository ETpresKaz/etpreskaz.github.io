/**
 * Scaffolds a new project:  npm run new:project <slug>
 * Creates src/content/projects/<slug>/ with project.ts and case-study.mdx.
 * The project starts unpublished so it never goes live half-finished.
 */
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const slug = process.argv[2];
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run new:project <slug>   (kebab-case, e.g. "rover-autonomy")');
  process.exit(1);
}

const dir = join('src', 'content', 'projects', slug);
if (existsSync(dir)) {
  console.error(`✗ ${dir} already exists.`);
  process.exit(1);
}
await mkdir(dir, { recursive: true });

const year = new Date().getFullYear();
await writeFile(
  join(dir, 'project.ts'),
  `import { defineProject } from '@/content/define';
// import cover from './cover.jpg';

export default defineProject({
  id: '${slug}',
  slug: '${slug}',
  title: 'TODO: Title',
  subtitle: 'TODO: One-line summary',
  description: 'TODO: Two or three sentences describing the problem and the outcome.',
  category: 'TODO: e.g. Robotics',
  technologies: [],
  year: ${year},
  status: 'in-progress',
  featured: false,
  // Keep unpublished until the case study is ready.
  published: false,
  // role: '',
  // period: '',
  // githubUrl: '',
  // liveUrl: '',
  // coverImage: cover,
  // coverImageAlt: '',
  // demo: { enabled: true, componentId: '${slug}' },
});
`,
);

await writeFile(
  join(dir, 'case-study.mdx'),
  `{/* Case study for ${slug}. Standard Markdown plus <Figure /> and <Demo /> components. */}

## Problem

## Approach

## Results
`,
);

console.log(`✓ Created ${dir}/
  project.ts       — fill in metadata, then set published: true
  case-study.mdx   — write the case study
See docs/CONTENT_GUIDE.md for every option.`);
