#!/usr/bin/env node
// Copies the screenshots that visible pages use from assets/screenshots/ to public/screenshots/ (gitignored).
// Production: published pages only. DOCS_PREVIEW=1: every page. Runs before every dev server and build, so an image
// used only by a draft or unreleased page is never served by the published site.
import fs from 'node:fs';
import path from 'node:path';
import { contentPages, ROOT } from './lib.mjs';
import { screenshotRefs } from './screenshots.mjs';

const SRC = path.join(ROOT, 'assets/screenshots');
const DEST = path.join(ROOT, 'public/screenshots');
const preview = process.env.DOCS_PREVIEW === '1';

const visible = contentPages().filter((p) => preview || p.data.status === 'published');
const files = new Set(visible.flatMap((p) => screenshotRefs(p.body)));

fs.rmSync(DEST, { recursive: true, force: true });
let missing = 0;
for (const file of files) {
  const from = path.join(SRC, file);
  if (!fs.existsSync(from)) {
    console.error(`✗ missing screenshot assets/screenshots/${file}`);
    missing++;
    continue;
  }
  const to = path.join(DEST, file);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}
console.log(`✓ screenshots: ${files.size - missing} copied for ${preview ? 'a preview' : 'a production'} build`);
process.exit(missing ? 1 : 0);
