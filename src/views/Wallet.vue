<!-- 喜糖 + 玫瑰钱包（沐燊 5:26 + 5:31 立 · 6/18 07:39 落地） -->
<!-- 双货币经济模型 · 文化锚（喜糖）+ 经济锚（玫瑰）-->
<template>
  <div class="wallet-page">
    <van-nav-bar title="我的喜事钱包" left-arrow @click-left="safeBack(router)" />

    <div class="balance-cards">
      <div class="balance-card joycoin-card">
        <div class="card-icon">🍬</div>
        <div class="card-info">
          <div class="card-label">喜糖余额（文化锚）</div>
          <div class="card-value" v-if="!balanceLoading">{{ balances.joycoin }} 🍬</div>
          <div class="card-value skeleton-line" v-else>— —</div>
          <div class="card-sub">1 场喜事 = 1 喜糖</div>
        </div>
      </div>

      <div class="balance-card rose-card">
        <div class="card-icon">🌹</div>
        <div class="card-info">
          <div class="card-label">玫瑰余额（经济锚）</div>
          <div class="card-value" v-if="!balanceLoading">{{ balances.rose }} 🌹</div>
          <div class="card-value skeleton-line" v-else>— —</div>
          <div class="card-sub">1 玫瑰 = 1 次广告曝光（0.1元）</div>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <van-button type="primary" block round @click="$router.push('/redemption')">
        🎁 兑换喜糖权益
      </van-button>
      <van-button type="warning" block round @click="$router.push('/rose-exchange')">
        💰 玫瑰兑换广告
      </van-button>
      <van-button type="default" block round @click="$router.push('/transfer')">
        💌 喜糖转账
      </van-button>
    </div>

    <div class="leaderboard-section">
      <van-tabs v-model:active="lbType" sticky>
        <van-tab title="喜糖榜" name="joycoin" />
        <van-tab title="玫瑰榜" name="rose" />
      </van-tabs>
      <div class="lb-list">
        <div v-for="(u, i) in leaderboard" :key="u.id || i" class="lb-item">
          <div :class="['lb-rank', 'rank-' + (i + 1)]">{{ i + 1 }}</div>
          <div class="lb-name">{{ u.nickname || ('用户 #' + u.id) }}</div>
          <div class="lb-score">{{ u.score || 0 }} {{ lbType === 'joycoin' ? '🍬' : '🌹' }}</div>
        </div>
        <div v-if="leaderboard.length === 0" class="lb-empty">
          <van-empty description="暂无数据" />
        </div>
      </div>
    </div>

    <div class="ledger-section">
      <van-tabs v-model:active="ledgerType" sticky>
        <van-tab title="喜糖流水" name="joycoin" />
        <van-tab title="玫瑰流水" name="rose" />
      </van-tabs>
      <div class="ledger-list">
        <div v-for="l in ledger" :key="l.id" class="ledger-item">
          <div class="ledger-main">
            <div class="ledger-type">{{ ledgerTypeName(l.type, l.ref_type) }}</div>
            <div class="ledger-note" v-if="l.note">{{ l.note }}</div>
          </div>
          <div :class="['ledger-amount', l.amount > 0 ? 'positive' : 'negative']">
            {{ l.amount > 0 ? '+' : '' }}{{ l.amount }}
          </div>
          <div class="ledger-time">{{ formatTimeAgo(l.created_at) }}</div>
        </div>
        <div v-if="ledger.length === 0" class="lb-empty">
          <van-empty :description="ledgerType === 'joycoin' ? '还没有喜糖流水' : '还没有玫瑰流水'" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getJoycoinBalance, getJoycoinLedger, getJoycoinLeaderboard, getRoseBalance, getRoseLedger } from '../api/joy.js'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
const balances = ref({ joycoin: 0, rose: 0 })
const ledger = ref([])
const leaderboard = ref([])
const lbType = ref('joycoin')
const ledgerType = ref('joycoin')
const balanceLoading = ref(true)
const ledgerLoading = ref(true)
const leaderboardLoading = ref(true)

const ledgerTypeName = (type, refType) => {
  if (refType === 'rose_send' || refType === 'rose_receive' || refType === 'rose_redeem_ad' || refType === 'rose_admin_grant') {
    const names = {
      4: '收到玫瑰', 7: '平台发放玫瑰', 11: '兑换广告', 16: '送玫瑰'
    }
    return names[type] || '玫瑰流水'
  }
  const names = {
    1: '发布喜事 +1 喜糖', 2: '精华追认', 3: '任务奖励', 4: '收到喜糖', 5: '活动奖励',
    6: '创作者激励', 7: '平台补偿', 11: '兑换广告', 12: '兑换优惠券',
    13: '兑换徽章', 14: '兑换周边', 15: '兑换 API', 16: '送出喜糖',
    17: '平台扣回', 18: '喜事撤销'
  }
  return names[type] || `喜糖 type=${type}`
}

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diffMs = now - d
  const min = Math.floor(diffMs / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min} 分钟前`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} 小时前`
  const day = Math.floor(h / 24)
  return `${day} 天前`
}

const loadBalances = async () => {
  try {
    const [jc, rs] = await Promise.all([getJoycoinBalance(), getRoseBalance()])
    if (jc.code === 0) balances.value.joycoin = jc.data.joycoin
    if (rs.code === 0) balances.value.rose = rs.data.rose
  } catch (err) {
    console.error(err)
  } finally {
    balanceLoading.value = false
  }
}

const loadLedger = async () => {
  ledgerLoading.value = true
  try {
    if (ledgerType.value === 'joycoin') {
      const res = await getJoycoinLedger({ limit: 50 })
      if (res.code === 0) ledger.value = res.data.list
    } else {
      const res = await getRoseLedger({ limit: 50 })
      if (res.code === 0) ledger.value = res.data.list
    }
  } catch (err) {
    console.error(err)
  } finally {
    ledgerLoading.value = false
  }
}

const loadLeaderboard = async () => {
  leaderboardLoading.value = true
  try {
    const res = await getJoycoinLeaderboard({ type: lbType.value, limit: 30 })
    if (res.code === 0) leaderboard.value = res.data.list
  } catch (err) {
    console.error(err)
  } finally {
    leaderboardLoading.value = false
  }
}

watch(lbType, loadLeaderboard)
watch(ledgerType, loadLedger)

onMounted(() => {
  loadBalances()
  loadLedger()
  loadLeaderboard()
})
</script>

<style scoped>
.wallet-page {
  min-height: 100vh;
  background: #f8f6f4;
  padding-bottom: 32px;
}
.balance-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 12px;
}
.balance-card {
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(60, 40, 20, 0.04);
}
.joycoin-card { border-left: 4px solid #c8344a; }
.rose-card { border-left: 4px solid #e91e63; }
.card-icon {
  font-size: 32px;
  line-height: 1;
}
.card-label {
  font-size: 12px;
  color: #6b6258;
  margin-bottom: 4px;
}
.card-value {
  font-size: 22px;
  font-weight: 700;
  color: #2a2a2a;
  min-height: 30px;
}
.skeleton-line {
  display: inline-block;
  width: 80px;
  height: 22px;
  border-radius: 6px;
  background: linear-gradient(90deg, #f0ece8 25%, #e6e0db 50%, #f0ece8 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.card-value {
  margin-bottom: 2px;
}
.card-sub {
  font-size: 11px;
  color: #9c948a;
}
.quick-actions {
  padding: 0 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}
.leaderboard-section, .ledger-section {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 12px 0;
}
.lb-list, .ledger-list {
  padding: 0 12px;
}
.lb-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0ebe5;
}
.lb-rank {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #f0ebe5;
  color: #6b6258;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-weight: 600;
}
.rank-1 { background: #c5a572; color: #fff; }
.rank-2 { background: #b0b0b0; color: #fff; }
.rank-3 { background: #cd7f32; color: #fff; }
.lb-name {
  flex: 1;
  font-size: 14px;
  color: #2a2a2a;
}
.lb-score {
  font-size: 14px;
  color: #c8344a;
  font-weight: 600;
}
.ledger-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0ebe5;
  gap: 12px;
}
.ledger-main {
  flex: 1;
}
.ledger-type {
  font-size: 14px;
  color: #2a2a2a;
  font-weight: 500;
  margin-bottom: 4px;
}
.ledger-note {
  font-size: 12px;
  color: #9c948a;
}
.ledger-amount {
  font-size: 16px;
  font-weight: 700;
  margin-right: 12px;
}
.ledger-amount.positive { color: #c8344a; }
.ledger-amount.negative { color: #6b6258; }
.ledger-time {
  font-size: 11px;
  color: #9c948a;
  min-width: 60px;
  text-align: right;
}
.lb-empty {
  padding: 32px 0;
}
</style>
