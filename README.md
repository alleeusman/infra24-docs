# infra24-docs

The public documentation site for Infra24, served at **docs.infra24.io**. It is built with
[Fumadocs](https://fumadocs.dev), Next.js (static export), TypeScript and MDX, and hosted on Cloudflare Pages. It deploys
on its own schedule, independently of the product.

Contributors (people and AI sessions) follow the rules in [`CLAUDE.md`](CLAUDE.md).

## Quick start

Requires Node.js 22 or later.

```bash
npm install
npm run dev            # published pages only: http://localhost:3000
npm run dev:preview    # every page, including draft and unreleased, with status banners
```

## Scripts

| Script | What it does |
|---|---|
| `dev` / `dev:preview` | Development server: production view / preview view |
| `build` | Production static export to `out/` (published pages only) |
| `build:preview` | Static export with every page. **Local use only** |
| `start` | Serves `out/` at http://localhost:3000 |
| `lint` / `format` | Biome check / format |
| `types:check` | Generates route and MDX types, then runs `tsc` |
| `check:content` | Checks the MDX sources: `status` and `title` present, no private content, referenced images exist, leak fixtures present |
| `check:output` | Checks `out/` after a production build: no draft or unreleased content, internal links and anchors resolve, required files exist, sitemap entries exist |
| `check:preview` | Builds a preview and checks links, anchors, required files and the sitemap on every page, including draft and unreleased ones. Run it before handing over new pages |
| `check` | All of the above in order: `check:content`, `lint`, `types:check`, `build`, `check:output`. CI runs this |

## How it works

### Page status

Each MDX page has a required `status`: `draft`, `unreleased` or `published`. A production build includes only
`published` pages. Setting `DOCS_PREVIEW=1` includes all pages and shows a banner on the ones that aren't published.

The filter sits in one place, `lib/source.ts`, before the Fumadocs loader. Navigation, search, the sitemap, the
Markdown routes, `llms.txt` and static params all read from that filtered source. Folders with no visible page are
dropped as well, so their titles don't appear in the navigation.

`scripts/check-output.mjs` then checks the built output independently. It looks for:

- sentinel strings from the QA fixture pages
- route files and URLs of hidden pages
- distinctive sentences from hidden pages
- titles of folders with no published page

The fixtures in `content/docs/qa-fixtures/` are never published. They exist so the leak check always has something to
find in a preview build and nothing to find in production.

### Project structure

```
app/
  (home)/page.tsx          Landing page
  docs/                    Docs layout and page route
  api/search/route.ts      Static Orama search index (built at /api/search)
  llms.txt, llms-full.txt  Page lists for AI tools
  llms.mdx/                Markdown version of each page (used by "Copy Markdown")
  sitemap.ts, robots.ts    Generated from the filtered source; preview builds disallow indexing
  not-found.tsx            404 page with search
  opengraph-image.tsx      Default social card
  global.css               Brand tokens (--i24-*) mapped onto Fumadocs theme variables
  icon.svg                 Favicon
components/
  brand/logo.tsx           Logo mark and lockup: replace the logo here
  docs/                    Status banner, Mermaid, Prerequisites, section list
  landing/                 Landing page entries and search button
  mdx.tsx                  Components available in MDX
content/docs/              Pages (MDX) and navigation order (meta.json)
lib/
  site.ts                  Site name, URLs and descriptions
  source.ts                Content source, frontmatter schema and status filter
  status.ts                Status values and preview switch
scripts/                   Content and output checks, screenshot copy step
assets/screenshots/        Console screenshots (copied to public/ only when a visible page uses them)
public/_headers            Cloudflare Pages response headers
```

### MDX components

| Component | Use |
|---|---|
| `<Steps>` / `<Step>` | Numbered procedures |
| `<Tabs items={[...]}>` / `<Tab>` | Per-platform or per-tool alternatives |
| `<Callout type="info">` (also `warn`, `error`) | Notes and warnings |
| `<Prerequisites>` | "Before you begin" list |
| `<Cards>` / `<Card>` | Links to next pages |
| A `mermaid` code block, or `<Mermaid chart="..." />` | Diagrams, themed for light and dark mode |
| A `package-install` code block | npm, pnpm, yarn and bun install commands as tabs |
| `<Screenshot file="logs/explore.png" alt="..." />` | Console screenshots, from `assets/screenshots/` (see below) |
| Images (`![alt](./file.png)`) | Zoomable; missing files fail the build. Not for console screenshots |

Code blocks are highlighted, have a copy button, and accept a `title="..."` attribute.

### Screenshots

Console screenshots live in `assets/screenshots/<section>/`, outside `public/`. Before every `dev` and `build`,
`scripts/sync-screenshots.mjs` copies into `public/screenshots/` (gitignored) only the files that visible pages use:
published pages in a production build, every page in a preview. So a screenshot used only by a draft or unreleased page
never reaches the published site.

- `check:content` fails on a missing file, a `<Screenshot>` without a descriptive `alt`, or an unused file in
  `assets/screenshots/`.
- `check:output` fails if `out/screenshots/` holds a file no published page uses (for example after running
  `next build` directly, which skips the copy step).

Take screenshots from an isolated demo workspace with synthetic data only: never production, customer data, real
addresses or tokens. Crop to the main content, about 1600 px wide.

### Branding

Colours, fonts and the logo match the Infra24 console: its design tokens, its favicon mark, Inter and JetBrains Mono.
To change the logo, edit `components/brand/logo.tsx` and `app/icon.svg`. Brand colours are the `--i24-*` variables at
the top of `app/global.css`.

## Publishing workflow

The rules on what counts as released, and the Git workflow for changing published pages, are in
[`CLAUDE.md`](CLAUDE.md). In short:

1. New pages for unreleased features merge with `status: unreleased`.
2. Edits to published pages that describe unreleased behaviour wait on a `release/<feature>` branch.
3. After the release is recorded and verified, a release PR flips the status to `published` and merges the branch.

## Deployment (Cloudflare Pages)

| Setting | Value |
|---|---|
| Framework preset | Next.js (Static HTML Export) |
| Build command | `npm run check` (or `npm run build` if CI already ran the checks) |
| Build output directory | `out` |
| Node.js version | 22 (from `.nvmrc`, or set `NODE_VERSION=22`) |
| Production branch | `main` |
| Environment variables | None. **Never set `DOCS_PREVIEW` in Cloudflare** |
| Preview deployments | Turn on Cloudflare Access (Settings → General → Enable access policy) before relying on them. Preview deployments never contain draft or unreleased *pages*, because `DOCS_PREVIEW` is not set. But edits to published pages on `release/*` branches would be visible |
| Custom domain | `docs.infra24.io` (an explicit DNS record, which takes precedence over the `*.infra24.io` wildcard) |

`public/_headers` sets:

- security headers
- long-term caching for `/_next/static/*`
- a JSON content type for the search index
- `X-Robots-Tag: noindex` on `*.pages.dev`

After the first deploy, check:

```bash
curl -sI https://docs.infra24.io/docs | head -1            # 200, served from docs.html
curl -sI https://docs.infra24.io/no-such-page | head -1    # 404, served from 404.html
curl -s  https://docs.infra24.io/api/search | head -c 80   # JSON search index
```
