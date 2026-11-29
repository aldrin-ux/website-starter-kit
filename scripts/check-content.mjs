#!/usr/bin/env node
/**
 * Content check for the built site (dist/). Run after `npm run build`.
 *
 * Finds:
 *  - placeholder text: [bracketed placeholders], "[To add]", lorem ipsum, TBD
 *  - images that are missing in production (data-missing-image)
 *  - internal links that point to pages that don't exist
 *  - the unchanged default share image
 *
 * By default it only warns. With CONTENT_STRICT=1 (set in Netlify at launch)
 * any problem fails the build, so placeholders can never go live.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const STRICT = process.env.CONTENT_STRICT === '1' || process.env.CONTENT_STRICT === 'true';
const DEFAULT_OG_SHA = '8db86ce57f2d63ee';

if (!existsSync(DIST)) {
  console.error('check-content: dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) files.push(p);
  }
})(DIST);

const PATTERNS = [
  { re: /\[[A-Z][^\]<>\n]{1,120}\]/g, why: 'placeholder text' },
  { re: /\[To add\]/gi, why: '"[To add]" marker' },
  { re: /lorem ipsum/gi, why: 'lorem ipsum' },
  { re: /\bTBD\b/g, why: '"TBD"' },
  { re: /data-missing-image="([^"]*)"/g, why: 'missing image' },
];

const problems = [];
const add = (file, why, detail) => problems.push({ file: path.relative(DIST, file) || file, why, detail });

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  // Ignore scripts and JSON-LD, and strip tags so we check what visitors read.
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  for (const { re, why } of PATTERNS) {
    const source = why === 'missing image' ? html : visible.replace(/<[^>]+>/g, ' ');
    for (const m of source.matchAll(re)) add(file, why, (m[1] ?? m[0]).slice(0, 80));
  }
  // Internal links.
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const href = m[1];
    if (href.startsWith('//')) continue;
    const target = path.join(DIST, decodeURI(href));
    const ok =
      existsSync(target) && statSync(target).isFile()
        ? true
        : existsSync(path.join(target, 'index.html')) || existsSync(`${target.replace(/\/$/, '')}.html`) || existsSync(target);
    if (!ok) add(file, 'broken internal link', href);
  }
}

const og = path.join(DIST, 'og-default.png');
if (existsSync(og)) {
  const sha = createHash('sha256').update(readFileSync(og)).digest('hex').slice(0, 16);
  if (sha === DEFAULT_OG_SHA) add(og, 'default share image', 'replace public/og-default.png with the brand version');
}

// De-duplicate and report.
const seen = new Set();
const unique = problems.filter((p) => {
  const k = `${p.file}|${p.why}|${p.detail}`;
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});

if (!unique.length) {
  console.log(`check-content: ${files.length} pages checked, no problems found.`);
  process.exit(0);
}

console.log(`check-content: ${unique.length} problem(s) in ${files.length} pages:`);
for (const p of unique) console.log(`  ${p.file}  ·  ${p.why}: ${p.detail}`);
if (STRICT) {
  console.error('\nCONTENT_STRICT is on, so the build fails. Fix the items above before launch.');
  process.exit(1);
}
console.log('\n(Warning only. Set CONTENT_STRICT=1 at launch to make these fail the build.)');
