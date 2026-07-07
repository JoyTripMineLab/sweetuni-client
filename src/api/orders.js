import api from './index'

// 用户/公开查询订单（按订单号 + 手机号）
// 后端真实端点：GET /orders/query?order_no=XXX&phone=XXX
// 原 /orders/user/list 不存在
export function getOrders(params) {
  // 兼容旧签名：params 形如 { order_no, phone } 或 { orderNo, phone }
  const { order_no, orderNo, phone } = params || {}
  return api.get('/orders/query', { params: { order_no: order_no || orderNo, phone } })
}

// 通过订单号 + 手机号查单个订单（订单详情页用）
export function getOrderDetail(orderNo, phone) {
  return api.get('/orders/query', { params: { order_no: orderNo, phone } })
}

// 【跨端互通·用户视角】登录后查自己的全部订单列表（user_token）
// 后端真实端点：GET /orders/my
// 返回分页：{list, total, page, limit, hasMore}
export function getMyOrders(params) {
  return api.get('/orders/my', { params: params || {} })
}

// 【跨端互通·用户视角】登录后查自己单个订单详情（user_token，按 id）
// 后端真实端点：GET /orders/my/:id
export function getMyOrderDetail(id) {
  return api.get(`/orders/my/${id}`)
}

// 商家查自己的订单列表（需 merchant_token）
// 后端真实端点：GET /orders/merchant/list
// 公开/用户视角查订单请用 getOrders()
export function getMerchantOrders(params) {
  return api.get('/orders/merchant/list', { params })
}

// 创建订单（公开端点）
// 后端真实端点：POST /orders/create
// 原 /orders 不存在
export function createOrder(data) {
  return api.post('/orders/create', data)
}
