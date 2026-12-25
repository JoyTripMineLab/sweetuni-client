#!/usr/bin/env node
// 校验预渲染产物：文件存在 + title/description/canonical/JSON-LD + 资产引用存在
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '../dist');

const manifest = JSON.parse(await fs.readFile(path.join(DIST, 'prerender-manifest.json'), 'utf8'));
let fail = 0;
for (const p of manifest.pages) {
  const file = path.join(DIST, p.file);
  const problems = [];
  let html = '';
  try { html = await fs.readFile(file, 'utf8'); } catch { problems.push('文件不存在'); }
  if (html) {
    if (!/<title>[^<]{8,}<\/title>/.test(html)) problems.push('缺 title');
    if (!/name="description" content="[^"]{20,}"/.test(html)) problems.push('缺 description');
    if (!/rel="canonical" href="https:\/\/520\.baby\//.test(html)) problems.push('缺 canonical');
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) problems.push('缺 JSON-LD'); else { try { JSON.parse(m[1]); } catch { problems.push('JSON-LD 解析失败'); } }
    if (!html.includes('data-prerender-body')) problems.push('缺正文');
    const assets = [...html.matchAll(/\/assets\/[A-Za-z0-9_.-]+/g)].map((x) => x[0]);
    if (!assets.length) problems.push('无资产引用');
    for (const a of new Set(assets)) {
      try { await fs.access(path.join(DIST, a.replace(/^\//, ''))); } catch { problems.push('资产缺失 ' + a); }
    }
  }
  if (problems.length) { fail++; console.log('FAIL ' + p.route + ': ' + problems.join('; ')); }
  else console.log('OK   ' + p.route + '  ' + p.file + ' (' + Buffer.byteLength(html) + ' bytes)');
}
console.log(fail ? ('\n' + fail + ' page(s) FAILED') : ('\nall ' + manifest.pages.length + ' page(s) OK'));
process.exit(fail ? 1 : 0);
