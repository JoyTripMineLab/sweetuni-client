<!-- 玫瑰兑换广告页（沐燊 5:26 立的 0.1元/次 · 6/18 07:39 落地） -->
<!-- 1 玫瑰 = 1 次朋友圈广告曝光（0.1元） -->
<template>
  <div class="rose-page">
    <van-nav-bar title="玫瑰兑换广告" left-arrow @click-left="safeBack(router)" />

    <div class="balance-card">
      <div class="balance-icon">🌹</div>
      <div class="balance-info">
        <div class="balance-label">玫瑰余额</div>
        <div class="balance-value">{{ balance.rose }} 朵</div>
      </div>
    </div>

    <div class="info-card">
      <div class="info-title">📢 兑换规则</div>
      <div class="info-line">• 1 玫瑰 = 1 次朋友圈广告曝光（0.1元）</div>
      <div class="info-line">• 单次最多兑换 10,000 次曝光</div>
      <div class="info-line">• 兑换后等待朋友圈广告实际投放</div>
      <div class="info-line">• 投放由沐燊朋友圈广告开户后启动</div>
    </div>

    <van-cell-group inset>
      <van-field
        v-model.number="quantity"
        type="number"
        label="兑换数量"
        placeholder="请输入次数"
        :min="1"
        :max="10000"
      />
      <van-cell title="预计消耗" :value="quantity + ' 朵玫瑰'" />
      <van-cell title="预计曝光价值" :value="(quantity * 0.1).toFixed(2) + ' 元'" />
      <van-cell title="投放内容" :value="adContent || '请在下方填写'" />
    </van-cell-group>

    <van-cell-group inset>
      <van-field
        v-model="adContent"
        label="广告内容"
        type="textarea"
        rows="3"
        placeholder="例如：我的喜事：未央 6/18 沐燊 5:24-5:37 立的喜事宇宙"
        maxlength="100"
        show-word-limit
      />
    </van-cell-group>

    <div class="action-bar">
      <van-button
        type="warning"
        block
        round
        :loading="loading"
        :disabled="!quantity || quantity > balance.rose"
        @click="onSubmit"
      >
        兑换 {{ quantity }} 玫瑰 = {{ (quantity * 0.1).toFixed(2) }} 元广告
      </van-button>
    </div>

    <div class="rose-tip">
      <van-icon name="info-o" />
      <span>玫瑰是平台经济锚，将爱意变成影响力 ❤️</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showSuccessToast, showToast } from 'vant'
import { getRoseBalance, redeemRoseAd } from '../api/joy.js'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
const balance = ref({ rose: 0 })
const quantity = ref(100)
const adContent = ref('')
const loading = ref(false)

const loadBalance = async () => {
  try {
    const res = await getRoseBalance()
    if (res.code === 0) balance.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const onSubmit = async () => {
  if (!quantity.value || quantity.value < 1) {
    showToast('请输入兑换数量')
    return
  }
  if (quantity.value > balance.value.rose) {
    showToast('玫瑰余额不足')
    return
  }
  if (!adContent.value.trim()) {
    showToast('请填写广告内容')
    return
  }
  loading.value = true
  try {
    const res = await redeemRoseAd({
      quantity: quantity.value,
      ad_content: adContent.value
    })
    if (res.code === 0) {
      showSuccessToast(`兑换成功！消耗 ${res.data.rose_cost} 玫瑰`)
      loadBalance()
    } else {
      showToast(res.message || '兑换失败')
    }
  } catch (err) {
    showToast(err.response?.data?.message || '兑换失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadBalance()
})
</script>

<style scoped>
.rose-page {
  min-height: 100vh;
  background: #f8f6f4;
  padding-bottom: 32px;
}
.balance-card {
  margin: 12px;
  padding: 20px;
  background: linear-gradient(135deg, #e91e63 0%, #ad1457 100%);
  color: #fff;
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 4px 16px rgba(233, 30, 99, 0.18);
}
.balance-icon {
  font-size: 48px;
  line-height: 1;
}
.balance-label {
  font-size: 13px;
  opacity: 0.85;
  margin-bottom: 4px;
}
.balance-value {
  font-size: 28px;
  font-weight: 700;
}
.info-card {
  margin: 0 12px 12px;
  padding: 16px;
  background: #fff;
  border-radius: 14px;
}
.info-title {
  font-size: 14px;
  font-weight: 600;
  color: #2a2a2a;
  margin-bottom: 8px;
}
.info-line {
  font-size: 13px;
  color: #6b6258;
  line-height: 1.8;
}
.action-bar {
  padding: 16px 12px;
}
.rose-tip {
  margin: 0 12px;
  padding: 12px 16px;
  background: rgba(233, 30, 99, 0.06);
  border-radius: 10px;
  font-size: 13px;
  color: #6b4a55;
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
