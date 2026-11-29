# tapir.me.uk — Jonathan's Tech Blog

Static SvelteKit blog replacing a WordPress site on Bluehost. Hosted free on Cloudflare (Workers static assets). Domain registered at 123-reg; DNS moves to Cloudflare by changing nameservers. GitHub: `jmwollny/tapir` (public, so giscus works).

## Commands

```sh
nvm use                 # Node 24 — required. SvelteKit 3 needs Node >= 22.17; the system default is 20.
npm run dev             # http://localhost:5173 (search is unavailable in dev)
npm run build           # vite build + pagefind index -> ./build
npx svelte-check --tsconfig ./tsconfig.json   # must report 0 errors and 0 warnings
npx wrangler dev        # serve ./build through the redirect Worker, as in production
npm run import:wp -- wp-export/<file>.xml --uploads wp-export/uploads   # or --download
```

Run `nvm use` (or `source ~/.nvm/nvm.sh && nvm use`) in every shell before npm commands.

## Architecture

- **Everything is prerendered** (`prerender = true` in `src/routes/+layout.ts`, `adapter-static`, `strict: true`). There is no server runtime. Any new `+server.ts` needs its own `export const prerender = true`, and dynamic routes need `entries`.
- **Content** lives in `src/content/posts/*.md` and `src/content/pages/*.md`, loaded with `import.meta.glob` in `src/lib/content.ts`. Markdown is rendered at build time by `src/lib/markdown.ts` (marked + Shiki dual themes). Post HTML is output with `{@html}`.
- **Drafts:** unpublished posts live in `drafts/`, which is gitignored because the repo is public. To publish one, move it into `src/content/posts/` and remove `draft: true`.
- **Topics:** posts use one tidy set of topics (JavaScript, Node.js, APIs, GraphQL, Raspberry Pi, Weather station, Tutorial…). WordPress categories and tags were merged via `TOPICS` in `scripts/wp-import.mjs`. Reuse an existing topic name exactly (case matters for display) before inventing a new one.
- **Frontmatter:** `title`, `date`, `tags[]`, plus optional `excerpt`, `updated`, `draft`, and `wpId` (the original WordPress ID, kept for redirects). The slug is the filename.
- **Routes:** `/` and `/page/[n]` (full posts, newest first, `POSTS_PER_PAGE` = 5), `/blog/[slug]`, `/tags`, `/tags/[tag]`, `/[page]` (pages such as `/about`), `/search?q=` (Pagefind UI, loaded at runtime and driven by the sidebar search box; its own input is hidden), `/rss.xml`, `/sitemap.xml`.
- **Old URLs:** WordPress used plain permalinks (`/?p=464`, `/?page_id=12`, `/?cat=38`, `/?tag=x`, `/?feed=rss2`, `/?paged=2` → `/page/2`, `/?s=` → `/search?q=`). `worker/index.ts` runs before every request (`run_worker_first` in `wrangler.jsonc`) and 301s these using `worker/redirects.json`, which the import script generates.
- **Images:** all images live in `static/images/<year>/<month>/` and are referenced as `/images/...`. The old WordPress paths `/wp-content/uploads/...` 301 to `/images/...` in the Worker, so never rename or remove an image there (only add). Put new post images in the folder for the post's year and month, resized to about 1024px wide, with alt text.
- **Search:** Pagefind indexes only elements marked `data-pagefind-body`. Put that attribute on every new content template.
- **Comments:** giscus, configured in `src/lib/config.ts` (Discussions category "Announcements", mapped by pathname).

## Code conventions

- Svelte 5 runes only (`$props`, `$state`, `$derived`, `$effect`). Do not use `export let` or stores.
- SvelteKit 3: plugin config is in `vite.config.ts` (there is no `svelte.config.js`). Use `$app/state`, not `$app/stores`.
- Import from `src/lib` through the `#lib` subpath import **with the file extension**: `#lib/content.ts`, `#lib/components/PostList.svelte`. Without the extension, svelte-check fails.
- Keep site-wide values (title, URLs, giscus IDs) in `src/lib/config.ts` rather than hard-coding them.
- WordPress export/backup files live in `wp-export/`, which is gitignored. Never commit them.
- Before implementing a new feature, scan code for unused CSS selectors.

## Design system

Load the `frontend-design` skill before any visual or UI change, and keep to the system below. The goal is a distinct identity, not a template. New UI should look like it belongs here, not like a generic blog theme.

**Concept: the tapir's coat.** A tapir is dark at both ends with a pale saddle in the middle. That two-tone split is the brand's one bold move. It appears in the 20×12 pixel-art tapir icon (`Wordmark.svelte`, colours `--ink` / `--tapir-saddle`; the favicon uses the same sprite), and in the `--saddle` rule under each post header. The 404 page shows a large 40×23 pixel-art tapir under a cobalt question mark (`LostTapir.svelte`, same token colours; the eye blinks, which is off under reduced motion). The circuit-board banner photo (carried over from the WordPress site at the owner's request) is the visual centrepiece. Keep everything else quiet and don't add further decorative elements.

**Colour.** Tokens are in `src/app.css`, and every colour must come from a token. Dark mode swaps values through `prefers-color-scheme`. Always check both modes.

| Token | Light | Role |
|---|---|---|
| `--ink` | `#1e2533` | Text, wordmark, active nav (a slate ink, not near-black) |
| `--paper` | `#fafbfc` | Page background (cool, never cream) |
| `--saddle` / `--saddle-strong` | `#e6eaf1` / `#cfd6e3` | Post header band, tag pills, link hover underline |
| `--link` | `#2445c7` | Links, the only saturated colour on the page |
| `--focus` | `#e3a21a` | Keyboard focus ring only |
| `--muted`, `--rule`, `--code-bg` | | Secondary text, hairlines, code surfaces |

**Type.** All fonts are self-hosted via `@fontsource-variable`, with no Google Fonts requests.
- **Schibsted Grotesk** (`--font-ui`): headings, nav, dates and UI. Headlines are heavy (750–800), with tight negative tracking and `text-wrap: balance`. Large headlines are the main type moment.
- **Newsreader** (`--font-body`): long-form reading at about 19px with line-height 1.65.
- **JetBrains Mono** (`--font-code`): real code only. Never use it for labels or metadata.

**Layout (owner's preference: keep the classic blog layout of the old WordPress site).**
- Header: tapir mark, site title and tagline, then nav (Home, Topics, About). Search is a box, not a nav tab.
- Banner: `/images/2020/04/cropped-tech-1-scaled-5.jpg` under the header, full shell width, `object-fit: cover`.
- Body: a 68rem shell with a main column and a 17rem right sidebar. The sidebar has the search box (sticky on desktop) and Recent posts (the latest 5). Every page uses this layout (`src/routes/+layout.svelte`).
- Topics (`/tags`): a d3 word cloud (`TagCloud.svelte`, d3-cloud 2 + d3-selection/transition/scale, laid out in the browser with a fixed seed). Word size = post count (sqrt scale); colours stay in text inks (`--ink` for multi-post topics, `--muted` for single-post, `--link` on hover). Only single-post topics may rotate 90°. Each word is a link labelled with its count; the plain list is the no-JS fallback (hidden via `html.js`).
- Home: **full posts** newest first (`HomeListing.svelte` + `PostFull.svelte`), 5 per page, with Older/Newer links. Each title has up/down arrows (previous/next post; the last goes to `#more-posts` when there are older pages; with nothing further in a direction the arrow is shown disabled), and J/K keyboard shortcuts do the same (ignored while typing). A floating Back to top button (`BackToTop.svelte`) appears after scrolling on every page. Jumps are plain anchor links; smooth scrolling respects `prefers-reduced-motion`. Tag pages use the compact `PostList.svelte` index.
- Under 60rem it becomes one column: search box first, then content, then Recent posts.
- Text in the main column is capped at `--measure` (48rem). Code blocks stay inside the column.

**Avoid** (generic tells; do not introduce):
- Card grids, drop shadows and gradient washes. Content is separated by space and hairline `--rule` borders.
- All-caps or letter-spaced eyebrow labels above headings, and numbered markers (01/02) unless the content really is a sequence.
- Meta text joined with `·`, `→` on link text, and accenting a single word in a headline.
- A cream-and-terracotta or black-and-neon palette, or monospace for small labels.
- Scroll/entrance animations. Motion only responds to the user (the link underline grows on hover) and is turned off under `prefers-reduced-motion`.

**Quality floor:** works on mobile (index dates stack under 40rem), visible `:focus-visible` ring, skip link, AA contrast in both themes, alt text on images, and sentence-case copy in plain words. Error and empty states tell the reader what to do next.

## Migration status

1. ✅ SvelteKit scaffold, redirect Worker, giscus, and the GitHub repo.
2. ✅ WordPress content imported (15 posts, About page, images, redirects); drafts kept in gitignored `drafts/`.
3. ✅ Design: classic layout with banner and sidebar, pixel-art tapir, topic word cloud, post navigation.
4. ✅ Live at **https://tapir.me.uk** (Cloudflare Worker custom domains; `www` and `http://` redirect to `https://tapir.me.uk` in `worker/index.ts`; workers.dev is off). **Auto-deploys on every push to `main`** (Cloudflare Workers Builds: build `npm run build`, deploy `npx wrangler deploy`, `NODE_VERSION=24`). `npm run deploy` still works for a manual deploy.
5. ✅ DNS moved to Cloudflare (nameservers `ignat`/`ximena`.ns.cloudflare.com; tapir.me.uk is registered at 123-reg). All Bluehost DNS records were removed; the zone only holds the Worker-managed records, including `bodmacity.tapir.me.uk`, which the bodmacity Worker redirects to bodmacity.me.uk.
6. ✅ giscus GitHub app installed on `jmwollny/tapir`; comments work.
7. **TODO:** cancel Bluehost, keeping the `.wpress` and Bluehost `.tar.gz` backups.

`bodmacity.me.uk` (the owner's family blog, also formerly on Bluehost) got the same migration in `~/code/bodmacity` as a **separate project with its own design identity**. Don't reuse the tapir look for it.
