<template>
  <div class="booking-page">
    <van-nav-bar title="立即预约" left-arrow @click-left="$router.back()" />

    <div class="form-card" v-if="merchant">
      <div class="merchant-info">
        <div class="logo">{{ merchant.brand_name?.[0] }}</div>
        <div>
          <h3>{{ merchant.brand_name }}</h3>
          <p>{{ merchant.contact_phone }}</p>
        </div>
      </div>
    </div>

    <van-form @submit="onSubmit" class="booking-form">
      <van-cell-group inset>
        <van-field v-model="form.customer_name" label="姓名" placeholder="请输入您的姓名" required />
        <van-field v-model="form.customer_phone" label="电话" placeholder="请输入手机号" type="tel" required />
        <van-field v-model="form.booking_date" label="预约日期" placeholder="选择日期" type="date" />
        <van-field v-model="form.booking_count" label="人数" placeholder="请输入人数" type="number" />
        <van-field v-model="form.remark" label="备注" placeholder="其他要求" type="textarea" rows="2" />
      </van-cell-group>

      <!-- 定金设置提示 -->
      <div class="deposit-tip" v-if="merchant?.deposit_amount > 0">
        <van-icon name="info-o" />
        该商家定金金额：<strong>¥{{ merchant.deposit_amount }}</strong>，线下付款即可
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
import { showToast, showSuccessToast } from 'vant'

const route = useRoute()
const router = useRouter()
const merchantId = route.params.merchantId
const merchant = ref(null)
const submitting = ref(false)

const form = ref({
  customer_name: '',
  customer_phone: '',
  booking_date: '',
  booking_count: 1,
  remark: ''
})

onMounted(async () => {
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
    showToast('加载商家信息失败')
  }
})

const onSubmit = async () => {
  if (!form.value.customer_name || !form.value.customer_phone) {
    showToast('请填写姓名和电话')
    return
  }
  submitting.value = true
  try {
    await createOrder({
      merchant_id: merchantId,
      city_id: merchant.value?.city_id,
      ...form.value
    })
    showSuccessToast('预约成功')
    // 跳订单页:登录态→ 我的订单详情/列表;未登录态→ 订单详情
    setTimeout(() => {
      const isLoggedIn = !!localStorage.getItem('user_token')
      router.replace({ path: '/order', query: isLoggedIn ? { from: 'booking' } : { phone: form.value.customer_phone } })
    }, 1200)
  } catch (e) {
    showToast('提交失败，请重试')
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
}
.merchant-info h3 { font-size: 15px; margin: 0 0 4px; color: #333; }
.merchant-info p { font-size: 13px; color: #666; margin: 0; }
.booking-form { padding: 0 16px; }
.deposit-tip {
  display: flex; align-items: center; gap: 6px;
  margin: 12px 0; padding: 10px 14px; background: #fff7e6;
  border-radius: 8px; font-size: 13px; color: #99500;
}
.submit-btn { margin: 20px 0 10px; }
.disclaimer {
  font-size: 11px; color: #bbb; text-align: center; padding: 0 20px;
  margin: 0 0 30px;
}
</style>