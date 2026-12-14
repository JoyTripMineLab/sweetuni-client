<template>
  <div class="booking-page">
    <van-nav-bar title="立即预约" left-arrow @click-left="safeBack(router)" />

    <!-- 加载商家信息时骨架屏(2026-07-09 未央加) -->
    <div v-if="!merchant && !loadError" class="form-card skeleton-card">
      <div class="merchant-info">
        <div class="logo skeleton-block"></div>
        <div class="skeleton-text-group">
          <div class="skeleton-block skeleton-line w60"></div>
          <div class="skeleton-block skeleton-line w40"></div>
        </div>
      </div>
    </div>

    <!-- 商家信息 -->
    <div class="form-card" v-else-if="merchant">
      <div class="merchant-info">
        <div class="logo">{{ merchant.brand_name?.[0] }}</div>
        <div>
          <h3>{{ merchant.brand_name }}</h3>
          <p>{{ merchant.contact_phone }}</p>
        </div>
      </div>
    </div>

    <!-- 加载失败 -->
    <div v-else class="form-card error-card">
      <van-empty description="商家信息加载失败">
        <van-button round type="primary" size="small" @click="loadMerchant">重试</van-button>
      </van-empty>
    </div>

    <van-form @submit="onSubmit" class="booking-form" v-if="merchant">
      <van-cell-group inset>
        <van-field
          v-model="form.customer_name"
          label="姓名"
          placeholder="请输入您的姓名"
          maxlength="20"
          required
          :rules="[
            { required: true, message: '请输入姓名' },
            { pattern: /^[\u4e00-\u9fa5·a-zA-Z\s]{2,20}$/, message: '姓名需 2-20 字' }
          ]"
        />
        <van-field
          v-model="form.customer_phone"
          label="电话"
          placeholder="请输入手机号"
          type="tel"
          maxlength="11"
          required
          :rules="[
            { required: true, message: '请输入手机号' },
            { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
          ]"
        />
        <van-field
          v-model="form.booking_date"
          label="预约日期"
          placeholder="选择日期"
          type="date"
          :min-date="new Date()"
        />
        <van-field
          v-model.number="form.booking_count"
          label="人数"
          placeholder="请输入人数"
          type="number"
          :rules="[{ pattern: /^[1-9]\d{0,2}$/, message: '1-999 人的整数' }]"
        />
        <van-field
          v-model="form.remark"
          label="备注"
          placeholder="其他要求(选填)"
          type="textarea"
          rows="2"
          maxlength="200"
          show-word-limit
        />
      </van-cell-group>

      <!-- 定金设置提示 -->
      <div class="deposit-tip" v-if="merchant.deposit_amount > 0">
        <van-icon name="info-o" />
        <span>
          该商家定金金额：<strong class="deposit-amount">¥{{ merchant.deposit_amount }}</strong>
          <span class="deposit-hint">· 线下付款即可</span>
        </span>
      </div>

      <div class="submit-btn">
        <van-button type="primary" block native-type="submit" :loading="submitting">
          提交预约
        </van-button>
      </div>

      <!-- 合规免责 -->
      <p class="disclaimer">
        提交预约即表示同意平台服务条款。本平台仅提供信息展示，线下交易与平台无关。
      </p>
    </van-form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMerchantDetail } from '../api/merchants'
import { createOrder } from '../api/orders'
import { showToast, showSuccessToast, showDialog } from 'vant'

import { safeBack } from '../utils/safeStorage'
const route = useRoute()
const router = useRouter()
const merchantId = route.params.merchantId
const merchant = ref(null)
const submitting = ref(false)
const loadError = ref(false)

const form = ref({
  customer_name: '',
  customer_phone: '',
  booking_date: '',
  booking_count: 1,
  remark: ''
})

// 自动保存草稿(2026-07-09 未央加:输了一半退出回来还在)
function saveDraft() {
  try {
    localStorage.setItem('booking_draft', JSON.stringify({
      merchantId, form: form.value, ts: Date.now()
    }))
  } catch (e) { /* 忽略 quota 错误 */ }
}
function loadDraft() {
  try {
    const raw = localStorage.getItem('booking_draft')
    if (!raw) return
    const draft = JSON.parse(raw)
    // 仅当草稿是同一个商家时恢复
    if (draft.merchantId === merchantId && draft.form) {
      form.value = { ...form.value, ...draft.form }
      showToast({ message: '已恢复上次填写', duration: 1500 })
    }
  } catch (e) { /* ignore */ }
}
function clearDraft() {
  localStorage.removeItem('booking_draft')
}

async function loadMerchant() {
  loadError.value = false
  try {
    const res = await getMerchantDetail(merchantId)
    merchant.value = res.data
    // 若已登录,自动填上自己手机号(如有)
    if (localStorage.getItem('user_token') && merchant.value && !form.value.customer_phone) {
      const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}')
      if (userInfo.phone) form.value.customer_phone = userInfo.phone
      if (userInfo.nickname) form.value.customer_name = userInfo.nickname
    }
  } catch (e) {
    loadError.value = true
  }
}

onMounted(() => {
  loadDraft()
  loadMerchant()
  // 监听表单变化自动存草稿
  setInterval(saveDraft, 3000)
})

const onSubmit = async () => {
  submitting.value = true
  try {
    await createOrder({
      merchant_id: merchantId,
      city_id: merchant.value?.city_id,
      ...form.value
    })
    clearDraft()
    showSuccessToast({ message: '预约成功', duration: 1000 })
    // 跳订单页:登录态→ 我的订单详情/列表;未登录态→ 订单详情
    setTimeout(() => {
      const isLoggedIn = !!localStorage.getItem('user_token')
      router.replace({
        path: '/order',
        query: isLoggedIn
          ? { from: 'booking' }
          : { phone: form.value.customer_phone }
      })
    }, 800)
  } catch (e) {
    showDialog({
      title: '提交失败',
      message: e?.message || '请稍后重试',
      showCancelButton: true,
      confirmButtonText: '重试'
    }).catch(() => {})
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.booking-page { background: #faf7f5; min-height: 100vh; }
.form-card {
  background: #fff; padding: 16px; margin-bottom: 12px;
}
.merchant-info { display: flex; align-items: center; gap: 12px; }
.logo {
  width: 48px; height: 48px; border-radius: 8px;
  background: #e85d75; color: #fff; font-size: 20px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.merchant-info h3 { font-size: 15px; margin: 0 0 4px; color: #333; }
.merchant-info p { font-size: 13px; color: #666; margin: 0; }

/* 骨架屏 */
.skeleton-card .skeleton-block {
  background: linear-gradient(90deg, #f2f2f2 25%, #e8e8e8 50%, #f2f2f2 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
  border-radius: 6px;
}
.skeleton-card .logo { background: #f2f2f2; color: transparent; }
.skeleton-text-group { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.skeleton-line { height: 14px; }
.skeleton-line.w60 { width: 60%; }
.skeleton-line.w40 { width: 40%; height: 12px; }
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.error-card { background: transparent; box-shadow: none; }

.booking-form { padding: 0 16px; }
.deposit-tip {
  display: flex; align-items: center; gap: 6px;
  margin: 12px 0; padding: 10px 14px; background: #fff7e6;
  border-radius: 8px; font-size: 13px; color: #99500;
}
.deposit-amount {
  color: #e85d75;
  font-size: 16px;
  font-weight: 700;
  margin: 0 2px;
}
.deposit-hint { color: #999; font-size: 12px; }
.submit-btn { margin: 20px 0 10px; }
.disclaimer {
  font-size: 11px; color: #bbb; text-align: center; padding: 0 20px;
  margin: 0 0 30px;
}
</style>