// 宝贝计划 · 备孕专家 + 母婴商家对接 API
// 未央 2026-07-17 23:13 板块 7 增补
import axios from 'axios'

const babyApi = axios.create({
  baseURL: '/api',
  timeout: 15000
})
babyApi.interceptors.response.use(
  res => res.data,
  err => Promise.reject(err)
)

// 5 大端点
export function getBabyExperts()       { return babyApi.get('/baby/experts') }
export function getBabyExpert(id)      { return babyApi.get(`/baby/expert/${id}`) }
export function getBabyTimeline()      { return babyApi.get('/baby/timeline') }
export function getBabyChecklist()     { return babyApi.get('/baby/checklist') }
export function getBabyMerchants()     { return babyApi.get('/baby/merchants') }
export function postBabyConsultation(d){ return babyApi.post('/baby/consultation', d) }

export default babyApi
