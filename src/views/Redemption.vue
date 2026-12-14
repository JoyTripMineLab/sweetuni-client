<!-- 喜糖兑换页（沐燊 5:26 + 5:31 立 · 6/18 07:39 落地） -->
<!-- 5 类兑换：广告/优惠券/徽章/周边/API -->
<template>
  <div class="redemption-page">
    <van-nav-bar title="喜糖兑换" left-arrow @click-left="safeBack(router)" />

    <div class="balance-tip">
      <span class="tip-icon">🍬</span>
      <span>当前喜糖余额：<strong>{{ balances.joycoin || 0 }}</strong> 喜糖</span>
    </div>

    <div class="redemption-list">
      <div v-for="r in redemptionTypes" :key="r.type" class="redemption-card">
        <div class="r-icon">{{ r.icon }}</div>
        <div class="r-info">
          <div class="r-name">{{ r.name }}</div>
          <div class="r-value">{{ r.value }}</div>
          <div class="r-cost">{{ r.cost_per_unit }} 喜糖 / {{ r.unit }}</div>
        </div>
        <van-button
          type="primary"
          size="small"
          :disabled="!canAfford(r.cost_per_unit)"
          @click="onRedeem(r)"
        >
          兑换
        </van-button>
      </div>
    </div>

    <div class="redemption-tips">
      <van-cell-group inset title="兑换须知">
        <van-cell title="广告曝光" label="1 玫瑰 = 1 次广告（0.1元）" />
        <van-cell title="喜事优惠券" label="商家入驻时使用，100 喜糖/张" />
        <van-cell title="喜事徽章" label="10 喜糖/枚，身份标识" />
        <van-cell title="喜事周边" label="1000 喜糖/件，喜服/喜帖/红盖头" />
        <van-cell title="喜事数据库 API" label="100 喜糖/次，Agent 友好预留" />
      </van-cell-group>
    </div>

    <van-dialog
      v-model:show="showDialog"
      :title="`兑换 ${currentItem?.name || ''}`"
      show-cancel-button
      @confirm="confirmRedeem"
    >
      <div class="dialog-content">
        <div class="dialog-line">
          <span>消耗：</span>
          <strong>{{ costTotal }} 喜糖</strong>
        </div>
        <div class="dialog-line">
          <span>兑换数量：</span>
          <van-stepper v-model="quantity" :min="1" :max="100" />
        </div>
      </div>
    </van-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showSuccessToast, showToast, showConfirmDialog } from 'vant'
import { getJoycoinBalance, redeemJoycoin } from '../api/joy.js'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
const balances = ref({ joycoin: 0, rose: 0 })
const redemptionTypes = ref([])
const quantity = ref(1)
const currentItem = ref(null)
const showDialog = ref(false)

const costTotal = computed(() => (currentItem.value?.cost_per_unit || 0) * quantity.value)
const canAfford = (cost) => (balances.value.joycoin || 0) >= cost

const onRedeem = (r) => {
  if (!canAfford(r.cost_per_unit)) {
    showToast('喜糖余额不足')
    return
  }
  currentItem.value = r
  quantity.value = 1
  showDialog.value = true
}

const confirmRedeem = async () => {
  if (!currentItem.value) return
  try {
    const res = await redeemJoycoin({
      type: currentItem.value.type,
      quantity: quantity.value,
      joycoin_cost: costTotal.value
    })
    if (res.code === 0) {
      showSuccessToast(`兑换成功！消耗 ${res.data.joycoin_cost} 喜糖`)
      loadBalance()
    } else {
      showToast(res.message || '兑换失败')
    }
  } catch (err) {
    showToast(err.response?.data?.message || '兑换失败')
  }
}

const loadBalance = async () => {
  try {
    const res = await getJoycoinBalance()
    if (res.code === 0) balances.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const loadTypes = async () => {
  // 硬编码 5 类（也可以从 API 拿）
  redemptionTypes.value = [
    { type: 1, name: '广告曝光', icon: '📢', value: '0.1元/次（朋友圈广告）', unit: '次', cost_per_unit: 1 },
    { type: 2, name: '喜事优惠券', icon: '🎫', value: '商家入驻优惠券', unit: '张', cost_per_unit: 100 },
    { type: 3, name: '喜事徽章', icon: '🏅', value: '身份徽章', unit: '枚', cost_per_unit: 10 },
    { type: 4, name: '喜事周边', icon: '👘', value: '喜服/喜帖/红盖头', unit: '件', cost_per_unit: 1000 },
    { type: 5, name: '喜事数据库 API', icon: '🤖', value: 'Agent 友好预留', unit: '次', cost_per_unit: 100 }
  ]
}

onMounted(() => {
  loadBalance()
  loadTypes()
})
</script>

<style scoped>
.redemption-page {
  min-height: 100vh;
  background: #f8f6f4;
  padding-bottom: 32px;
}
.balance-tip {
  margin: 12px;
  padding: 14px 18px;
  background: #fff;
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  color: #3b1f2a;
}
.tip-icon {
  font-size: 24px;
}
.redemption-list {
  margin: 0 12px;
}
.redemption-card {
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(60, 40, 20, 0.04);
}
.r-icon {
  font-size: 32px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(200, 52, 74, 0.06);
  border-radius: 12px;
}
.r-info {
  flex: 1;
}
.r-name {
  font-size: 16px;
  font-weight: 600;
  color: #2a2a2a;
  margin-bottom: 4px;
}
.r-value {
  font-size: 12px;
  color: #6b6258;
  margin-bottom: 4px;
}
.r-cost {
  font-size: 13px;
  color: #c8344a;
  font-weight: 600;
}
.redemption-tips {
  margin-top: 16px;
}
.dialog-content {
  padding: 16px;
}
.dialog-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}
</style>
