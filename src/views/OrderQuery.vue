<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMyOrders, getMyOrderDetail, getOrderDetail } from '../api/orders'
import { showToast, showSuccessToast } from 'vant'

import { safeBack } from '../utils/safeStorage'
const route = useRoute()
const router = useRouter()

// 视图模式：'list'(我的订单) | 'detail'(订单详情) | 'manual'(手动查询)
const view = ref('list')
const loading = ref(false)
const list = ref([])
const order = ref(null)
const notFound = ref(false)

// 登录态：user_token 存在
const userToken = ref(localStorage.getItem('user_token') || '')

// 详情模式：单一订单
// 手动查询表单字段
const formOrderNo = ref(route.query.order_no || '')
const formPhone = ref(route.query.phone || '')

// 状态过滤（仅列表视图用）
const statusTab = ref('')  // '' = 全部

// 状态文案 + 配色映射（跨端共用）
const statusMap = {
  pending:     { label: '待支付定金', color: '#ff9800', icon: '⏳', tip: '请尽快线下支付定金，支付后商家会确认到账' },
  paid_deposit:{ label: '已付定金',   color: '#4caf50', icon: '✅', tip: '商家已收到定金，期待您的大日子' },
  confirmed:   { label: '已确认档期', color: '#2196f3', icon: '📅', tip: '档期已锁定，如需变更请联系商家' },
  completed:   { label: '订单完成',   color: '#9c27b0', icon: '🎉', tip: '欢迎留下您对这次服务的评价' },
  cancelled:   { label: '已取消',     color: '#999',    icon: '❌', tip: '订单已取消' }
}

const tabs = [
  { name: '', label: '全部' },
  { name: 'pending', label: '待付定金' },
  { name: 'paid_deposit', label: '已付定金' },
  { name: 'confirmed', label: '已确认' },
  { name: 'completed', label: '已完成' },
  { name: 'cancelled', label: '已取消' }
]

// ============== 列表（登录态用） ==============
async function loadList() {
  if (!userToken.value) {
    view.value = 'manual'
    return
  }
  loading.value = true
  try {
    const params = { limit: 50 }
    if (statusTab.value) params.status = statusTab.value
    const res = await getMyOrders(params)
    list.value = res.data?.list || []
  } catch (e) {
    showToast('加载订单失败')
    list.value = []
  } finally {
    loading.value = false
  }
}

// ============== 详情（登录态 + 未登录态共用） ==============
async function loadDetailById(id) {
  loading.value = true
  notFound.value = false
  try {
    if (userToken.value) {
      // 登录态：用 user_token 查自己的
      const res = await getMyOrderDetail(id)
      order.value = res.data
    } else {
      showToast('请先登录或输入订单号查询')
      view.value = 'manual'
      return
    }
  } catch (e) {
    if (e.code === 404 || e.response?.status === 404) {
      notFound.value = true
    } else {
      showToast('加载失败')
    }
  } finally {
    loading.value = false
  }
}

async function manualQuery() {
  if (!formOrderNo.value || !formPhone.value) {
    showToast('请输入订单号和手机号')
    return
  }
  if (!/^1\d{10}$/.test(formPhone.value)) {
    showToast('请输入正确的手机号')
    return
  }
  loading.value = true
  notFound.value = false
  order.value = null
  try {
    const res = await getOrderDetail(formOrderNo.value, formPhone.value)
    order.value = res.data
    view.value = 'detail'
  } catch (e) {
    if (e.code === 404 || e.response?.status === 404) {
      notFound.value = true
    } else {
      showToast('查询失败，请稍后再试')
    }
  } finally {
    loading.value = false
  }
}

// ============== 切换 ==============
function switchToDetail(id) {
  view.value = 'detail'
  order.value = null
  loadDetailById(id)
}

function switchToList() {
  view.value = 'list'
  order.value = null
  notFound.value = false
  loadList()
}

function switchToManual() {
  view.value = 'manual'
  order.value = null
  notFound.value = false
}

function fmtDate(d) {
  if (!d) return '-'
  // 兼容 ISO 字符串 + 日期对象 + YYYY-MM-DD
  const dt = new Date(d)
  if (isNaN(dt.getTime())) return d
  return dt.toLocaleString('zh-CN', { hour12: false })
}

function fmtBookingDate(d) {
  if (!d) return '待定'
  // 处理 ISO 时间戳（MySQL DATE 被 mysql2 转为 Date 对象）
  if (typeof d === 'string' && d.match(/^\d{4}-\d{2}-\d{2}/)) {
    return d.substring(0, 10)
  }
  const dt = new Date(d)
  if (isNaN(dt.getTime())) return d
  return dt.toLocaleDateString('zh-CN')
}

onMounted(async () => {
  document.title = '订单查询 · 甜蜜联盟'

  // 路由 query 决定进入模式
  const qid = route.query.id
  const qfrom = route.query.from

  if (qid) {
    // ?id=xxx → 直接进入详情
    view.value = 'detail'
    await loadDetailById(qid)
  } else if (userToken.value) {
    // 登录 → 列表
    view.value = 'list'
    await loadList()
    if (qfrom === 'booking') {
      showSuccessToast('下单成功！请与商家线下确认定金')
    }
  } else {
    // 未登录 → 手动查询表单
    view.value = 'manual'
  }
})
</script>

<template>
  <div class="order-query-page">
    <van-nav-bar
      :title="view === 'detail' ? '订单详情' : '订单查询'"
      left-arrow
      @click-left="view === 'detail' ? switchToList() : safeBack(router)"
    >
      <template #right>
        <span v-if="userToken && view === 'list'" class="nav-action" @click="switchToManual">手动查询</span>
        <span v-if="view === 'manual' && userToken" class="nav-action" @click="switchToList">我的订单</span>
      </template>
    </van-nav-bar>

    <!-- ============== 列表视图（登录态） ============== -->
    <template v-if="view === 'list'">
      <van-tabs v-model:active="statusTab" @change="loadList" sticky>
        <van-tab v-for="t in tabs" :key="t.name" :title="t.label" :name="t.name" />
      </van-tabs>

      <!-- 骨架屏(2026-07-09 未央加:加载中时显示假数据) -->
      <div v-if="loading" class="skeleton-list">
        <div v-for="i in 4" :key="'sk'+i" class="skeleton-card">
          <div class="skeleton-line w70"></div>
          <div class="skeleton-line w40"></div>
          <div class="skeleton-line w50"></div>
        </div>
      </div>

      <div v-else-if="list.length === 0" class="empty-card">
        <div style="font-size: 64px; opacity: 0.5;">📋</div>
        <div class="empty-title">还没有订单</div>
        <div class="empty-tip">去市场看看有没有心仪的商家吧</div>
        <van-button round type="primary" @click="$router.push('/market')">去逛逛</van-button>
      </div>

      <div v-else class="list">
        <div v-for="o in list" :key="o.id" class="list-card" @click="switchToDetail(o.id)">
          <div class="list-row1">
            <span class="list-merchant">{{ o.brand_name }}</span>
            <span class="list-status" :style="{ color: statusMap[o.status]?.color || '#999' }">
              {{ statusMap[o.status]?.label || o.status }}
            </span>
          </div>
          <div class="list-row2">
            <span>📅 {{ fmtBookingDate(o.booking_date) }}</span>
            <span>👥 {{ o.booking_count }} 人</span>
            <span v-if="o.deposit_amount > 0">💰 ¥{{ Number(o.deposit_amount).toFixed(0) }}</span>
          </div>
          <div class="list-row3">
            <span class="list-orderno">{{ o.order_no }}</span>
            <span class="list-time">{{ fmtDate(o.created_at) }}</span>
          </div>
        </div>
        <div class="list-footer-tip">共 {{ list.length }} 个订单 · 下拉可手动刷新</div>
      </div>
    </template>

    <!-- ============== 详情视图（共用） ============== -->
    <template v-else-if="view === 'detail'">
      <div v-if="order" class="order-card">
        <div class="order-status">
          <div class="status-icon">{{ statusMap[order.status]?.icon }}</div>
          <div class="status-label" :style="{ color: statusMap[order.status]?.color }">
            {{ statusMap[order.status]?.label }}
          </div>
          <div class="status-tip">{{ statusMap[order.status]?.tip }}</div>
        </div>

        <div class="order-no-card">
          <div class="order-no-label">订单号</div>
          <div class="order-no-value">{{ order.order_no }}</div>
        </div>

        <div class="section">
          <h3>📍 预约信息</h3>
          <div class="info-row">
            <span class="info-key">商家</span>
            <span class="info-val">{{ order.brand_name }}</span>
          </div>
          <div class="info-row">
            <span class="info-key">城市</span>
            <span class="info-val">{{ order.city_name }}</span>
          </div>
          <div class="info-row">
            <span class="info-key">预约日期</span>
            <span class="info-val">{{ fmtBookingDate(order.booking_date) }}</span>
          </div>
          <div class="info-row">
            <span class="info-key">人数</span>
            <span class="info-val">{{ order.booking_count }} 人</span>
          </div>
          <div v-if="order.remark" class="info-row">
            <span class="info-key">备注</span>
            <span class="info-val">{{ order.remark }}</span>
          </div>
        </div>

        <div class="section">
          <h3>👤 联系信息</h3>
          <div class="info-row">
            <span class="info-key">预约人</span>
            <span class="info-val">{{ order.customer_name }}</span>
          </div>
          <div class="info-row">
            <span class="info-key">手机号</span>
            <span class="info-val">{{ order.customer_phone }}</span>
          </div>
          <div class="info-row">
            <span class="info-key">商家电话</span>
            <span class="info-val">{{ order.merchant_phone }}</span>
          </div>
        </div>

        <div class="section">
          <h3>💰 费用信息</h3>
          <div class="info-row">
            <span class="info-key">定金金额</span>
            <span class="info-val price">¥{{ Number(order.deposit_amount || 0).toFixed(2) }}</span>
          </div>
          <div class="info-row">
            <span class="info-key">定金状态</span>
            <span class="info-val" :style="{ color: order.deposit_paid ? '#4caf50' : '#ff9800' }">
              {{ order.deposit_paid ? '已支付' : '待支付' }}
            </span>
          </div>
          <div v-if="order.paid_at" class="info-row">
            <span class="info-key">支付时间</span>
            <span class="info-val">{{ fmtDate(order.paid_at) }}</span>
          </div>
        </div>

        <div class="section">
          <h3>📅 时间线</h3>
          <div class="info-row">
            <span class="info-key">下单时间</span>
            <span class="info-val">{{ fmtDate(order.created_at) }}</span>
          </div>
          <div v-if="order.updated_at && order.updated_at !== order.created_at" class="info-row">
            <span class="info-key">最后更新</span>
            <span class="info-val">{{ fmtDate(order.updated_at) }}</span>
          </div>
        </div>

        <div class="detail-actions">
          <van-button v-if="userToken" round plain type="primary" @click="loadDetailById(order.id)">
            🔄 刷新状态
          </van-button>
          <van-button v-if="order.merchant_phone" round type="primary" @click="window.location.href = 'tel:' + order.merchant_phone">
            📞 联系商家
          </van-button>
        </div>
      </div>

      <div v-else-if="notFound" class="empty-card">
        <div style="font-size: 64px; opacity: 0.5;">🔍</div>
        <div class="empty-title">未找到订单</div>
        <div class="empty-tip">请检查订单号与手机号是否正确</div>
        <van-button round type="primary" @click="switchToManual">重新查询</van-button>
      </div>

      <div v-else class="empty-card">
        <van-loading />
      </div>
    </template>

    <!-- ============== 手动查询表单（未登录态 / 切换） ============== -->
    <template v-else-if="view === 'manual'">
      <div class="query-card">
        <div class="form-title">🔍 输入信息查询订单</div>
        <van-cell-group inset>
          <van-field v-model="formOrderNo" label="订单号" placeholder="SA 开头的订单号" clearable />
          <van-field v-model="formPhone" label="手机号" placeholder="下单时的手机号" type="tel" maxlength="11" clearable />
        </van-cell-group>
        <van-button type="primary" block round :loading="loading" @click="manualQuery" class="query-btn">
          查询订单
        </van-button>
        <p class="hint">💡 订单号在预约成功后通过短信发送</p>
        <p class="hint">💡 登录后可直接查看「我的订单」，无需每次输入</p>
      </div>

      <div v-if="notFound" class="empty-card">
        <div style="font-size: 64px; opacity: 0.5;">🔍</div>
        <div class="empty-title">未找到订单</div>
        <div class="empty-tip">请检查订单号与手机号是否正确</div>
        <van-button round type="primary" @click="manualQuery" class="retry-btn">重新查询</van-button>
      </div>
    </template>

    <div class="footer-tip">
      <div>🛡 本平台仅提供信息展示，线下交易由您与商家自行完成</div>
    </div>
  </div>
</template>

<style scoped>
.order-query-page { background: #faf7f5; min-height: 100vh; padding-bottom: 40px; }
.nav-action { font-size: 13px; color: #1989fa; cursor: pointer; }
.loading-center { display: flex; justify-content: center; padding: 40px; color: #999; }

/* 骨架屏样式(2026-07-09 未央加) */
.skeleton-list { padding: 12px 16px; display: flex; flex-direction: column; gap: 12px; }
.skeleton-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.skeleton-line {
  height: 14px;
  border-radius: 4px;
  background: linear-gradient(90deg, #f2f2f2 25%, #e8e8e8 50%, #f2f2f2 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
.skeleton-line.w70 { width: 70%; }
.skeleton-line.w50 { width: 50%; }
.skeleton-line.w40 { width: 40%; }
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ===== 列表 ===== */
.list { padding: 12px 16px; display: flex; flex-direction: column; gap: 10px; }
.list-card {
  background: #fff; border-radius: 12px; padding: 14px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04); cursor: pointer; transition: transform 0.1s;
}
.list-card:active { transform: scale(0.98); background: #fafafa; }
.list-row1 { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.list-merchant { font-size: 15px; font-weight: 600; color: #333; }
.list-status { font-size: 13px; font-weight: 500; }
.list-row2 {
  display: flex; gap: 12px; font-size: 12px; color: #888;
  margin-bottom: 8px; flex-wrap: wrap;
}
.list-row3 { display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px dashed #f0f0f0; }
.list-orderno { font-family: 'SF Mono', Monaco, monospace; font-size: 11px; color: #999; }
.list-time { font-size: 11px; color: #bbb; }
.list-footer-tip { text-align: center; font-size: 11px; color: #bbb; padding: 16px 0; }

/* ===== 详情 ===== */
.order-card { background: white; margin: 16px; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(232,71,124,0.08); }
.order-status { text-align: center; padding: 24px 16px; background: linear-gradient(135deg, #fce4ec, #fff); }
.status-icon { font-size: 48px; }
.status-label { font-size: 20px; font-weight: 600; margin: 8px 0 4px; }
.status-tip { font-size: 13px; color: #888; }
.order-no-card { padding: 16px; background: #fafafa; border-bottom: 1px dashed #eee; }
.order-no-label { font-size: 12px; color: #999; margin-bottom: 4px; }
.order-no-value { font-family: 'SF Mono', Monaco, monospace; font-size: 15px; color: #333; letter-spacing: 0.5px; }
.section { padding: 16px; border-bottom: 1px solid #f5f5f5; }
.section:last-of-type { border-bottom: none; }
.section h3 { font-size: 14px; color: #666; margin: 0 0 12px; font-weight: 600; }
.info-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; font-size: 14px; }
.info-key { color: #999; }
.info-val { color: #333; max-width: 60%; text-align: right; word-break: break-all; }
.info-val.price { color: #e85d75; font-weight: 600; font-size: 16px; }
.detail-actions { padding: 16px; display: flex; gap: 12px; }
.detail-actions .van-button { flex: 1; }

/* ===== 手动查询 ===== */
.query-card { background: white; margin: 16px; border-radius: 12px; padding: 16px 0 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.form-title { font-size: 15px; font-weight: 600; padding: 0 16px 12px; color: #333; }
.query-btn { width: calc(100% - 32px); margin: 16px 16px 0; }
.hint { text-align: center; font-size: 12px; color: #999; margin: 8px 16px 0; }

/* ===== 通用空状态 ===== */
.empty-card {
  background: white; margin: 16px; border-radius: 12px;
  padding: 40px 20px; text-align: center;
}
.empty-title { font-size: 16px; font-weight: 600; margin: 12px 0 4px; color: #333; }
.empty-tip { font-size: 13px; color: #999; margin-bottom: 16px; }
.retry-btn { width: 50%; }

.footer-tip { text-align: center; font-size: 11px; color: #bbb; padding: 20px; }
</style>