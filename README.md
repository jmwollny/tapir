# tapir.me.uk

Jonathan's Tech Blog, built with SvelteKit and hosted on Cloudflare (Workers static assets, free plan).

- Posts are Markdown files in `src/content/posts/`, pages in `src/content/pages/`.
- Everything is prerendered to static HTML in `build/`; code is highlighted with Shiki at build time.
- Search is [Pagefind](https://pagefind.app), indexed after each build.
- Comments are [giscus](https://giscus.app) (GitHub Discussions on this repo).
- `worker/index.ts` 301-redirects old WordPress URLs (`/?p=123`, `/?page_id=`, `/?cat=`, `/?tag=`, `/?feed=`) using `worker/redirects.json`.

## Develop

```sh
nvm use          # Node 24 (see .nvmrc)
npm install
npm run dev      # http://localhost:5173
npm run build    # static site + search index in ./build
npx wrangler dev # serve ./build through the redirect Worker, like production
```

## Write a post

Create `src/content/posts/my-new-post.md`:

```md
---
title: My new post
date: 2026-12-01
tags: [React, Tutorial]
excerpt: Optional one-line summary (otherwise the first paragraph is used).
---

Post body in Markdown. Fenced code blocks get syntax highlighting.
```

Images go in `static/images/<year>/<month>/` and are referenced as `/images/2026/11/name.png`. Old WordPress image links (`/wp-content/uploads/...`) redirect there. Add `draft: true` to hide a post, or keep work in progress in `drafts/` (gitignored, never published).

## Import from WordPress

```sh
npm run import:wp -- path/to/export.xml --uploads path/to/wp-content/uploads
# or fetch images from the live site instead:
npm run import:wp -- path/to/export.xml --download
```
