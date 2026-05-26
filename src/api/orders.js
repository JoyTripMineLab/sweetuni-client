import api from './index'

export function getOrders(params) {
  return api.get('/orders/user/list', { params })
}

export function createOrder(data) {
  return api.post('/orders', data)
}

export function getOrderDetail(orderId) {
  return api.get(`/orders/${orderId}`)
}