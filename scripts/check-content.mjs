#!/usr/bin/env node
// Source checks that need no build: page status, private content, referenced assets, leak-test fixtures.
import fs from 'node:fs';
import path from 'node:path';
import { CONTENT_DIR, contentPages, ROOT, report, STATUSES } from './lib.mjs';
import { ALLOW, PRIVATE_PATTERNS } from './private-patterns.mjs';
import { screenshotRefs } from './screenshots.mjs';

const pages = contentPages();
let ok = true;

// 1. Every page declares a valid status and a title.
ok =
  report(
    'page status and title',
    pages.flatMap((p) => {
      const issues = [];
      if (!STATUSES.includes(p.data.status))
        issues.push(`${p.rel}: status must be one of ${STATUSES.join(', ')} (got "${p.data.status ?? ''}")`);
      if (!p.data.title) issues.push(`${p.rel}: missing title`);
      return issues;
    }),
  ) && ok;

// 2. No private content anywhere in the repo's content (drafts included: this repo is public-facing).
const contentFiles = [
  ...pages.map((p) => p.file),
  ...fs
    .readdirSync(path.join(ROOT, 'public'), { recursive: true })
    .map((f) => path.join(ROOT, 'public', String(f)))
    .filter((f) => /\.(md|mdx|txt|json|svg|html|xml)$/.test(f) && fs.statSync(f).isFile()),
];
const privateHits = [];
for (const file of contentFiles) {
  const rel = path.relative(CONTENT_DIR, file).replace(/\\/g, '/');
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const { re, why } of PRIVATE_PATTERNS) {
      if (re.test(line) && !ALLOW.some((a) => a.pattern === re.source && a.file === rel)) {
        privateHits.push(`${path.relative(ROOT, file)}:${i + 1}: ${why}: ${line.trim().slice(0, 100)}`);
      }
    }
  });
}
ok = report('no private content', privateHits) && ok;

// 3. Referenced images and files exist.
const missing = [];
for (const p of pages) {
  const refs = [
    ...[...p.body.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((m) => m[1]),
    ...[...p.body.matchAll(/\bsrc=["']([^"']+)["']/g)].map((m) => m[1]),
  ];
  for (const ref of refs) {
    if (/^(https?:)?\/\//.test(ref) || ref.startsWith('data:')) continue;
    const target = ref.startsWith('/') ? path.join(ROOT, 'public', ref) : path.resolve(path.dirname(p.file), ref);
    if (!fs.existsSync(target.split(/[?#]/)[0])) missing.push(`${p.rel}: ${ref}`);
  }
}
ok = report('referenced assets exist', missing) && ok;

// 3b. Screenshots: every <Screenshot> has alt text and an existing file in assets/screenshots/, and every file there
// is used by a page (an unused screenshot would only be dead weight in the repo).
const shotDir = path.join(ROOT, 'assets/screenshots');
const shotIssues = [];
const usedShots = new Set();
for (const p of pages) {
  for (const tag of p.body.match(/<Screenshot\b[^>]*>/g) ?? []) {
    if (!/\balt=(?:"[^"]{10,}"|'[^']{10,}')/.test(tag))
      shotIssues.push(`${p.rel}: <Screenshot> needs a descriptive alt`);
  }
  for (const file of screenshotRefs(p.body)) {
    usedShots.add(file);
    if (!fs.existsSync(path.join(shotDir, file))) shotIssues.push(`${p.rel}: missing assets/screenshots/${file}`);
  }
}
const shotFiles = fs.existsSync(shotDir)
  ? fs
      .readdirSync(shotDir, { recursive: true })
      .map(String)
      .filter((f) => fs.statSync(path.join(shotDir, f)).isFile() && !f.endsWith('.DS_Store'))
  : [];
for (const f of shotFiles)
  if (!usedShots.has(f.replace(/\\/g, '/'))) shotIssues.push(`assets/screenshots/${f}: not used`);
ok = report(`screenshots (${shotFiles.length} files)`, shotIssues) && ok;

// 4. The leak-test fixtures are still there and still unpublished (otherwise the output leak check proves nothing).
const fixtures = pages.filter((p) => p.rel.startsWith('qa-fixtures/'));
const fixtureIssues = [];
for (const status of ['draft', 'unreleased']) {
  const f = fixtures.find((p) => p.data.status === status);
  if (!f) fixtureIssues.push(`no ${status} fixture in content/docs/qa-fixtures/`);
  else if (!/I24LEAK[A-Z]+/.test(f.raw)) fixtureIssues.push(`${f.rel}: sentinel marker missing`);
}
if (fixtures.some((p) => p.data.status === 'published')) fixtureIssues.push('a QA fixture is published');
ok = report('leak-test fixtures present', fixtureIssues) && ok;

const counts = Object.fromEntries(STATUSES.map((s) => [s, pages.filter((p) => p.data.status === s).length]));
console.log(
  `  pages: ${pages.length} (published ${counts.published}, unreleased ${counts.unreleased}, draft ${counts.draft})`,
);

process.exit(ok ? 0 : 1);
