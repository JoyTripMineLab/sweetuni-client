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

// ---------- 陈述页（固定文案，不依赖 API） ----------

function staticPage(o) {
  const canonical = SITE + o.route + '/';
  const body = '<main data-prerender-body="' + esc(o.route.replace(/^\//, '')) + '">' +
    '<h1>' + esc(o.h1) + '</h1>' +
    o.paragraphs.map((p) => '<p>' + esc(p) + '</p>').join('') +
    (o.facts && o.facts.length ? '<ul>' + o.facts.map((f) => '<li>' + esc(f) + '</li>').join('') + '</ul>' : '') +
    (o.links && o.links.length ? '<p>' + o.links.map((l) => '<a href="' + l.href + '">' + esc(l.label) + '</a>').join(' · ') + '</p>' : '') +
    '</main>';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: o.name, item: canonical } ] },
      { '@type': 'WebPage', name: o.title, description: o.description, url: canonical,
        isPartOf: { '@id': SITE + '/#website' },
        about: { '@type': 'Thing', name: o.name } }
    ]
  };
  return async () => ({ title: o.title, description: o.description, canonical, ld, body });
}

const STATIC_PAGES = [
  {
    route: '/520', name: '520 世界告白日',
    title: '520 世界告白日 · 我爱你不止这一天 | 520.baby 甜蜜联盟',
    description: '520 取自中文「我爱你」谐音。520.baby 以 5 月 20 日为核心，每年举办世界告白日活动，2026 年活动周期为 5 月 1 日至 5 月 31 日，覆盖全国 30+ 城市，开放商家、个人、城市、媒体申报合作。',
    h1: '520 世界告白日',
    paragraphs: [
      '520 取自中文「我爱你」的谐音，1999 年由国内网络社区发起，逐渐成为年轻人表达爱意的日子。',
      '520.baby 甜蜜联盟以 5 月 20 日为核心，每年举办世界告白日活动，覆盖全国 30+ 城市。2026 年世界告白日活动周期为 5 月 1 日至 5 月 31 日，包含告白、婚礼、蜜月等 30+ 主题。',
      '成为 2026 世界告白日合作方：商家、个人、城市、媒体均可申报，运营团队 3 个工作日内审核。'
    ],
    facts: ['节日由来：中文谐音「我爱你」，1999 年源于网络社区', '2026 活动周期：5 月 1 日 — 5 月 31 日', '覆盖城市：全国 30+ 城市', '合作方申报：商家 / 个人 / 城市 / 媒体'],
    links: [{ href: '/alliance/apply', label: '申请成为生态伙伴' }, { href: '/city', label: '按城市查看' }, { href: '/booklet', label: '写一份订婚书' }]
  },
  {
    route: '/bliss', name: '喜盟',
    title: '喜盟 · 喜事文化甜蜜经济产业联盟 · 生态联动 | 520.baby',
    description: '喜盟（喜事文化甜蜜经济产业联盟）汇聚婚约文化上下游品牌与创作者，跨域品牌协力，为人设、数字藏品、创意传播等婚约文化服务拓展更多浪漫可能。',
    h1: '喜盟 · 生态联动',
    paragraphs: [
      '喜盟即喜事文化甜蜜经济产业联盟，汇聚婚约文化上下游品牌与创作者。',
      '跨域品牌协力，为婚约文化拓展更多浪漫可能，解锁人设、数字藏品、创意传播等特色服务。',
      '成为喜盟生态伙伴，一起把喜事做得更有意思。'
    ],
    facts: ['定位：喜事文化甜蜜经济产业联盟（简称「喜盟」）', '覆盖：婚约文化上下游品牌与创作者', '合作方向：人设、数字藏品、创意传播等特色服务'],
    links: [{ href: '/alliance/apply', label: '成为喜盟生态伙伴' }, { href: '/eco/roleplus', label: '看生态伙伴案例' }]
  },
  {
    route: '/alliance/apply', name: '加入联盟',
    title: '加入喜盟 · 成为喜盟生态伙伴 | 520.baby 甜蜜联盟',
    description: '申请加入喜盟（喜事文化甜蜜经济产业联盟）：面向婚约文化上下游品牌与创作者，填写品牌/机构名称、简介与合作意向，联盟运营 1–3 个工作日内联系。',
    h1: '成为喜盟生态伙伴',
    paragraphs: [
      '喜盟汇聚婚约文化上下游品牌与创作者，一起把喜事做得更有意思。',
      '留下你的信息，联盟运营会在 1–3 个工作日内与你联系。',
      '提交即同意联盟工作人员通过所留方式与你联系，信息仅用于入驻审核。'
    ],
    facts: ['填写项：品牌 / 机构名称、机构简介与合作意向', '审核时效：1–3 个工作日', '信息用途：仅用于入驻审核'],
    links: [{ href: '/bliss', label: '了解喜盟' }, { href: '/market', label: '查看甜蜜集市' }, { href: '/city', label: '按城市查看商家' }]
  },
  {
    route: '/wedding-dress', name: '挑喜服',
    title: '挑喜服 · 婚纱、喜服与旅拍服饰 | 520.baby 甜蜜联盟',
    description: '在 520.baby 甜蜜联盟挑喜服：按标签搜索婚纱、日常、亲子、旅拍等喜服与礼服款式，收藏并分享你的备婚灵感。',
    h1: '挑喜服',
    paragraphs: [
      '按标签搜索婚纱、日常、亲子、旅拍等喜服与礼服款式。',
      '挑喜服是 520.baby 备婚工具的一环：挑喜服、择吉日、发喜帖、订婚书。'
    ],
    facts: ['筛选方式：婚纱 / 日常 / 亲子 / 旅拍等标签', '用途：备婚选款、灵感收藏'],
    links: [{ href: '/lucky-day', label: '择吉日' }, { href: '/invitation/templates', label: '看喜帖模板' }, { href: '/booklet', label: '写订婚书' }]
  },
  {
    route: '/lucky-day', name: '择吉日',
    title: '择吉日 · 农历宜嫁娶黄道吉日查询 | 520.baby 甜蜜联盟',
    description: '520.baby 择吉日：按生肖与干支年月，结合建除十二神，查询近期宜嫁娶的黄道吉日与宜忌。',
    h1: '择吉日',
    paragraphs: [
      '按生肖与干支年月，结合建除十二神，列出近期宜嫁娶的吉日与宜忌。',
      '用于备婚时挑选婚期、订婚与领证的参考日子。'
    ],
    facts: ['依据：生肖、干支年月、建除十二神', '展示：宜 / 忌事项与近期宜嫁娶吉日'],
    links: [{ href: '/booklet', label: '写订婚书' }, { href: '/city', label: '找同城商家' }, { href: '/wedding-dress', label: '挑喜服' }]
  },
  {
    route: '/booklet', name: '订婚书',
    title: '订婚书 · 三书六礼，一纸终身之约 | 520.baby 甜蜜联盟',
    description: '520.baby 订婚书：在线填写并生成唯一定制订婚书，一键分享给亲友。含传统三书六礼说明：三书（聘书、礼书、迎书）与六礼（纳采、问名、纳吉、纳征、请期、亲迎）。',
    h1: '订婚书 · 终身之约',
    paragraphs: [
      '一纸订婚书，锁定两颗心。填写后生成唯一定制订婚书，一键分享给亲友。',
      '传统三书六礼：三书为聘书、礼书、迎书；六礼为纳采、问名、纳吉、纳征、请期、亲迎。',
      '现代订婚书可填写双方姓名、日期、城市、誓言与见证人。'
    ],
    facts: ['三书：聘书 / 礼书 / 迎书', '六礼：纳采 / 问名 / 纳吉 / 纳征 / 请期 / 亲迎'],
    links: [{ href: '/lucky-day', label: '择吉日' }, { href: '/invitation', label: '发喜帖' }, { href: '/wedding-dress', label: '挑喜服' }]
  },
  {
    route: '/community', name: '沉浸社区',
    title: '沉浸社区 · 把心事放进人海 | 520.baby 甜蜜联盟',
    description: '520.baby 沉浸社区：把心事放进人海，让万人替你见证。分享喜悦、告白与备婚故事。',
    h1: '沉浸社区',
    paragraphs: [
      '把心事放进人海，让万人替你见证。',
      '在 520.baby 甜蜜联盟社区分享喜悦、告白与备婚故事。'
    ],
    facts: ['定位：520.baby 的沉浸式社区', '主张：把心事放进人海，让万人替你见证'],
    links: [{ href: '/planet', label: '喜事星球' }, { href: '/city', label: '同城商家' }, { href: '/520', label: '520 世界告白日' }]
  },
  {
    route: '/invitation', name: '发喜帖',
    title: '发喜帖 · 在线制作电子喜帖与邀请函 | 520.baby 甜蜜联盟',
    description: '520.baby 发喜帖：覆盖喜事、战友、同学、商务 6 大场景的电子邀请函与喜帖模板，支持全渠道分享（小程序卡、海报、文案）与酒店宴会厅询价竞标。',
    h1: '发喜帖',
    paragraphs: [
      '不论喜事、战友、同学、商务——一份邀请函，全套聚会生态：电子邀请、商家竞标、纪念册、全渠道分享。',
      '6 大场景、独立模板，支持多场景邀请函与全渠道分享（小程序卡 / 海报 / 文案）。'
    ],
    facts: ['场景：喜事 / 战友 / 同学 / 商务等 6 大场景', '分享：小程序卡 / 海报 / 文案'],
    links: [{ href: '/invitation/templates', label: '看喜帖模板' }, { href: '/booklet', label: '写订婚书' }, { href: '/lucky-day', label: '择吉日' }]
  },
  {
    route: '/invitation/templates', name: '喜帖模板',
    title: '喜帖模板 · 海报排版一键出图 | 520.baby 甜蜜联盟',
    description: '520.baby 喜帖模板：婚礼、生日、聚会等场景的电子喜帖模板，海报排版一键出图，可保存到「我创建的」。',
    h1: '喜帖模板',
    paragraphs: [
      '搜索婚礼、生日、聚会等喜帖模板，海报排版、一键出图。',
      '模板可保存到「我创建的」「我发出的」，支持全渠道分享。'
    ],
    facts: ['场景：婚礼 / 生日 / 聚会', '能力：海报排版、一键出图'],
    links: [{ href: '/invitation', label: '发喜帖' }, { href: '/wedding-dress', label: '挑喜服' }, { href: '/booklet', label: '写订婚书' }]
  }
];

async function marketPage() {
  const tabs = await api('/api/market/tabs');
  if (!Array.isArray(tabs) || !tabs.length) return null;
  const title = '甜蜜集市 · 一站式备婚好物市集 | 520.baby 甜蜜联盟';
  const description = '520.baby 甜蜜集市：搜索影楼、酒店、花店、司仪等备婚商家，按业态（' + tabs.length + ' 类）浏览同城喜事服务。';
  const items = tabs.map((t) => '<li><a href="/market/' + esc(t.code) + '">' + esc((t.emoji ? t.emoji + ' ' : '') + t.name) + '</a>' + (t.subtitle ? ' — ' + esc(t.subtitle) : '') + '</li>').join('');
  const body = '<main data-prerender-body="market">' +
    '<h1>甜蜜集市</h1>' +
    '<p>一站式备婚好物市集：搜索影楼、酒店、花店、司仪等备婚商家。</p>' +
    '<ul>' + items + '</ul>' +
    '<p><a href="/city">按城市查看</a> · <a href="/alliance/apply">申请加入联盟</a></p>' +
    '</main>';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '甜蜜集市', item: SITE + '/market/' } ] },
      { '@type': 'CollectionPage', name: title, description, url: SITE + '/market/',
        isPartOf: { '@id': SITE + '/#website' },
        mainEntity: { '@type': 'ItemList', numberOfItems: tabs.length,
          itemListElement: tabs.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: SITE + '/market/' + t.code + '/' })) } }
    ]
  };
  return { title, description, canonical: SITE + '/market/', ld, body };
}

const PAGES = [ { route: '/city', build: cityPage }, { route: '/market', build: marketPage } ].concat(STATIC_PAGES.map((o) => ({ route: o.route, build: staticPage(o) })));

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
