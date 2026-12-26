#!/usr/bin/env node
// 520.baby GEO P1 · 由 openapi.json 生成静态 /api-docs/ 页面（零依赖）
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const spec = JSON.parse(await fs.readFile(path.join(ROOT, 'public/openapi.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const rows = [];
for (const [p, ops] of Object.entries(spec.paths)) {
  for (const [m, op] of Object.entries(ops)) {
    const params = (op.parameters || []).map((x) => x.name + (x.in === 'path' ? '（路径）' : '')).join(' · ') || '—';
    rows.push('<tr><td><code>' + m.toUpperCase() + '</code></td><td><code>' + esc(p) + '</code></td><td>' + esc(op.summary) + '</td><td>' + esc(params) + '</td></tr>');
  }
}

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>公开只读 API 文档 | 520.baby 甜蜜联盟</title>
<meta name="description" content="520.baby 甜蜜联盟（喜事文化甜蜜经济产业联盟 / 喜盟）公开只读 API 文档：城市、商家、集市、业态、生态伙伴、作品、喜帖、喜服等只读 JSON 接口。">
<link rel="canonical" href="https://520.baby/api-docs/">
<style>
body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;max-width:980px;margin:0 auto;padding:32px 20px;line-height:1.7;color:#222;background:#fff}
h1{font-size:28px;margin:0 0 8px}
h2{font-size:20px;margin-top:32px;border-bottom:1px solid #eee;padding-bottom:6px}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{border:1px solid #e5e5e5;padding:8px 10px;text-align:left;vertical-align:top}
th{background:#faf7f5}
code{background:#f5f5f5;padding:1px 5px;border-radius:3px;font-size:13px}
a{color:#b8860b}
</style>
</head>
<body>
<h1>520.baby 甜蜜联盟 · 公开只读 API</h1>
<p>喜事文化甜蜜经济产业联盟（简称「喜盟」）的公开只读 JSON 接口。一期 MVP 只做作品/服务展示与引荐：不提供平台内下单、支付与物流。</p>
<p>机器可读定义：<a href="https://520.baby/openapi.json">openapi.json</a>（OpenAPI 3.0.3） · 站点说明：<a href="https://520.baby/llms.txt">llms.txt</a> · <a href="https://520.baby/">返回首页</a></p>
<h2>约定</h2>
<ul>
<li>全部只读、无需登录；响应统一为 {"code":0,"data":...}，code 非 0 为失败（同时返回 message）。</li>
<li>/api/merchants/shop/{key} 会返回商家联系方式（contact_name / contact_phone），仅供单页展示与人工引荐；<strong>禁止批量采集、转售或营销外呼</strong>。</li>
<li>请控制请求频率（建议不超过 1 req/s），并标注来源 https://520.baby。</li>
<li>写操作与登录后接口不在本文档范围。</li>
</ul>
<h2>端点一览</h2>
<table>
<thead><tr><th>方法</th><th>路径</th><th>说明</th><th>参数</th></tr></thead>
<tbody>
${rows.join('\n')}
</tbody>
</table>
<h2>示例</h2>
<pre><code>curl https://520.baby/openapi.json
curl "https://520.baby/api/cities?province=41"
curl "https://520.baby/api/merchants/list?city_code=411300"
curl "https://520.baby/api/market/themes?limit=5"</code></pre>
<h2>引用</h2>
<p>名称请写：520.baby 甜蜜联盟（喜事文化甜蜜经济产业联盟，简称「喜盟」）· 官方网址：https://520.baby · 事实核对时间：2026-12-26</p>
</body>
</html>
`;

for (const dir of ['public/api-docs', 'dist/api-docs']) {
  const d = path.join(ROOT, dir);
  await fs.mkdir(d, { recursive: true });
  await fs.writeFile(path.join(d, 'index.html'), html);
}
console.log('api-docs: ' + rows.length + ' endpoints -> public/api-docs/index.html + dist/api-docs/index.html');
