// 知识库通用 API (沐燊 7/4 13:12 立 · 5 大类底座)
// 通用 client,所有知识库类目共享
import axios from 'axios'

const kbApi = axios.create({
  baseURL: '/api',
  timeout: 15000
})

kbApi.interceptors.response.use(
  res => res.data,
  err => Promise.reject(err)
)

// 5 大类索引
export function getKBCategories() { return kbApi.get('/knowledge/categories') }

// 知识库列表 (按 category 拉 phase + items)
export function getKnowledge(category) { return kbApi.get('/knowledge', { params: { category } }) }

// 单 phase 详情
export function getKBPhase(id) { return kbApi.get(`/knowledge/phases/${id}`) }

export default kbApi
