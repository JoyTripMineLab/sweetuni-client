// 喜事宇宙 API 客户端（沐燊 5:24-5:37 + 6/18 06:22 落地）
// 沐燊 5:26 立"双货币" + 5:31 立"统一激励" + 6/8 第一性原理

import axios from 'axios'

const joyApi = axios.create({
  baseURL: '/api',
  timeout: 15000
})

joyApi.interceptors.request.use(config => {
  const token = localStorage.getItem('user_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

joyApi.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('user_token')
    }
    return Promise.reject(err)
  }
)

// ============================================================
// 用户系统
// ============================================================
export function userRegister(data) { return joyApi.post('/users/register', data) }
export function userLogin(data) { return joyApi.post('/users/login', data) }
// 手机号 + 验证码 登录（沐燊 7/18 08:15 拍板）
export function sendPhoneCode(data) { return joyApi.post('/auth/send-code', data) }
export function loginByPhone(data) { return joyApi.post('/users/login-phone', data) }
export function getUserMe() { return joyApi.get('/users/me') }
export function updateUserMe(data) { return joyApi.put('/users/me', data) }
export function getUserProfile(id) { return joyApi.get(`/users/${id}`) }

// ============================================================
// 喜事系统
// ============================================================
export function publishJoyEvent(data) { return joyApi.post('/joy-events', data) }
export function getJoyEvents(params) { return joyApi.get('/joy-events', { params }) }
export function getJoyEvent(id) { return joyApi.get(`/joy-events/${id}`) }
export function interactJoyEvent(id, data) { return joyApi.post(`/joy-events/${id}/interact`, data) }
export function getJoyEventInteractions(id, params) { return joyApi.get(`/joy-events/${id}/interactions`, { params }) }
export function reportJoyEvent(id, data) { return joyApi.post(`/joy-events/${id}/report`, data) }

// ============================================================
// 喜糖系统
// ============================================================
export function getJoycoinBalance() { return joyApi.get('/joycoin/balance') }
export function getJoycoinLedger(params) { return joyApi.get('/joycoin/ledger', { params }) }
export function transferJoycoin(data) { return joyApi.post('/joycoin/transfer', data) }
export function getJoycoinLeaderboard(params) { return joyApi.get('/joycoin/leaderboard', { params }) }
export function redeemJoycoin(data) { return joyApi.post('/joycoin/redeem', data) }
export function getJoycoinRedemptions(params) { return joyApi.get('/joycoin/redemptions', { params }) }
export function getJoycoinTypes() { return joyApi.get('/joycoin/types') }

// ============================================================
// 玫瑰系统
// ============================================================
export function getRoseBalance() { return joyApi.get('/rose/balance') }
export function sendRose(data) { return joyApi.post('/rose/send', data) }
export function redeemRoseAd(data) { return joyApi.post('/rose/redeem-ad', data) }
export function getRoseLedger(params) { return joyApi.get('/rose/ledger', { params }) }

// ============================================================
// 喜事类型（沐燊 5:18 立的"全生命周期"）
// ============================================================
export const JOY_TYPES = [
  { value: 'engagement', label: '💍 订婚', weight: 3 },
  { value: 'wedding', label: '💒 婚礼', weight: 3 },
  { value: 'proposal', label: '💝 求婚', weight: 2 },
  { value: 'anniversary', label: '🎂 纪念日', weight: 1 },
  { value: 'pregnancy', label: '🤰 怀孕', weight: 3 },
  { value: 'birth', label: '👶 出生', weight: 3 },
  { value: 'full_moon', label: '🌕 满月', weight: 2 },
  { value: 'one_year_old', label: '🎈 周岁', weight: 2 },
  { value: 'moving', label: '🏠 乔迁', weight: 2 },
  { value: 'renovation', label: '🔨 装修完工', weight: 2 },
  { value: 'graduation', label: '🎓 毕业', weight: 2 },
  { value: 'exam_pass', label: '✅ 考试通过', weight: 1 },
  { value: 'promotion', label: '📈 升职', weight: 2 },
  { value: 'business_start', label: '🚀 创业', weight: 2 },
  { value: 'ipo', label: '🏆 上市', weight: 3 },
  { value: 'eightieth', label: '👴 八十大寿', weight: 3 },
  { value: 'hundredth', label: '💯 百岁宴', weight: 3 },
  { value: 'spring_festival', label: '🧧 春节喜事', weight: 1 },
  { value: 'mid_autumn', label: '🥮 中秋团圆', weight: 1 },
  { value: 'qixi', label: '💕 七夕', weight: 1 },
  { value: 'confession', label: '💌 告白', weight: 2 },
  { value: 'couple', label: '💑 情侣', weight: 2 },
  { value: 'letter', label: '✉️ 陌生人来信', weight: 1 },
  { value: 'baby', label: '👶 宝贝计划', weight: 2 },
  { value: 'achievement', label: '🏅 小成就', weight: 1 },
  { value: 'special_day', label: '✨ 特殊日子', weight: 1 }
]

export default joyApi
