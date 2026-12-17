// Verifies every internal /docs/... link in content points at an existing page.
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const contentDir = path.join(root, 'content/docs');

async function walk(dir, exts = ['.mdx']) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p, exts)));
    else if (exts.some((ext) => e.name.endsWith(ext))) out.push(p);
  }
  return out;
}

const files = await walk(contentDir);
const pages = new Set(
  files.map((f) => {
    const rel = path.relative(contentDir, f).replace(/\\/g, '/').replace(/\.mdx$/, '');
    const clean = rel.split('/').filter((seg) => !/^\(.+\)$/.test(seg)).join('/');
    return '/docs/' + clean.replace(/(^|\/)index$/, '');
  }),
);
pages.add('/docs');

// links that live in TSX components too
const extraSources = await walk(path.join(root, 'src'), ['.ts', '.tsx']).catch(() => []);
let broken = 0;
for (const f of [...files, ...extraSources]) {
  const text = await readFile(f, 'utf8');
  for (const m of text.matchAll(/["'(](\/docs\/[a-z0-9\-/]+)(#[^"')\s]*)?["')]/g)) {
    const url = m[1].replace(/\/$/, '');
    if (!pages.has(url)) {
      console.error(`✗ ${path.relative(root, f)} → ${url}`);
      broken++;
    }
  }
}
if (broken) {
  console.error(`\n${broken} broken internal link(s)`);
  process.exit(1);
}
console.log(`✓ internal links OK (${pages.size} pages)`);
