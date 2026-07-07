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
    const status = err.response?.status
    const message = err.response?.data?.message || err.message

    if (status === 401) {
      // 未授权:清 token + 跳登录
      localStorage.removeItem('user_token')
      localStorage.removeItem('user_info')
      showFailToast('请先登录')
      // 用 hash 路由跳登录
      if (window.location.hash !== '#/personal') {
        setTimeout(() => { window.location.hash = '#/personal' }, 600)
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

export default api