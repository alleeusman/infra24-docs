#!/usr/bin/env node
// Checks on the static export in out/, after `npm run build`.
// Fails on: draft/unreleased leaks (pages, text and screenshots), broken internal links or anchors, missing required files, or a preview build.
// With --links-only (after `npm run build:preview`): only required files, links, anchors and the sitemap, so links
// on draft and unreleased pages are checked before they are published.
import fs from 'node:fs';
import path from 'node:path';
import { CONTENT_DIR, contentPages, fingerprints, OUT_DIR, report, walk } from './lib.mjs';
import { screenshotRefs } from './screenshots.mjs';

if (!fs.existsSync(OUT_DIR)) {
  console.error('✗ out/ not found: run `npm run build` first');
  process.exit(1);
}

const files = walk(OUT_DIR);
const rel = (f) => path.relative(OUT_DIR, f).replace(/\\/g, '/');
const textFiles = files.filter((f) => !/\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf)$/i.test(f));
const texts = new Map(textFiles.map((f) => [rel(f), fs.readFileSync(f, 'utf8')]));
let ok = true;
const linksOnly = process.argv.includes('--links-only');

// 0. This must be a production build.
if (!linksOnly) {
  const robots = texts.get('robots.txt') ?? '';
  const previewMarkers = [...texts].filter(([, t]) => t.includes('data-docs-status')).map(([f]) => f);
  ok =
    report('production build (not a preview)', [
      ...(/Disallow: \/\s*$/m.test(robots) ? ['robots.txt disallows everything: this is a DOCS_PREVIEW build'] : []),
      ...previewMarkers.map((f) => `${f}: contains a draft/unreleased status banner`),
    ]) && ok;
}

// 1. Required files.
const required = ['index.html', '404.html', 'docs.html', 'sitemap.xml', 'robots.txt', 'api/search', 'llms.txt'];
ok =
  report(
    'required files',
    required.filter((f) => !texts.has(f)).map((f) => `missing out/${f}`),
  ) && ok;

// 2. Nothing from draft or unreleased pages: no route, no URL, no sentinel, no identifying sentence.
if (!linksOnly) {
  const pages = contentPages();
  const hidden = pages.filter((p) => p.data.status !== 'published');
  const publishedText = pages
    .filter((p) => p.data.status === 'published')
    .map((p) => p.body)
    .join('\n');
  const leaks = [];

  for (const [file, text] of texts) {
    for (const m of text.matchAll(/I24LEAK[A-Z]+/g)) leaks.push(`${file}: sentinel ${m[0]}`);
  }
  for (const page of hidden) {
    const routeFiles = [
      `${page.url.slice(1)}.html`,
      `${page.url.slice(1)}.txt`,
      `llms.mdx${page.url}.md`,
      `${page.url.slice(1)}/index.html`,
    ];
    for (const f of routeFiles) if (texts.has(f)) leaks.push(`${page.rel} (${page.data.status}): route file out/${f}`);

    const urlRe = new RegExp(`${page.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=["'#/?\\s<)\\],]|$)`);
    for (const [file, text] of texts)
      if (urlRe.test(text)) leaks.push(`${page.rel} (${page.data.status}): URL ${page.url} in ${file}`);

    for (const sentence of fingerprints(page.body)) {
      if (publishedText.includes(sentence)) continue;
      for (const [file, text] of texts)
        if (text.includes(sentence)) leaks.push(`${page.rel} (${page.data.status}): text "${sentence}…" in ${file}`);
    }
  }
  // A folder with no published page must not appear in navigation, so its title must not appear as a tree node.
  const published = pages.filter((p) => p.data.status === 'published');
  for (const metaFile of walk(CONTENT_DIR, (f) => f.endsWith('meta.json'))) {
    const dir = path.relative(CONTENT_DIR, path.dirname(metaFile)).replace(/\\/g, '/');
    if (dir === '' || published.some((p) => p.rel.startsWith(`${dir}/`))) continue;
    const title = JSON.parse(fs.readFileSync(metaFile, 'utf8')).title;
    if (!title) continue;
    const forms = [`"name":${JSON.stringify(title)}`, `\\"name\\":\\"${title}\\"`];
    for (const [file, text] of texts)
      if (forms.some((form) => text.includes(form)))
        leaks.push(`${dir}/ (no published page): folder "${title}" in ${file}`);
  }
  // Screenshots in the output must all be used by published pages.
  const publishedShots = new Set(published.flatMap((p) => screenshotRefs(p.body)));
  for (const f of files.map(rel).filter((f) => f.startsWith('screenshots/'))) {
    if (!publishedShots.has(f.slice('screenshots/'.length)))
      leaks.push(`out/${f}: screenshot not used by any published page`);
  }
  ok = report(`no draft or unreleased content (${hidden.length} hidden pages checked)`, [...new Set(leaks)]) && ok;
}

// 3. Internal links and anchors in HTML resolve inside out/.
const htmlFiles = [...texts.keys()].filter((f) => f.endsWith('.html'));
const idsOf = new Map();
const ids = (f) => {
  if (!idsOf.has(f)) idsOf.set(f, new Set([...(texts.get(f) ?? '').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsOf.get(f);
};
const resolve = (urlPath) => {
  const clean = decodeURIComponent(urlPath).replace(/^\//, '').replace(/\/$/, '');
  // Prefer the HTML page over a folder of the same name (static hosts serve /docs from docs.html).
  const candidates = clean === '' ? ['index.html'] : [`${clean}.html`, `${clean}/index.html`, clean];
  return candidates.find((c) => {
    const full = path.join(OUT_DIR, c);
    return texts.has(c) || (fs.existsSync(full) && fs.statSync(full).isFile());
  });
};
const broken = [];
for (const file of htmlFiles) {
  const html = texts.get(file);
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const ref = m[1].replaceAll('&amp;', '&');
    if (!ref.startsWith('/') || ref.startsWith('//')) continue;
    const [pathPart, hash] = ref.split('#');
    const target = resolve(pathPart.split('?')[0]);
    if (!target) broken.push(`${file}: ${ref}`);
    else if (hash && target.endsWith('.html') && !ids(target).has(decodeURIComponent(hash)))
      broken.push(`${file}: ${ref} (no #${hash})`);
  }
  for (const m of html.matchAll(/\shref="#([^"]+)"/g)) {
    if (!ids(file).has(decodeURIComponent(m[1]))) broken.push(`${file}: #${m[1]}`);
  }
}
ok = report(`internal links and anchors (${htmlFiles.length} HTML files)`, [...new Set(broken)]) && ok;

// 4. Sitemap lists only pages that exist.
const sitemapUrls = [...(texts.get('sitemap.xml') ?? '').matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map(
  (m) => m[1],
);
ok =
  report(
    'sitemap entries exist',
    sitemapUrls.filter((u) => !resolve(u)).map((u) => `sitemap lists ${u}`),
  ) && ok;

process.exit(ok ? 0 : 1);
