// 板块主视觉 API（沐燊 Phase 2 · 后端 subagent 落地）
// 数据源：/var/www/sweet-alliance/api/src/routes/industries.js
// 表：industries_meta（industry_code, banner_image_url, default_bg_color, subtitle）

import api from './index'

// 公开 — 单个板块 meta
export function getIndustryMeta(code) {
  return api.get(`/industries/${code}/meta`)
}

// 公开 — 全部板块 meta（首页瀑布流用）
export function getAllIndustriesMeta() {
  return api.get('/industries/meta/all')
}