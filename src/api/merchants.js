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

export function getMerchantBySubdomain(subdomain) {
  return api.get(`/merchants/shop/${subdomain}`)
}

export function getMerchantDetail(id) {
  return api.get(`/merchants/shop/${id}`)
}

export function getMerchantProducts(merchantId) {
  return api.get(`/merchants/shop/${merchantId}`)
}

export function getMerchantCases(merchantId) {
  return api.get(`/merchants/shop/${merchantId}`)
}

export function registerMerchant(data) {
  return api.post('/auth/merchant/register', data)
}