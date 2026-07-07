import api from './index'

export function getCities() {
  return api.get('/cities')
}

export function getMerchants(params) {
  return api.get('/merchants/list', { params })
}

export function getMerchantsByIndustry(industry, city) {
  return api.get('/merchants/list', { params: { industry, city } })
}

// 商家店铺详情（含商家信息 + 嵌套 products + qrcodes）
// 后端真实端点：GET /merchants/shop/:subdomain
// 说明：products/cases 在同一响应里嵌套返回，前端调用 getMerchantBySubdomain 后从返回的 data.products 取即可
export function getMerchantBySubdomain(subdomain) {
  return api.get(`/merchants/shop/${subdomain}`)
}

// 兼容旧调用：商品列表其实是店铺详情响应里的 products 子数组
// 前端改用 getMerchantShop(subdomain) 然后读 .products
export function getMerchantProducts(subdomain) {
  return api.get(`/merchants/shop/${subdomain}`)
}

// 兼容旧调用：getMerchantDetail(id) = getMerchantShop(id)
// 后端 /merchants/shop/:subdomain 同时支持 subdomain 和 id 两种参数
export function getMerchantDetail(id) {
  return api.get(`/merchants/shop/${id}`)
}

// 兼容旧调用：案例列表后端暂无独立端点，返回空数组占位
// TODO(T2+): 后端加 GET /merchants/cases/:subdomain
export function getMerchantCases(subdomain) {
  return Promise.resolve({ code: 0, data: [] })
}

export function registerMerchant(data) {
  return api.post('/auth/merchant/register', data)
}

// === 新：商家列表项（已登录用户视角） ===
export function getMerchantShop(subdomain) {
  return api.get(`/merchants/shop/${subdomain}`)
}
