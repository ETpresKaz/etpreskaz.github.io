# Projects

Each project lives in its own folder here. The folder name is the project's URL slug.

```
src/content/projects/
└── my-project/
    ├── project.ts       ← metadata (required)
    ├── case-study.mdx   ← long-form write-up (optional)
    └── cover.jpg        ← images, imported from project.ts or the MDX file
```

Scaffold a new one with:

```sh
npm run new:project my-project
```

Projects are discovered automatically — no routing, navigation or registry changes needed.
See `docs/CONTENT_GUIDE.md` for every field and option.
