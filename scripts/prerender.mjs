#!/usr/bin/env node
// 520.baby GEO P1 · 公开页轻量预渲染（零依赖）
// 做三件事：读 dist/index.html 模板 → 调内部 API 取数 → 写 dist/<route>/index.html（带正文 + 元数据 + JSON-LD）
// 用法：node scripts/prerender.mjs [routeFilter]
// 说明：只生成有内容的页面；不生成空实体页；不改 nginx（依赖 try_files $uri $uri/ 目录索引）

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '../dist');
const SITE = 'https://520.baby';
const API = process.env.PRERENDER_API || 'http://127.0.0.1:3000';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function api(pathname) {
  const res = await fetch(API + pathname, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error('api ' + pathname + ' -> ' + res.status);
  const json = await res.json();
  if (json && json.code !== undefined && json.code !== 0) throw new Error('api ' + pathname + ' code=' + json.code);
  return json && json.data !== undefined ? json.data : json;
}

function replaceMeta(html, title, description, canonical) {
  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + '</title>');
  out = out.replace(/<meta name="description" content="[^"]*"\s*\/?>/,
    '<meta name="description" content="' + esc(description) + '" />');
  out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/,
    '<link rel="canonical" href="' + esc(canonical) + '" />');
  out = out.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/,
    '<meta property="og:title" content="' + esc(title) + '" />');
  out = out.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/,
    '<meta property="og:description" content="' + esc(description) + '" />');
  out = out.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/,
    '<meta property="og:url" content="' + esc(canonical) + '" />');
  return out;
}

function replaceJsonLd(html, ld) {
  const block = '<script type="application/ld+json">\n' + JSON.stringify(ld, null, 2) + '\n    </script>';
  return html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, block);
}

function injectBody(html, bodyHtml, marker) {
  return html.replace(/<div id="app"><\/div>/, '<div id="app" data-prerender="' + esc(marker) + '">' + bodyHtml + '</div>');
}

// ---------- 页面构建器 ----------

async function cityPage() {
  const cities = await api('/api/cities');
  if (!Array.isArray(cities) || !cities.length) return null;
  const byProvince = new Map();
  for (const c of cities) {
    const p = c.province || '其他';
    if (!byProvince.has(p)) byProvince.set(p, []);
    byProvince.get(p).push(c);
  }
  const groups = [...byProvince.entries()].map(([prov, list]) =>
    '<section><h2>' + esc(prov) + '</h2><ul>' +
    list.map((c) => '<li>' + esc(c.name) + (c.city_type && c.city_type !== '地级市' ? '（' + esc(c.city_type) + '）' : '') + '</li>').join('') +
    '</ul></section>'
  ).join('');
  const title = '全国 ' + cities.length + ' 个地级城市 · 同城喜事商家与民俗手艺人 | 520.baby 甜蜜联盟';
  const description = '520.baby 甜蜜联盟（喜盟）收录全国 ' + cities.length + ' 个地级行政区划，按城市查找同城婚庆、婚纱、摄影、喜服、喜帖、喜宴、蜜月等喜事文化商家与民俗手艺人。';
  const body = '<main data-prerender-body="city">' +
    '<h1>全国 ' + cities.length + ' 个地级城市</h1>' +
    '<p>520.baby 甜蜜联盟（喜事文化甜蜜经济产业联盟，简称「喜盟」）按城市连接全国喜事文化商家与民俗手艺人。覆盖全国 ' + cities.length + ' 个地级行政区划，当前以南阳市为示范起点，逐城拓展。</p>' +
    '<p><a href="/market">去看甜蜜集市</a> · <a href="/alliance/apply">申请加入联盟</a></p>' +
    '<div class="prerender-city-groups">' + groups + '</div>' +
    '</main>';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '城市', item: SITE + '/city/' } ] },
      { '@type': 'CollectionPage', name: title, description, url: SITE + '/city/',
        isPartOf: { '@id': SITE + '/#website' },
        mainEntity: { '@type': 'ItemList', numberOfItems: cities.length,
          itemListElement: cities.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name })) } }
    ]
  };
  return { title, description, canonical: SITE + '/city/', ld, body };
}

const PAGES = [ { route: '/city', build: cityPage } ];

// ---------- 主流程 ----------

async function main() {
  const filter = process.argv[2];
  const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
  if (!template.includes('<div id="app"></div>')) throw new Error('模板里找不到 <div id="app"></div>，build 产物格式变了？');
  const done = [];
  const skipped = [];
  for (const p of PAGES) {
    if (filter && p.route !== filter) continue;
    const page = await p.build();
    if (!page) { skipped.push(p.route); continue; }
    let html = replaceMeta(template, page.title, page.description, page.canonical);
    html = replaceJsonLd(html, page.ld);
    html = injectBody(html, page.body, p.route);
    const dir = path.join(DIST, p.route.replace(/^\//, ''));
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'index.html'), html);
    done.push({ route: p.route, file: path.relative(DIST, path.join(dir, 'index.html')), title: page.title, bytes: Buffer.byteLength(html) });
    console.log('prerendered ' + p.route + ' -> ' + path.relative(DIST, path.join(dir, 'index.html')) + ' (' + Buffer.byteLength(html) + ' bytes)');
  }
  if (skipped.length) console.log('skipped (no data): ' + skipped.join(', '));
  const manifestPath = path.join(DIST, 'prerender-manifest.json');
  let prev = { pages: [] };
  try { prev = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch {}
  const prevPages = Array.isArray(prev.pages) ? prev.pages : [];
  const merged = prevPages.filter((x) => !done.some((d) => d.route === x.route)).concat(done);
  const manifest = {
    generatedAt: new Date().toISOString(),
    apiBase: API,
    pages: merged,
    generatedDirs: merged.map((x) => path.dirname(x.file))
  };
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
  console.log('manifest: ' + manifest.pages.length + ' page(s)');
}

main().catch((e) => { console.error('[prerender] FAILED: ' + (e && e.message || e)); process.exit(1); });
