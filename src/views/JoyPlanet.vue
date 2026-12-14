<!--
  JoyPlanet.vue · 喜事星球 (沐燊 7/13 S2)
  沐燊 7/13 13:43 "开干" + 13:40 5 大板块架构 · 喜事内容生态 · 沉浸式社区
  - 不 = 喜事宇宙改名（喜事宇宙 = /feed，喜事星球 = 沉浸式社区）
  - 5 tab: 推荐 / 最新 / 关注 / 同城 / 话题
-->
<template>
  <div class="jp-page">

    <!-- Top Nav -->
    <van-nav-bar title="喜事星球" left-arrow fixed transparent @click-left="goBack">
      <template #right>
        <span class="jp-nav-publish" @click="onPublish">+ 发布</span>
      </template>
    </van-nav-bar>

    <!-- Hero Banner · 沉浸式 -->
    <section class="jp-hero">
      <div class="jp-hero-stars">
        <span class="jp-star" v-for="(s, i) in 30" :key="i" :style="starStyle(i)">{{ s }}</span>
      </div>
      <div class="jp-hero-content">
        <div class="jp-hero-emoji">🪐</div>
        <div class="jp-hero-title">喜事星球</div>
        <div class="jp-hero-sub">每颗心都是一个星球 · 一起闪烁</div>
        <div class="jp-hero-stats">
          <div class="jp-hero-stat"><span class="jp-stat-num">12,580</span><span class="jp-stat-label">颗星球</span></div>
          <div class="jp-hero-stat-divider"></div>
          <div class="jp-hero-stat"><span class="jp-stat-num">86,402</span><span class="jp-stat-label">件喜事</span></div>
          <div class="jp-hero-stat-divider"></div>
          <div class="jp-hero-stat"><span class="jp-stat-num">32</span><span class="jp-stat-label">座城市</span></div>
        </div>
      </div>
    </section>

    <!-- 5 大 tab -->
    <div class="jp-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="jp-tab-item"
        :class="{ active: currentTab === tab.key }"
        @click="currentTab = tab.key"
      >
        <span class="jp-tab-emoji">{{ tab.emoji }}</span>
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- P3 广告位：喜事星球 -->
    <AdSlot slot="planet_top" :height="120" />

    <!-- 内容瀑布 -->
    <section class="jp-content">
      <!-- 推荐 · 默认 -->
      <div v-if="currentTab === 'recommend'" class="jp-grid">
        <div v-for="(item, idx) in recommendItems" :key="item.id" class="jp-card" :class="cardSizeClass(idx)" @click="onItemClick(item)">
          <div class="jp-card-cover" :style="{background: item.bg}">
            <span class="jp-card-emoji">{{ item.emoji }}</span>
            <span class="jp-card-type">{{ item.type }}</span>
          </div>
          <div class="jp-card-body">
            <div class="jp-card-author">
              <div class="jp-author-avatar">{{ item.author.charAt(0) }}</div>
              <div class="jp-author-name">{{ item.author }}</div>
            </div>
            <div v-if="item.title" class="jp-card-title">{{ item.title }}</div>
            <div v-if="item.content" class="jp-card-content">{{ item.content }}</div>
            <div class="jp-card-meta">
              <span class="jp-card-meta-item">❤️ {{ item.likes }}</span>
              <span class="jp-card-meta-item">💬 {{ item.comments }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 最新 -->
      <div v-if="currentTab === 'latest'" class="jp-grid">
        <div v-for="(item, idx) in latestItems" :key="item.id" class="jp-card" :class="cardSizeClass(idx)" @click="onItemClick(item)">
          <div class="jp-card-cover" :style="{background: item.bg}">
            <span class="jp-card-emoji">{{ item.emoji }}</span>
            <span class="jp-card-type">{{ item.type }}</span>
          </div>
          <div class="jp-card-body">
            <div class="jp-card-author">
              <div class="jp-author-avatar">{{ item.author.charAt(0) }}</div>
              <div class="jp-author-name">{{ item.author }}</div>
            </div>
            <div v-if="item.title" class="jp-card-title">{{ item.title }}</div>
            <div v-if="item.content" class="jp-card-content">{{ item.content }}</div>
            <div class="jp-card-meta">
              <span class="jp-card-meta-item">🕐 {{ item.time }}</span>
              <span class="jp-card-meta-item">❤️ {{ item.likes }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 关注 -->
      <div v-if="currentTab === 'follow'" class="jp-section">
        <div v-if="!isLoggedIn" class="jp-login-tip">
          <div class="jp-login-emoji">🔒</div>
          <div class="jp-login-text">登录后查看你关注的人</div>
          <button class="jp-login-btn" @click="onLogin">立即登录</button>
        </div>
        <div v-else>
          <div class="jp-follow-list">
            <div v-for="f in followList" :key="f.id" class="jp-follow-card">
              <div class="jp-follow-avatar">{{ f.avatar }}</div>
              <div class="jp-follow-info">
                <div class="jp-follow-name">{{ f.name }}</div>
                <div class="jp-follow-bio">{{ f.bio }}</div>
                <div class="jp-follow-stats">
                  <span>{{ f.stories }} 件喜事</span>
                  <span>·</span>
                  <span>{{ f.followers }} 粉丝</span>
                </div>
              </div>
              <button class="jp-follow-btn">{{ f.followed ? '已关注' : '+ 关注' }}</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 同城 -->
      <div v-if="currentTab === 'city'" class="jp-section">
        <div class="jp-city-header">
          <div class="jp-city-emoji">📍</div>
          <div class="jp-city-name">{{ currentCity.name }}</div>
          <div class="jp-city-count">同城 {{ cityItems.length }} 件喜事</div>
        </div>
        <div class="jp-grid">
          <div v-for="(item, idx) in cityItems" :key="item.id" class="jp-card" :class="cardSizeClass(idx)" @click="onItemClick(item)">
            <div class="jp-card-cover" :style="{background: item.bg}">
              <span class="jp-card-emoji">{{ item.emoji }}</span>
              <span class="jp-card-type">{{ item.type }}</span>
            </div>
            <div class="jp-card-body">
              <div class="jp-card-author">
                <div class="jp-author-avatar">{{ item.author.charAt(0) }}</div>
                <div class="jp-author-name">{{ item.author }} · {{ item.city }}</div>
              </div>
              <div v-if="item.title" class="jp-card-title">{{ item.title }}</div>
              <div v-if="item.content" class="jp-card-content">{{ item.content }}</div>
              <div class="jp-card-meta">
                <span class="jp-card-meta-item">❤️ {{ item.likes }}</span>
                <span class="jp-card-meta-item">📍 {{ item.city }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 话题 -->
      <div v-if="currentTab === 'topic'" class="jp-section">
        <div class="jp-topic-grid">
          <div v-for="t in topics" :key="t.id" class="jp-topic-card" :style="{background: t.bg}" @click="onTopicClick(t)">
            <div class="jp-topic-emoji">{{ t.emoji }}</div>
            <div class="jp-topic-name">#{{ t.name }}</div>
            <div class="jp-topic-count">{{ t.count }} 件喜事</div>
          </div>
        </div>
      </div>
    </section>

    <!-- P2 · 2026-11-06 真实社区内容（喜事星球渠道 = community:xishi） -->
    <CommunityChannelFeed channel="xishi" title="喜事星球 · 真实发布" emoji="🪐" />

  </div>
</template>

<script setup>
import AdSlot from '../components/AdSlot.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'
import CommunityChannelFeed from '../components/CommunityChannelFeed.vue'

const router = useRouter()

// 当前用户城市
const currentCity = ref({ name: '无锡' })
const isLoggedIn = ref(false)

function goBack() {
  if (window.history.length > 1) router.back()
  else router.replace('/')
}

function onPublish() {
  // P2 渠道分流：本星球发布默认归入 community=xishi
  router.push('/publish?type=wedding&template=user.story&community=xishi')
}

function onLogin() {
  showToast('触发登录弹窗 · 请到个人主页登录')
  router.push('/personal')
}

// 星空装饰 emoji
const starEmojis = ['✨', '⭐', '🌟', '💫', '🌠', '🪐', '🌌']
function starStyle(i) {
  return {
    top: `${(i * 37) % 100}%`,
    left: `${(i * 53) % 100}%`,
    fontSize: `${10 + (i % 4) * 4}px`,
    opacity: 0.3 + (i % 5) * 0.1,
    animationDelay: `${(i * 0.3) % 5}s`,
  }
}

// ─── 5 大 tab ───
const tabs = [
  { key: 'recommend', emoji: '🌟', label: '推荐' },
  { key: 'latest',    emoji: '💫', label: '最新' },
  { key: 'follow',    emoji: '💝', label: '关注' },
  { key: 'city',      emoji: '🌙', label: '同城' },
  { key: 'topic',     emoji: '💡', label: '话题' },
]
const currentTab = ref('recommend')

// 卡片大小：5 种高度轮转
function cardSizeClass(idx) {
  return ['size-1', 'size-2', 'size-3', 'size-4', 'size-5'][idx % 5]
}

// ─── 推荐数据 ───
const recommendItems = [
  { id: 1, type: '喜事', author: '小敏 & 大伟', emoji: '💒', bg: 'linear-gradient(135deg, #FFE0B2, #FFB74D)', title: '我们的十年之约', content: '从校服到婚纱，巴厘岛海神庙前的誓言，永远铭记。', likes: '2.3k', comments: '186' },
  { id: 2, type: '相册', author: '阿楠', emoji: '🌸', bg: 'linear-gradient(135deg, #FCE4EC, #F8BBD0)', content: '我的备婚日记 · 3 个月，从零开始', likes: '1.8k', comments: '92' },
  { id: 3, type: '攻略', author: 'Lily', emoji: '📖', bg: 'linear-gradient(135deg, #E1F5FE, #81D4FA)', title: '如何选到适合自己的婚纱 · 7 个核心维度', content: '从身材、肤色、场景、预算 4 个角度帮你做决策。', likes: '4.1k', comments: '215' },
  { id: 4, type: '蜜月', author: '阿泽 & 阿宁', emoji: '🏝️', bg: 'linear-gradient(135deg, #B3E5FC, #4FC3F7)', content: '马尔代夫水屋 · 7 天的回忆杀', likes: '6.2k', comments: '320' },
  { id: 5, type: '喜事', author: '小米', emoji: '💍', bg: 'linear-gradient(135deg, #FFCDD2, #EF9A9A)', content: '今天他说：你愿意吗？眼泪就下来了。', likes: '5.1k', comments: '278' },
  { id: 6, type: '相册', author: 'Jack', emoji: '🌹', bg: 'linear-gradient(135deg, #FFE0F0, #FFC0E0)', title: '复古婚纱照 · 回到民国', content: '旗袍 + 西装，30 年代的老上海风情。', likes: '3.4k', comments: '156' },
]

// ─── 最新数据 ───
const latestItems = [
  { id: 11, type: '喜事', author: '小邓', emoji: '🌅', bg: 'linear-gradient(135deg, #FFAB91, #FF8A65)', title: '刚刚领证啦！', content: '2026.7.13 早晨 10 点，我们成为合法夫妻。', likes: '86', time: '5 分钟前', comments: '12' },
  { id: 12, type: '相册', author: '阿夏', emoji: '🌻', bg: 'linear-gradient(135deg, #DCEDC8, #AED581)', title: '今日份的浪漫', content: '他送了一束向日葵 + 一张手写卡片。', likes: '142', time: '15 分钟前', comments: '28' },
  { id: 13, type: '攻略', author: '小柯', emoji: '✨', bg: 'linear-gradient(135deg, #CFD8DC, #90A4AE)', title: '备婚清单 · 30 项', content: '从订婚到婚礼，30 件必做事。', likes: '267', time: '1 小时前', comments: '54' },
]

// ─── 关注列表 ───
const followList = [
  { id: 1, avatar: '💖', name: '阿楠 & 小鹿', bio: '京都茶道仪式爱好者 · 樱花季成婚', stories: 18, followers: '2.3k', followed: true },
  { id: 2, avatar: '🌸', name: '小敏 & 大伟', bio: '巴厘岛集体婚礼 · 我们的故事', stories: 24, followers: '5.6k', followed: true },
  { id: 3, avatar: '🌙', name: 'Lily & Jack', bio: '马尔代夫水屋 · 星空晚宴', stories: 12, followers: '4.1k', followed: false },
  { id: 4, avatar: '🏝️', name: '阿泽 & 阿宁', bio: '极光蜜月 · 冰岛追光', stories: 8, followers: '6.2k', followed: false },
]

// ─── 同城数据 ───
const cityItems = [
  { id: 21, type: '喜事', author: '小赵', emoji: '🏛️', city: '无锡', bg: 'linear-gradient(135deg, #FFE0B2, #FFB74D)', title: '无锡拈花湾 · 中式集体婚礼', content: '今天 10 对新人完成三书六礼，太震撼了。', likes: '1.2k', comments: '78' },
  { id: 22, type: '相册', author: '小蒋', emoji: '🌅', city: '无锡', bg: 'linear-gradient(135deg, #FFAB91, #FF8A65)', content: '鼋头渚樱花 · 我的春日写真', likes: '892', comments: '45' },
  { id: 23, type: '攻略', author: '小周', emoji: '📖', city: '无锡', bg: 'linear-gradient(135deg, #CFD8DC, #90A4AE)', title: '无锡备婚 30 条', content: '本地婚礼堂 / 司仪 / 摄影 全攻略', likes: '1.5k', comments: '92' },
]

// ─── 话题 ───
const topics = [
  { id: 1, emoji: '💒', name: '我的婚礼', count: '12.3k', bg: 'linear-gradient(135deg, #FFE0E8, #FFC0D0)' },
  { id: 2, emoji: '🌸', name: '樱花季蜜月', count: '3.8k', bg: 'linear-gradient(135deg, #FCE4EC, #F8BBD0)' },
  { id: 3, emoji: '🏝️', name: '海岛婚礼', count: '5.2k', bg: 'linear-gradient(135deg, #B3E5FC, #4FC3F7)' },
  { id: 4, emoji: '🌌', name: '极光蜜月', count: '1.8k', bg: 'linear-gradient(135deg, #CFD8DC, #90A4AE)' },
  { id: 5, emoji: '📜', name: '三书六礼', count: '4.5k', bg: 'linear-gradient(135deg, #FFCDD2, #EF9A9A)' },
  { id: 6, emoji: '🎀', name: '备婚日记', count: '8.9k', bg: 'linear-gradient(135deg, #FFE0F0, #FFC0E0)' },
  { id: 7, emoji: '💐', name: '手捧花', count: '6.4k', bg: 'linear-gradient(135deg, #E0F2F1, #80CBC4)' },
  { id: 8, emoji: '🌹', name: '复古婚纱', count: '3.2k', bg: 'linear-gradient(135deg, #FFCDD2, #EF9A9A)' },
]

function onItemClick(item) {
  showToast(`进入《${item.title || item.content}》详情`)
}

function onTopicClick(t) {
  showToast(`进入话题 #${t.name}`)
}

onMounted(() => {
  const city = JSON.parse(localStorage.getItem('current_city') || 'null')
  if (city) currentCity.value = city
  if (localStorage.getItem('user_token')) isLoggedIn.value = true
})
</script>

<style scoped>
.jp-page {
  min-height: 100vh;
  background: #FAFAFA;
  padding-bottom: 40px;
  font-family: 'Noto Sans SC', -apple-system, sans-serif;
}

.jp-nav-publish {
  font-size: 14px;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  background: rgba(255,255,255,0.2);
  padding: 4px 12px;
  border-radius: 14px;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

/* ============ Hero · 沉浸式星空 ============ */
.jp-hero {
  position: relative;
  height: 360px;
  background: linear-gradient(180deg, #0F0C29 0%, #302B63 50%, #24243E 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-top: 46px;
}

.jp-hero-stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.jp-star {
  position: absolute;
  animation: jpTwinkle 4s ease-in-out infinite;
}
@keyframes jpTwinkle {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 0.9; transform: scale(1.2); }
}

.jp-hero-content { text-align: center; z-index: 2; }
.jp-hero-emoji { font-size: 64px; margin-bottom: 8px; animation: jpFloat 5s ease-in-out infinite; }
.jp-hero-title {
  font-size: 32px;
  font-weight: 900;
  letter-spacing: 6px;
  margin-bottom: 8px;
  background: linear-gradient(180deg, #FFFFFF 0%, #FFD0E8 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.jp-hero-sub { font-size: 13px; opacity: 0.8; }
.jp-hero-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 16px;
  padding: 8px 20px;
  background: rgba(255,255,255,0.15);
  border-radius: 16px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: inline-flex;
}
.jp-hero-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.jp-stat-num {
  font-size: 16px;
  font-weight: 700;
  color: #FFD0E8;
}
.jp-stat-label { font-size: 11px; opacity: 0.8; }
.jp-hero-stat-divider {
  width: 1px;
  height: 24px;
  background: rgba(255,255,255,0.2);
}

@keyframes jpFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

/* ============ Tabs ============ */
.jp-tabs {
  display: flex;
  background: #fff;
  padding: 8px 12px;
  gap: 6px;
  overflow-x: auto;
  border-bottom: 1px solid #f0e8e0;
  position: sticky;
  top: 46px;
  z-index: 10;
}
.jp-tabs { scrollbar-width: none; -ms-overflow-style: none; }
.jp-tabs::-webkit-scrollbar { display: none; }
.jp-tab-item {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 14px;
  background: transparent;
  border: none;
  border-radius: 18px;
  font-size: 13px;
  color: #888;
  cursor: pointer;
  white-space: nowrap;
}
.jp-tab-item.active {
  background: linear-gradient(135deg, #302B63, #6B5B95);
  color: #fff;
  font-weight: 600;
}
.jp-tab-emoji { font-size: 14px; }

/* ============ 内容 ============ */
.jp-content { padding: 12px; }

.jp-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

/* 5 种卡片大小 */
.jp-card {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.jp-card:active { transform: scale(0.97); }

.size-1 .jp-card-cover { height: 140px; }
.size-2 .jp-card-cover { height: 180px; }
.size-3 .jp-card-cover { height: 220px; }
.size-4 .jp-card-cover { height: 260px; }
.size-5 .jp-card-cover { height: 200px; }

.jp-card-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.jp-card-emoji { font-size: 56px; opacity: 0.85; }
.jp-card-type {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  background: rgba(255,255,255,0.85);
  color: #5A2B1A;
  font-size: 11px;
  font-weight: 600;
  border-radius: 8px;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.jp-card-body { padding: 12px; }
.jp-card-author {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}
.jp-author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFD0E8, #FFB0C8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
}
.jp-author-name {
  font-size: 12px;
  color: #888;
}
.jp-card-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.jp-card-content {
  font-size: 12px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.jp-card-meta {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: #aaa;
}

/* ============ 关注 ============ */
.jp-login-tip {
  text-align: center;
  padding: 60px 20px;
}
.jp-login-emoji { font-size: 48px; opacity: 0.4; margin-bottom: 12px; }
.jp-login-text { font-size: 14px; color: #888; margin-bottom: 16px; }
.jp-login-btn {
  padding: 10px 28px;
  border: none;
  background: linear-gradient(135deg, #302B63, #6B5B95);
  color: #fff;
  font-size: 14px;
  border-radius: 20px;
  cursor: pointer;
}

.jp-follow-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.jp-follow-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
}
.jp-follow-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFD0E8, #FFB0C8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}
.jp-follow-info { flex: 1; min-width: 0; }
.jp-follow-name { font-size: 15px; font-weight: 700; color: #333; margin-bottom: 4px; }
.jp-follow-bio { font-size: 12px; color: #888; margin-bottom: 4px; }
.jp-follow-stats {
  display: flex;
  gap: 8px;
  font-size: 11px;
  color: #aaa;
}
.jp-follow-btn {
  padding: 6px 14px;
  border: 1px solid #302B63;
  background: transparent;
  color: #302B63;
  border-radius: 14px;
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
}
.jp-follow-btn:active { background: rgba(48,43,99,0.08); }

/* ============ 同城 ============ */
.jp-section { padding: 0 12px; }
.jp-city-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 4px;
}
.jp-city-emoji { font-size: 28px; }
.jp-city-name { font-size: 18px; font-weight: 700; color: #333; }
.jp-city-count { font-size: 12px; color: #888; margin-left: auto; }

/* ============ 话题 ============ */
.jp-topic-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.jp-topic-card {
  padding: 24px 16px;
  border-radius: 16px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.15s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.jp-topic-card:active { transform: scale(0.96); }
.jp-topic-emoji { font-size: 40px; margin-bottom: 8px; }
.jp-topic-name {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.jp-topic-count {
  font-size: 12px;
  color: #888;
}
</style>