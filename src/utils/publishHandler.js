/**
 * 统一发布按钮处理 · 沐燊 7/12 09:05 拍板方案 A
 * 2026-11-06 P1 改造：改为读取 GET /api/publish/options 决定去向（模板由服务端权威下发）
 *
 * 逻辑(身份自动分流,无需用户选择):
 *   1. 已登录（merchant_token 或 user_token）→ 拉 /api/publish/options
 *        · 有 user.story      → 跳 /publish?type=wedding&template=user.story（喜事/社区投稿）
 *        · 有 merchant.product → 跳 /merchant/products/create?template=merchant.product
 *        · 有 admin.ops        → 跳运营端（P3 上线后生效）
 *        · 只有未上线模板      → 提示"该能力即将开放"
 *   2. 未登录 → 弹登录确认窗 → 确认后跳 /personal
 *   3. options 接口不可用（老版本后端/网络异常）→ 回落到旧的前端 token 判断，保证可用
 *
 * 用法:
 *   <button @click="publishHandler(router)">发布</button>
 *
 * 身份拦截保证:
 *   - 普通用户永远走不到 /merchant/products/create（服务端 options 不含 merchant 模板，前端也不给入口）
 *   - 真实判权在服务端 L2 template-gate，本函数只决定 UI 去向，不是权限边界
 */
import { showToast, showConfirmDialog } from 'vant'
import axios from 'axios'

const MERCHANT_PUBLISH_URL = '/merchant/products/create'
const USER_PUBLISH_URL = '/publish?type=wedding'

/** 模板 → 前端页面（未列出的模板视为"暂无前端入口"） */
const TEMPLATE_ROUTES = {
  'user.story': (code) => `${USER_PUBLISH_URL}&template=${encodeURIComponent(code)}`,
  'merchant.product': (code) => `${MERCHANT_PUBLISH_URL}?template=${encodeURIComponent(code)}`,
  // P3：运营模板前端上线后在此登记
  // 'admin.ops': (code) => `/admin/ops/publish?template=${encodeURIComponent(code)}`,
}

const CACHE_MS = 60 * 1000
let cache = { at: 0, token: '', data: null }

function authToken() {
  return localStorage.getItem('user_token') || localStorage.getItem('merchant_token') || ''
}

/**
 * 拉当前身份可用模板（60s 内存缓存，避免每次点发布都请求）
 * @returns {Promise<{identity:object, templates:Array}|null>} 失败返回 null（调用方回落旧逻辑）
 */
export async function getPublishOptions({ force = false } = {}) {
  const token = authToken()
  if (!token) return null
  if (!force && cache.data && cache.token === token && Date.now() - cache.at < CACHE_MS) {
    return cache.data
  }
  try {
    // 直连 axios（不走 api/index.js 拦截器）：options 只是 UI 决策辅助，
    // 失败要静默回落，不能让全局错误 toast 干扰"点发布"这个动作
    const res = await axios.get('/api/publish/options', {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 8000,
    })
    const body = res?.data
    const data = body && body.code === 0 ? body.data : null
    if (data && Array.isArray(data.templates)) {
      cache = { at: Date.now(), token, data }
      return data
    }
    return null
  } catch (e) {
    // options 不可用不应阻塞发布：返回 null，由调用方回落
    return null
  }
}

/** 清除缓存（登录态变化时调用） */
export function clearPublishOptionsCache() {
  cache = { at: 0, token: '', data: null }
}

function fallbackRoute(router) {
  const merchantToken = localStorage.getItem('merchant_token')
  const userToken = localStorage.getItem('user_token')

  if (merchantToken) {
    showToast({ message: '正在打开商家发布端…', duration: 600 })
    setTimeout(() => { window.location.href = MERCHANT_PUBLISH_URL }, 250)
    return
  }
  if (!userToken) {
    askLogin(router)
    return
  }
  router.push(USER_PUBLISH_URL)
}

function askLogin(router) {
  showConfirmDialog({
    title: '请先登录',
    message: '发布喜事需要登录您的账户',
    confirmButtonText: '去登录',
    cancelButtonText: '取消',
  }).then(() => {
    router.push('/personal')
  }).catch(() => {})
}

export async function publishHandler(router) {
  if (!router) return

  const userToken = localStorage.getItem('user_token')
  const merchantToken = localStorage.getItem('merchant_token')

  // ─── 路径 1:未登录 → 弹登录窗 ───
  if (!userToken && !merchantToken) {
    askLogin(router)
    return
  }

  // ─── 路径 2:已登录 → 按服务端下发的模板决定去向 ───
  const opts = await getPublishOptions()
  if (!opts) {
    // 后端 options 不可用：回落旧逻辑，保证按钮始终可用
    fallbackRoute(router)
    return
  }

  const implemented = opts.templates.filter((t) => t.implemented)
  const routable = implemented.filter((t) => TEMPLATE_ROUTES[t.code])

  if (!routable.length) {
    if (implemented.length) {
      showToast({ message: '该能力即将开放，敬请期待', duration: 1800 })
    } else {
      showToast({ message: '当前账号暂无可用发布模板', duration: 1800 })
    }
    return
  }

  // 优先级：商家商品 > 用户内容（复合身份时商家先发商品）
  const order = ['merchant.product', 'user.story']
  const picked =
    routable.find((t) => t.code === order[0]) ||
    routable.find((t) => t.code === order[1]) ||
    routable[0]

  const url = TEMPLATE_ROUTES[picked.code](picked.code)
  showToast({ message: '正在打开发布页…', duration: 600 })
  setTimeout(() => {
    if (url.startsWith('/merchant')) window.location.href = url
    else router.push(url)
  }, 200)
}

export default publishHandler
