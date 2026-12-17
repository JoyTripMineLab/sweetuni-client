import axios from 'axios'
import { showToast, showFailToast, closeToast } from 'vant'

/**
 * 520.baby 用户端统一 axios 客户端
 * 2026-07-06 未央重写 · 三大修复:
 *   1. 加 request interceptor(自动附 user_token)
 *   2. 响应拦截器解 code 协议:code===0 → 保留 envelope 返 res.data;code!==0 → reject
 *   3. 401 自动清 token + 跳登录
 *
 * 兼容性:
 *   - 旧 view `const res = await api.get(...)` 然后 `if (res.code === 0 && res.data)` 仍能工作
 *   - 新 view 想拿 data 字段可直接 `const data = res.data`(已在 envelope 里)
 */
const api = axios.create({
  baseURL: '/api',
  timeout: 15000
})

// ============== 请求拦截器 ==============
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('user_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  err => Promise.reject(err)
)

// ============== 响应拦截器 ==============
let _loadingCount = 0
function showLoading() {
  if (_loadingCount === 0) {
    showToast({ type: 'loading', message: '加载中…', duration: 0, forbidClick: true })
  }
  _loadingCount++
}
function hideLoading() {
  _loadingCount = Math.max(0, _loadingCount - 1)
  if (_loadingCount === 0) {
    closeToast()
  }
}

api.interceptors.response.use(
  res => {
    hideLoading()
    const body = res.data
    // 后端协议: {code: 0, data: ...} | {code: 非0, message: '...'}
    if (body && typeof body.code === 'number') {
      if (body.code === 0) {
        // 成功:保持 envelope 原样返回(view 仍可用 res.code / res.data)
        return body
      }
      // 业务错误
      showFailToast(body.message || '请求失败')
      return Promise.reject(Object.assign(new Error(body.message || `code=${body.code}`), {
        code: body.code,
        data: body.data,
        errors: body.errors
      }))
    }
    // 兜底:无 code 字段,原样返回
    return body
  },
  err => {
    hideLoading()
    // 未央 2026-10-29 · Day 3: 用户主动取消的请求(AbortController)静默,不弹错误 toast
    if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
      return Promise.reject(err)
    }
    const status = err.response?.status
    const message = err.response?.data?.message || err.message

    if (status === 401) {
      // 未授权:清 token + 跳正式登录页
      // (2026-09-23 重构:不再跳 /personal 弹框,改为独立 /login 页面)
      const currentPath = window.location.pathname
      localStorage.removeItem('user_token')
      localStorage.removeItem('user_info')
      showFailToast('请先登录')
      if (currentPath !== '/login') {
        localStorage.setItem('redirect_after_login', currentPath + window.location.search)
        setTimeout(() => { window.dispatchEvent(new CustomEvent('app:unauthorized')) }, 600)
      }
    } else if (status === 403) {
      showFailToast('无权操作')
    } else if (status === 404) {
      showFailToast('资源不存在')
    } else if (status === 429) {
      showFailToast('请求过于频繁,请稍后再试')
    } else if (status >= 500) {
      showFailToast('服务繁忙,请稍后重试')
    } else {
      showFailToast(message || '网络异常')
    }
    return Promise.reject(err)
  }
)

// ============== 工具方法 ==============

/**
 * 带 loading 的请求包装(用于列表/详情页)
 * 用法:
 *   const data = await withLoading(api.get('/joy-events'))
 *   data 现在已经是 envelope:{code:0, data:{list:...}}
 */
export function withLoading(requestPromise) {
  showLoading()
  return requestPromise.finally(hideLoading)
}

/**
 * 短路取出 envelope.data(view 想直接拿业务数据时)
 * 用法:
 *   const list = await unwrapData(api.get('/joy-events'))
 */
export async function unwrapData(requestPromise) {
  const env = await requestPromise
  return env && typeof env === 'object' && 'code' in env ? env.data : env
}

// ============================================================
// 好物发布(原种草发布 · 沐燊 2026-09-23 拍板 · 选 A 完整闭环)
// ============================================================
export const goodItemsApi = {
  // 已发布好物 CRUD
  list: (params) => api.get('/good-items', { params }),
  detail: (id) => api.get(`/good-items/${id}`),
  create: (data) => api.post('/good-items', data),
  update: (id, data) => api.put(`/good-items/${id}`, data),
  remove: (id) => api.delete(`/good-items/${id}`),

  // 草稿(走专用子路由)
  drafts: () => api.get('/good-items/drafts/list'),
  draftDetail: (id) => api.get(`/good-items/drafts/${id}`),
  saveDraft: (data) => api.post('/good-items/drafts', data),
  deleteDraft: (id) => api.delete(`/good-items/drafts/${id}`),

  // AI 文案(Phase 2 · Coding Plan · 沐燊 2026-09-23 17:04 接入)
  // 2026-09-23 修复:豆包 vision 实测单图生成 ~33s,全局 15s 超时必挂,单独放宽到 100s
  aiCopy: (data) => api.post('/good-items/ai-copy', data, { timeout: 100000 }),

  // 未央 2026-11-04 · 结构化 AI 文案(标题/正文/联盟点评/话题标签 一次返回)
  // 沐燊 11/04 17:47 拍板:「AI 一并输出话题标签」→ PC 端 AI 弹窗承诺的四项终于齐了
  // 正文 400-600 字比旧版 80-120 字慢,超时 100s → 180s(nginx ai-copy location 240s)
  aiCopyStructured: (data) => api.post('/good-items/ai-copy', { ...data, structured: true }, { timeout: 220000 }),

  // 未央 2026-10-29 · B 方案 Day 3: 创作者 H5 智能填充(标题/介绍/标签/类别 一次返回)
  // vision+文案实测可达 49s,双 Key 降级最坏两轮 → 130s(nginx 专用 location 150s)
  aiSmartFill: (data, opts = {}) => api.post('/good-items/ai-smart-fill', data, {
    timeout: 220000,
    signal: opts.signal,
  }),

  // 2026-12-17 · 商品详情模板化 v1
  detailDraft: (content_json) => api.post('/good-items/detail-drafts', { content_json }),
  saveContent: (id, content_json, rev) => api.put(`/good-items/${id}/content`, { content_json, rev }),
  publishDetail: (id, payload = {}) => api.post(`/good-items/${id}/publish`, payload, { timeout: 120000 }),
  regenerateShareImage: (id) => api.post(`/good-items/${id}/share-image/regenerate`, {}, { timeout: 60000 }),
  detailV2: (id) => api.get(`/good-items/${id}/detail`)
}

// 2026-12-17 · 商品详情模板化 v1（模板 / 图片上传 / AI 文案）
export const detailTemplateApi = {
  get: (code = 'template-v1') => api.get(`/product-detail-templates/${code}`)
}
export const productImagesApi = {
  upload: (formData) => api.post('/upload/product-images', formData, { timeout: 120000 })
}
export const productCopyApi = {
  copy: (data) => api.post('/ai/product-copy', data, { timeout: 180000 })
}

// 统一发布(未央 2026-10-03 · 闲鱼模式 · 商品/UGC 分流 + 同步分发)
export const publishApi = {
  create: (data) => api.post('/publish', data, { timeout: 100000 }),

  // P2（2026-11-06）：发布能力 / 渠道 / 落地页
  options: () => api.get('/publish/options'),
  // 我的发布记录（含 draft/pending/approved/published/rejected）
  drafts: (params) => api.get('/publish/drafts', { params }),
  draftStats: () => api.get('/publish/drafts/stats'),
  // 驳回后重投（可带改过的 payload）
  resubmit: (id, payload) => api.post(`/publish/drafts/${id}/resubmit`, { payload }),
  // 审核结果通知
  notifications: (params) => api.get('/publish/notifications', { params }),
  readNotification: (id) => api.post(`/publish/notifications/${id}/read`),
  readAllNotifications: () => api.post('/publish/notifications/read-all')
}

// 甜蜜集市真实数据(未央 2026-10-03 · 发布 → merchant_products → 甜蜜集市展示)
export const marketApi = {
  tabs: () => api.get('/market/tabs'),
  blocks: (params) => api.get('/market/blocks', { params }),
  // P4 · 2026-11-06 甜蜜集市主题合集（瀑布流主题卡片）
  themes: (params) => api.get('/market/themes', { params }),
  theme: (id) => api.get(`/market/themes/${id}`),
  favoriteTheme: (id) => api.post(`/market/themes/${id}/favorite`),
}

// 未央 2026-10-08 · P1-3 AI 智能定价(行业基准)
export const pricingApi = {
  suggest: (data) => api.post('/pricing/suggest', data),
  baselines: () => api.get('/pricing/baselines'),
  factors: () => api.get('/pricing/factors'),
}

// 未央 2026-11-05 · 喜盟生态联动 Day 3:品牌卡数据 + 上线提醒/咨询合作留资
// 数据源 eco_brands(后端),失败时视图回落 src/data/ecoBrands.js 静态数据
export const ecoBrandsApi = {
  list: () => api.get('/eco-brands', { timeout: 8000 }),
  detail: (slug) => api.get(`/eco-brands/${encodeURIComponent(slug)}`, { timeout: 8000 }),
  lead: (slug, data) => api.post(`/eco-brands/${encodeURIComponent(slug)}/leads`, data, { timeout: 15000 }),
}

// 未央 2026-12-17 · 喜盟「加入联盟」入驻申请
export const allianceApi = {
  apply: (data) => api.post('/alliance-applications', data, { timeout: 15000 }),
}

export default api