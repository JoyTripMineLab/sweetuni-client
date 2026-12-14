<!--
  Invitation.vue · 全场景邀请函入口页
  沐燊 7/9 14:28 PRD · 第一阶段: 6 大场景入口 + 我的邀请函
  原婚嫁喜帖编辑器保留在 /invitation/wedding 子路由
-->
<template>
  <div class="invitation-home">
    <van-nav-bar title="发喜帖 · 全场景邀请函" left-arrow @click-left="safeBack(router)" />

    <!-- Hero -->
    <div class="hero">
      <div class="hero-title">不论喜事、战友、同学、商务</div>
      <div class="hero-title-2">一份邀请函，全套聚会生态</div>
      <div class="hero-sub">电子邀请 · 商家竞标 · 纪念册 · 全渠道分享</div>
    </div>

    <!-- 未央 2026-12-04 · 模板推荐流入口（复刻婚贝推荐页） -->
    <div class="tpl-entry" @click="goTemplates">
      <div class="tpl-entry-left">
        <div class="tpl-entry-title">精选喜帖模板</div>
        <div class="tpl-entry-sub">热门爆款 · 限时免费 · 开发者共创上新</div>
      </div>
      <div class="tpl-entry-cta">去选模板 ›</div>
    </div>

    <!-- 6 大场景入口(横向滚动卡片) -->
    <div class="scenes-section">
      <div class="section-h">
        <span>选择场景</span>
        <span class="section-tip">6 大场景 · 独立模板</span>
      </div>

      <div v-if="scenes.length === 0 && scenesLoading" class="scenes-skel">
        <div v-for="i in 6" :key="i" class="scene-skel-card"></div>
      </div>

      <div v-else-if="scenes.length === 0" class="scenes-empty">
        <EmptyState preset="generic" title="场景加载失败" tip="请检查网络后重试" @action="loadScenes">
          <van-button round type="primary" size="small">重试</van-button>
        </EmptyState>
      </div>

      <div v-else class="scenes-grid">
        <div
          v-for="s in scenes"
          :key="s.code"
          class="scene-card"
          :style="{ '--scene-color': s.color }"
          @click="onSceneSelect(s)"
        >
          <div class="scene-icon">{{ s.icon }}</div>
          <div class="scene-label">{{ s.label }}</div>
          <div class="scene-desc">{{ s.description }}</div>
          <div class="scene-cta">开始发起 ›</div>
        </div>
      </div>
    </div>

    <!-- 我的邀请函 -->
    <div class="my-section">
      <div class="section-h">
        <span>我的邀请函</span>
        <span v-if="myList.length > 0" class="badge-count">{{ myList.length }}</span>
      </div>

      <div v-if="myLoading" class="my-skel">
        <div v-for="i in 2" :key="i" class="my-skel-card"></div>
      </div>

      <div v-else-if="myList.length === 0" class="my-empty">
        <EmptyState preset="events" title="还没有邀请函" tip="选一个场景，发起你的第一场聚会">
          <van-button round type="primary" size="small" @click="scrollToScenes">选场景</van-button>
        </EmptyState>
      </div>

      <div v-else class="my-list">
        <div v-for="ev in myList" :key="ev.id" class="my-card" @click="openMy(ev)">
          <div class="my-card-left" :style="{ background: ev.cover_color || '#e8477c' }">
            <div class="my-card-icon">{{ sceneIcon(ev.scene) }}</div>
            <div class="my-card-scene">{{ sceneLabel(ev.scene) }}</div>
          </div>
          <div class="my-card-right">
            <div class="my-card-title">{{ ev.title }}</div>
            <div class="my-card-meta">
              <span v-if="ev.start_at">📅 {{ fmtDate(ev.start_at) }}</span>
              <span v-else>📅 日期待定</span>
              <span>📍 {{ ev.address || '地点待定' }}</span>
            </div>
            <div class="my-card-foot">
              <span class="status-badge" :class="'status-' + ev.status">
                {{ statusText(ev.status) }}
              </span>
              <span class="my-card-arrow">查看 ›</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 二期功能预告 -->
    <div class="roadmap">
      <div class="roadmap-title">🛣️ 即将上线</div>
      <div class="roadmap-list">
        <div class="roadmap-item done">
          <span class="dot"></span>
          <span class="text">多场景邀请函模板</span>
          <span class="badge">已上线</span>
        </div>
        <div class="roadmap-item">
          <span class="dot"></span>
          <span class="text">全渠道分享(小程序卡 / 海报 / 文案)</span>
          <span class="hint">第 1 阶段末</span>
        </div>
        <div class="roadmap-item">
          <span class="dot"></span>
          <span class="text">酒店宴会厅询价竞标</span>
          <span class="hint">第 2 阶段</span>
        </div>
        <div class="roadmap-item">
          <span class="dot"></span>
          <span class="text">全域伴手礼商城</span>
          <span class="hint">第 2 阶段</span>
        </div>
        <div class="roadmap-item">
          <span class="dot"></span>
          <span class="text">电子纪念册 + 实体邮寄</span>
          <span class="hint">第 3-4 阶段</span>
        </div>
        <div class="roadmap-item">
          <span class="dot"></span>
          <span class="text">商家赞助 + 全品类招标</span>
          <span class="hint">第 4 阶段</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import EmptyState from '../components/EmptyState.vue'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
const scenes = ref([])
const scenesLoading = ref(true)
const myList = ref([])
const myLoading = ref(true)

async function loadScenes() {
  scenesLoading.value = true
  try {
    const res = await fetch('/api/party-events/scenes').then(r => r.json())
    if (res.code === 0) scenes.value = res.data.list
  } catch (e) {
    showToast('场景加载失败')
  } finally {
    scenesLoading.value = false
  }
}

async function loadMy() {
  if (!localStorage.getItem('user_token')) {
    myLoading.value = false
    return
  }
  myLoading.value = true
  try {
    const res = await fetch('/api/party-events/my', {
      headers: { Authorization: 'Bearer ' + localStorage.getItem('user_token') }
    }).then(r => r.json())
    if (res.code === 0) myList.value = res.data.list
  } catch (e) {
    // 静默,空态会兜底
  } finally {
    myLoading.value = false
  }
}

function sceneIcon(code) {
  const map = { wedding: '🎊', military: '🎖️', school: '🎓', business: '💼', casual: '🍻', custom: '✨' }
  return map[code] || '✨'
}
function sceneLabel(code) {
  const map = { wedding: '喜事宴请', military: '战友聚会', school: '校园同学', business: '商务官方', casual: '休闲社交', custom: '自定义' }
  return map[code] || code
}
function statusText(s) {
  return { draft: '草稿', published: '已发布', archived: '已归档' }[s] || s
}
function fmtDate(d) {
  if (!d) return ''
  const dt = new Date(d)
  return `${dt.getMonth() + 1}/${dt.getDate()} ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}`
}

// 未央 2026-12-04 · 跳模板推荐页
function goTemplates() {
  router.push('/invitation/templates')
}

function onSceneSelect(s) {
  if (s.code === 'wedding') {
    // 喜事宴请 → 跳现有婚嫁编辑器(零回归)
    router.push('/invitation/wedding')
  } else {
    // 其他 5 个场景 → 跳新建 party 编辑器
    router.push('/party/new?scene=' + s.code)
  }
}

function openMy(ev) {
  router.push('/party/' + ev.id)
}

function scrollToScenes() {
  document.querySelector('.scenes-section')?.scrollIntoView({ behavior: 'smooth' })
}

onMounted(() => {
  document.title = '发喜帖 · 全场景邀请函 · 520.baby'
  loadScenes()
  loadMy()
})
</script>

<style scoped>
.invitation-home { background: #faf7f5; min-height: 100vh; padding-bottom: 40px; }

/* 未央 2026-12-04 · 模板推荐流入口卡片 */
.tpl-entry {
  margin: 12px 12px 0;
  padding: 16px 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #e8477c 0%, #f5a623 100%);
  color: #fff;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 6px 16px rgba(232, 71, 124, 0.25);
}
.tpl-entry-title { font-size: 16px; font-weight: 700; }
.tpl-entry-sub { margin-top: 4px; font-size: 11px; opacity: 0.9; }
.tpl-entry-cta { font-size: 13px; font-weight: 600; white-space: nowrap; }

/* Hero */
.hero {
  background: linear-gradient(135deg, #e8477c 0%, #f5a623 100%);
  padding: 24px 20px 32px;
  color: #fff;
}
.hero-title { font-size: 17px; font-weight: 600; opacity: 0.95; }
.hero-title-2 { font-size: 22px; font-weight: 800; margin: 4px 0 8px; }
.hero-sub { font-size: 13px; opacity: 0.85; }

/* Section 通用 */
.section-h {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 16px 12px;
  font-size: 16px;
  font-weight: 700;
  color: #333;
}
.section-tip { font-size: 12px; color: #999; font-weight: 400; }
.badge-count {
  background: #e8477c;
  color: #fff;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 600;
}

/* 6 大场景 2 列网格 */
.scenes-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 0 16px;
}
.scene-card {
  background: #fff;
  border-radius: 14px;
  padding: 16px 14px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  border-top: 3px solid var(--scene-color);
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.scene-card:active { transform: scale(0.97); }
.scene-icon {
  font-size: 36px;
  margin-bottom: 8px;
}
.scene-label {
  font-size: 16px;
  font-weight: 700;
  color: var(--scene-color);
  margin-bottom: 4px;
}
.scene-desc {
  font-size: 11px;
  color: #999;
  line-height: 1.5;
  margin-bottom: 10px;
  height: 33px;
  overflow: hidden;
}
.scene-cta {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

/* Skeleton */
.scenes-skel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 0 16px;
}
.scene-skel-card {
  height: 120px;
  border-radius: 14px;
  background: linear-gradient(90deg, #f2f2f2 25%, #e8e8e8 50%, #f2f2f2 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* 我的邀请函 */
.my-list { padding: 0 16px; display: flex; flex-direction: column; gap: 12px; }
.my-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.my-card-left {
  width: 88px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  padding: 12px 8px;
}
.my-card-icon { font-size: 28px; margin-bottom: 4px; }
.my-card-scene { font-size: 11px; opacity: 0.9; }
.my-card-right { flex: 1; padding: 12px 14px; min-width: 0; }
.my-card-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.my-card-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 11px;
  color: #888;
  margin-bottom: 8px;
}
.my-card-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.status-badge {
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 8px;
  font-weight: 500;
}
.status-draft { background: #fff3e0; color: #d46b08; }
.status-published { background: #f6ffed; color: #389e0d; }
.status-archived { background: #f5f5f5; color: #999; }
.my-card-arrow { font-size: 12px; color: #c92a42; }

.my-skel { padding: 0 16px; display: flex; flex-direction: column; gap: 12px; }
.my-skel-card {
  height: 84px;
  border-radius: 12px;
  background: linear-gradient(90deg, #f2f2f2 25%, #e8e8e8 50%, #f2f2f2 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.my-empty, .scenes-empty {
  background: #fff;
  border-radius: 12px;
  margin: 0 16px;
}

/* 路线图 */
.roadmap {
  margin: 24px 16px 16px;
  padding: 16px;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.roadmap-title {
  font-size: 14px;
  font-weight: 700;
  color: #333;
  margin-bottom: 12px;
}
.roadmap-list { display: flex; flex-direction: column; gap: 10px; }
.roadmap-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #555;
}
.roadmap-item .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ddd;
  flex-shrink: 0;
}
.roadmap-item.done .dot { background: #52c41a; }
.roadmap-item .text { flex: 1; }
.roadmap-item.done .text { color: #333; font-weight: 500; }
.roadmap-item .hint {
  font-size: 11px;
  color: #999;
  background: #f5f5f5;
  padding: 2px 8px;
  border-radius: 8px;
}
.roadmap-item .badge {
  font-size: 10px;
  color: #fff;
  background: #52c41a;
  padding: 2px 8px;
  border-radius: 8px;
  font-weight: 600;
}
</style>