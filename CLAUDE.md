# CLAUDE.md: infra24-docs (public documentation site)

This repo is the public documentation site for Infra24, served at **docs.infra24.io**. The built site is public. The repo
(`alleeusman/infra24-docs`) is **private** because it holds draft and unreleased pages, but write everything as if it
will be published: no private material ever goes in, at any status. It is built with Fumadocs, Next.js (static export), TypeScript and MDX, and
hosted on Cloudflare Pages, independently of the product's EC2 servers.

## Git and deployment are the user's

The user runs every Git and deployment operation personally. Claude implements, tests, validates and prepares changes.

1. **Never do these without the user's explicit approval for that specific action:** staging (`git add`), commits, pushes, creating or merging pull requests, deployments, production infrastructure changes. Approval for one batch does not carry over to the next. Read-only Git commands (`status`, `diff`, `log`, `fetch`) are fine.
2. **Never use `git add .` or `git add -A`** (nor `git commit -a`). Parallel development often runs in other checkouts and worktrees of this repo; stage files by explicit path only.
3. **When an independently deployable batch is complete,** hand it over with:
   - repository and working directory
   - current branch and intended target branch
   - the exact files to stage, and the exact `git add <path> ...` commands
   - a suggested commit message and the exact commit command
   - the exact push command
   - the pull request base and compare branches
   - deployment instructions, if any
   - verification steps (what to check after merge or deploy, and how)
4. Don't hold back a completed batch for optional improvements; list those separately.

## Related projects

These are sibling folders under `~/Desktop/Projects/`. They are the source of truth for what the product does:

| Folder | What it is |
|---|---|
| `logdeck/logdeck-backend` | API. Its `docs/documentation/` folder is the **private** documentation programme: maintenance policy, feature map, release workflow, release ledger (`releases.md`), approved page structure |
| `logdeck/logdeck-frontend` | Console (web app) |
| `logdeck/agent` | Go agent installed on customer servers |

Paths are relative to `~/Desktop/Projects/` on the usual machine; separate worktrees live elsewhere (for example
`logdeck/worktrees/`). If none of these checkouts is available in the session, read `main` of the GitHub repos
(`logdeck-backend`, `logdeck-frontend`, `logdeck-agent`); if you cannot check the release evidence, publish nothing.

Read `logdeck-backend/docs/documentation/maintenance-policy.md` and `release-workflow.md` before writing pages. Never copy
private material from those folders into this repo; copy only facts that customers need, written for customers.

## Hard rules

1. **Only released behaviour is `published`.** Released means the deploy succeeded **and** the deployed functionality
   was verified (for agent features, the agent version is also served). The evidence is a line in
   `logdeck-backend/docs/documentation/releases.md` at level Deployed or Available. A merge is not a release, and a
   successful deploy workflow alone ("Workflow succeeded") is not either. If the evidence is missing, the page stays
   `unreleased`.
2. **Never write about functionality that does not exist.** Check the code in the app repos, not plans or tickets.
3. **Nothing private.** No internal REST endpoints (only `/api/agent/install.sh` and `/api/health` are public), no
   internal hosts, IPs, server paths, ports of internal stores, store names, env vars of the platform, secrets or
   realistic-looking tokens, security weaknesses, customer names or data. `npm run check:content` enforces a deny-list
   (`scripts/private-patterns.mjs`); do not weaken it to make a page pass.
4. **No commercial or compliance claims:** no pricing, SLAs, support commitments, certifications, data residency or
   approval timelines.
5. **Keep legacy technical names** exactly as the product uses them: `LOGDECK_*` variables, `logdeck-agent`,
   `X-LogDeck-*` headers, `io.logdeck.agent`, file paths. Visible product name is Infra24.
6. **APM:** only Node.js is verified. Other languages are not published until tested end to end.
7. Email monitoring docs are on hold.

## Page status

Every page has a required `status` in its frontmatter (the build fails without it):

| Status | Production build and `npm run dev` | Preview (`npm run dev:preview`) |
|---|---|---|
| `draft` | Excluded | Shown with a Draft banner |
| `unreleased` | Excluded | Shown with an Unreleased banner |
| `published` | Included | Included |

Optional frontmatter: `requires: { agent: '0.9.0', backend: true, console: true }` and `features: [ids from feature-map.md]`.

Excluded pages leave no trace in production: no route, navigation entry (folders without a published page are dropped
too), search entry, sitemap URL, Markdown route or `llms.txt` line. The filter is in `lib/source.ts`; the build output
is checked independently by `npm run check:output`.

## Git workflow

- **New page for an unreleased feature:** add it with `status: unreleased` and merge to `main` at any time. It is
  invisible in production.
- **Change to a published page that describes unreleased behaviour:** do **not** merge it to `main`; that would replace
  the live instructions. Keep it on a branch named `release/<feature>` (one branch per app release), and merge it only
  after the release is recorded in `releases.md` and verified. Rebase the branch when `main` changes.
- **Fixes to published pages** that match current behaviour (typos, clarifications) merge any time.
- **Publishing:** a release PR flips `unreleased` → `published`, merges any `release/<feature>` branch, and names the
  `releases.md` line it relies on.
- If a released feature is withdrawn, set its page back to `unreleased` (or delete it) in the next deploy.

## Previews

Preview builds (`DOCS_PREVIEW=1`) contain unreleased content. Keep them **local** (`npm run dev:preview`, or
`npm run build:preview` then `npm start`) until Cloudflare Access protects preview deployments. Never deploy a preview
build to a public URL. Production builds never contain draft or unreleased content.

## Commands

```bash
npm run dev            # published pages only, http://localhost:3000
npm run dev:preview    # all pages with status banners
npm run check          # everything CI runs: content checks, lint, typecheck, production build, output checks
npm run check:preview  # links and anchors on every page, including draft and unreleased (preview build)
```

`npm run check` must pass before every commit. `check:output` must run on a production build (`npm run build`), not a
preview build; it fails on a preview build by design. Run `npm run check:preview` too when you add or change unpublished pages, then
`npm run build` again so `out/` holds a production build.

## Writing pages

- Write for customers: task first, plain words, short sentences. One page per task or concept.
- Use the MDX components in `components/mdx.tsx`: `Steps`/`Step`, `Tabs`/`Tab`, `Callout`, `Prerequisites`, `Cards`,
  `Mermaid` (or a ```` ```mermaid ```` block), `Screenshot`, `package-install` code blocks.
- Images go in `public/` or next to the page; missing files fail the build.
- Console screenshots go in `assets/screenshots/<section>/` and are shown with `<Screenshot file="..." alt="..." />`,
  never from `public/`: only screenshots used by visible pages are copied into the build (`scripts/sync-screenshots.mjs`).
  Capture them from an isolated demo with synthetic data only; never production, customer data, real addresses or
  tokens.
- Page order and section titles live in each folder's `meta.json`.
- The QA fixtures in `content/docs/qa-fixtures/` must stay non-published; they are the leak test.

## When the docs repo is not available in an app session

Record the affected pages and the required change in the "Pending documentation" table of
`logdeck-backend/docs/documentation/feature-map.md`. Never skip documentation silently.
