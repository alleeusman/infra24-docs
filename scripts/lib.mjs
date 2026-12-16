// Shared helpers for the content and output checks. Node built-ins only.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const CONTENT_DIR = path.join(ROOT, 'content/docs');
export const OUT_DIR = path.join(ROOT, 'out');
export const STATUSES = ['draft', 'unreleased', 'published'];

export function walk(dir, filter = () => true) {
  if (!fs.existsSync(dir)) return [];
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walk(full, filter));
    else if (filter(full)) result.push(full);
  }
  return result;
}

/** Minimal frontmatter reader: top-level `key: value` pairs only (enough for title/description/status). */
export function readPage(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const data = {};
  if (match) {
    for (const line of match[1].split('\n')) {
      const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
      if (kv) data[kv[1]] = kv[2].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  const body = match ? raw.slice(match[0].length) : raw;
  const rel = path.relative(CONTENT_DIR, file).replace(/\\/g, '/');
  const slug = rel.replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
  const url = slug ? `/docs/${slug}` : '/docs';
  return { file, rel, url, data, body, raw };
}

export function contentPages() {
  return walk(CONTENT_DIR, (f) => /\.mdx?$/.test(f)).map(readPage);
}

/** Prose sentences that identify a page: long lines of plain text outside code blocks and JSX. */
export function fingerprints(body, max = 6) {
  const withoutCode = body.replace(/```[\s\S]*?```/g, '');
  const lines = withoutCode
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length >= 50 && !l.startsWith('<') && !l.startsWith('|') && !l.startsWith('#') && !l.includes('{'))
    .map((l) =>
      l
        .replace(/^[-*\d.]+\s+/, '')
        .replace(/\*\*|`|_/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'),
    )
    // compare on a clean middle slice so Markdown/HTML escaping at the edges doesn't matter
    .map((l) =>
      l
        .slice(0, 48)
        .replace(/[<>&'"’]/g, '')
        .trim(),
    )
    .filter((l) => l.length >= 30 && !/[<>&'"’]/.test(l));
  return [...new Set(lines)].slice(0, max);
}

export function report(name, problems) {
  if (problems.length === 0) {
    console.log(`✓ ${name}`);
    return true;
  }
  console.error(`✗ ${name} (${problems.length})`);
  for (const p of problems) console.error(`  - ${p}`);
  return false;
}
