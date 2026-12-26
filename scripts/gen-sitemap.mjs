#!/usr/bin/env node
// 520.baby GEO P1 · sitemap 自动生成（零依赖）
// 读 prerender-manifest.json + 固定路由表，写 dist/sitemap.xml
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '../dist');
const SITE = 'https://520.baby';

// 首页 + 会被预渲染的目录页（目录页走 nginx 目录索引，canonical 带尾斜杠）
const ROUTES = ['/', '/market/', '/city/', '/520/', '/bliss/', '/alliance/apply/', '/invitation/', '/invitation/templates/', '/wedding-dress/', '/lucky-day/', '/booklet/', '/community/', '/api-docs/'];

const today = new Date().toISOString().slice(0, 10);
let prerendered = new Set();
try {
  const m = JSON.parse(await fs.readFile(path.join(DIST, 'prerender-manifest.json'), 'utf8'));
  prerendered = new Set((m.pages || []).map((p) => p.route.replace(/\/?$/, '/') === '/' ? '/' : p.route + '/'));
} catch {}

const urls = ROUTES.filter((r) => r === '/' || prerendered.has(r) || true).map((r) => {
  const loc = r === '/' ? SITE + '/' : SITE + r;
  const priority = r === '/' ? '1.0' : r === '/city/' || r === '/market/' ? '0.9' : '0.7';
  const changefreq = r === '/' || r === '/city/' || r === '/market/' ? 'weekly' : 'monthly';
  return '  <url>\n    <loc>' + loc + '</loc>\n    <lastmod>' + today + '</lastmod>\n    <changefreq>' + changefreq + '</changefreq>\n    <priority>' + priority + '</priority>\n  </url>';
}).join('\n');

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n';
await fs.writeFile(path.join(DIST, 'sitemap.xml'), xml);
console.log('sitemap.xml: ' + ROUTES.length + ' urls, lastmod ' + today + ' (prerendered: ' + prerendered.size + ')');
