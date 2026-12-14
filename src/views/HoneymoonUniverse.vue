<!--
  HoneymoonUniverse.vue · 蜜月宇宙 (沐燊 7/13 S3)
  5 大板块架构 · 蜜月全链条 · 服务生态
  价值导向 · 无价格 · 11 大蜜月圣地
-->
<template>
  <div class="hmuniverse-page">

    <!-- Top Nav -->
    <van-nav-bar title="蜜月宇宙" left-arrow fixed @click-left="goBack">
      <template #right>
        <span class="hm-nav-share" @click="onShare">分享</span>
      </template>
    </van-nav-bar>

    <!-- Hero Banner · 仪式感 -->
    <section class="hm-hero">
      <div class="hm-hero-content">
        <div class="hm-hero-emoji">🌙</div>
        <div class="hm-hero-title">蜜月 · 让爱升华</div>
        <div class="hm-hero-sub">从甜蜜到永恒的 11 个目的地</div>
        <div class="hm-hero-tags">
          <span class="hm-hero-tag">🏝️ 海岛蜜月</span>
          <span class="hm-hero-tag">💍 海外婚礼</span>
          <span class="hm-hero-tag">🪐 仪式延续</span>
        </div>
      </div>
      <div class="hm-hero-deco">
        <span class="hm-deco-emoji">🌊</span>
        <span class="hm-deco-emoji">🌸</span>
        <span class="hm-deco-emoji">🌅</span>
        <span class="hm-deco-emoji">🦢</span>
        <span class="hm-deco-emoji">🌹</span>
        <span class="hm-deco-emoji">✨</span>
      </div>
    </section>

    <!-- P3 广告位：蜜月宇宙 -->
    <AdSlot slot="honeymoon_top" :height="120" />

    <!-- 5 大 tab -->
    <div class="hm-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="hm-tab-item"
        :class="{ active: currentTab === tab.key }"
        @click="currentTab = tab.key"
      >
        <span class="hm-tab-emoji">{{ tab.emoji }}</span>
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- Tab 1 · 11 大圣地 -->
    <section v-if="currentTab === 'destinations'" class="hm-section">
      <div class="hm-section-title">
        <span class="hm-section-bar"></span>
        <h2>11 大蜜月圣地</h2>
      </div>
      <div class="hm-destinations-grid">
        <div v-for="d in destinations" :key="d.name" class="hm-destination-card" :style="{background: d.bg}" @click="onDestinationClick(d)">
          <div class="hm-destination-emoji">{{ d.emoji }}</div>
          <div class="hm-destination-name">{{ d.name }}</div>
          <div class="hm-destination-tag">{{ d.tag }}</div>
          <div class="hm-destination-ritual">{{ d.ritual }}</div>
        </div>
      </div>
    </section>

    <!-- Tab 2 · 蜜月故事 -->
    <section v-if="currentTab === 'stories'" class="hm-section">
      <div class="hm-section-title">
        <span class="hm-section-bar"></span>
        <h2>真实蜜月故事</h2>
      </div>
      <div class="hm-stories-list">
        <div v-for="story in stories" :key="story.id" class="hm-story-card">
          <div class="hm-story-cover">{{ story.cover }}</div>
          <div class="hm-story-content">
            <div class="hm-story-title">
              <span class="hm-story-dest">{{ story.dest }}</span>
              <span>{{ story.title }}</span>
            </div>
            <div class="hm-story-text">{{ story.content }}</div>
            <div class="hm-story-meta">
              <span>👤 {{ story.author }}</span>
              <span>❤️ {{ story.likes }}</span>
              <span>📅 {{ story.date }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="hm-write-btn-wrap">
        <button class="hm-write-btn" @click="onWriteStory">+ 写我的蜜月故事</button>
      </div>
    </section>

    <!-- Tab 3 · 仪式清单 -->
    <section v-if="currentTab === 'rituals'" class="hm-section">
      <div class="hm-section-title">
        <span class="hm-section-bar"></span>
        <h2>蜜月仪式清单</h2>
      </div>
      <div class="hm-rituals-list">
        <div v-for="ritual in rituals" :key="ritual.id" class="hm-ritual-card">
          <div class="hm-ritual-num">{{ ritual.id.toString().padStart(2, '0') }}</div>
          <div class="hm-ritual-content">
            <div class="hm-ritual-emoji">{{ ritual.emoji }}</div>
            <div class="hm-ritual-title">{{ ritual.title }}</div>
            <div class="hm-ritual-desc">{{ ritual.desc }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Tab 4 · 真实案例 (商家作品集) -->
    <section v-if="currentTab === 'cases'" class="hm-section">
      <div class="hm-section-title">
        <span class="hm-section-bar"></span>
        <h2>真实案例 · 蜜月定制</h2>
      </div>
      <div class="hm-cases-grid">
        <div v-for="c in cases" :key="c.id" class="hm-case-card">
          <div class="hm-case-cover">{{ c.cover }}</div>
          <div class="hm-case-content">
            <div class="hm-case-title">{{ c.title }}</div>
            <div class="hm-case-value">{{ c.value }}</div>
            <div class="hm-case-tags">
              <span class="hm-case-tag">{{ c.tag1 }}</span>
              <span class="hm-case-tag">{{ c.tag2 }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="hm-cases-tip">💡 价值优先：凝结 X 个独家瞬间 · Y 天心意</div>
    </section>

    <!-- Tab 5 · 攻略 -->
    <section v-if="currentTab === 'guides'" class="hm-section">
      <div class="hm-section-title">
        <span class="hm-section-bar"></span>
        <h2>蜜月攻略</h2>
      </div>
      <div class="hm-guides-list">
        <div v-for="g in guides" :key="g.id" class="hm-guide-card" @click="onGuideClick(g)">
          <div class="hm-guide-emoji">{{ g.emoji }}</div>
          <div class="hm-guide-content">
            <div class="hm-guide-title">{{ g.title }}</div>
            <div class="hm-guide-desc">{{ g.desc }}</div>
          </div>
          <div class="hm-guide-arrow">›</div>
        </div>
      </div>
    </section>

    <!-- P2 · 2026-11-06 真实社区内容（蜜月宇宙渠道 = community:moon） -->
    <CommunityChannelFeed channel="moon" title="蜜月宇宙 · 真实分享" emoji="🌙" />

  </div>
</template>

<script setup>
import AdSlot from '../components/AdSlot.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'
import CommunityChannelFeed from '../components/CommunityChannelFeed.vue'

const router = useRouter()

function goBack() {
  if (window.history.length > 1) router.back()
  else router.replace('/')
}

function onShare() {
  showSuccessToast('蜜月宇宙链接已复制')
}

// ─── 5 大 tab ───
const tabs = [
  { key: 'destinations', emoji: '🏝️', label: '11 圣地' },
  { key: 'stories',      emoji: '💕', label: '真实故事' },
  { key: 'rituals',      emoji: '🕯️', label: '仪式清单' },
  { key: 'cases',        emoji: '🎨', label: '真实案例' },
  { key: 'guides',       emoji: '📖', label: '攻略' },
]
const currentTab = ref('destinations')

// ─── 11 大蜜月圣地 (无价格 · 价值导向) ───
const destinations = [
  { name: '巴厘岛', tag: '众神岛屿',      ritual: '海神庙誓言',    emoji: '🌊', bg: 'linear-gradient(135deg, #FFE0B2, #FFB74D)' },
  { name: '马尔代夫', tag: '碧海星空',    ritual: '水屋日落',      emoji: '✨', bg: 'linear-gradient(135deg, #B3E5FC, #4FC3F7)' },
  { name: '圣托里尼', tag: '蓝白圣境',    ritual: '悬崖婚礼',      emoji: '🏛️', bg: 'linear-gradient(135deg, #E1F5FE, #81D4FA)' },
  { name: '京都',   tag: '古韵和风',      ritual: '樱花季茶道',    emoji: '🌸', bg: 'linear-gradient(135deg, #FCE4EC, #F8BBD0)' },
  { name: '巴黎',   tag: '浪漫之都',      ritual: '塞纳河晚餐',    emoji: '🗼', bg: 'linear-gradient(135deg, #FFCDD2, #EF9A9A)' },
  { name: '瑞士',   tag: '雪山湖泊',      ritual: '山顶日出誓言',  emoji: '🏔️', bg: 'linear-gradient(135deg, #E0F2F1, #80CBC4)' },
  { name: '斐济',   tag: '南太平洋明珠', ritual: '星空晚宴',      emoji: '🌌', bg: 'linear-gradient(135deg, #D1C4E9, #9575CD)' },
  { name: '普吉岛', tag: '安达曼珍珠',    ritual: '幻多奇夜秀',    emoji: '🌴', bg: 'linear-gradient(135deg, #DCEDC8, #AED581)' },
  { name: '冰岛',   tag: '极光之地',      ritual: '极光下誓言',    emoji: '🌌', bg: 'linear-gradient(135deg, #CFD8DC, #90A4AE)' },
  { name: '摩洛哥', tag: '北非花园',      ritual: '沙漠星空帐篷',  emoji: '🐪', bg: 'linear-gradient(135deg, #FFE0B2, #FFCC80)' },
  { name: '土耳其', tag: '星月之国',      ritual: '热气球日出',    emoji: '🎈', bg: 'linear-gradient(135deg, #FFAB91, #FF8A65)' },
]

function onDestinationClick(d) {
  showToast(`即将打开《${d.name}》详情 · 文化 + 仪式 + 真实体验`)
}

// ─── 真实故事 ───
const stories = [
  { id: 1, dest: '巴厘岛',  title: '海神庙前的十年之约', cover: '🌊', author: '小敏 & 大伟',   content: '从校服到婚纱，我们选择巴厘岛作为开始。站在海神庙前，浪声像极了心跳。', likes: '2.3k', date: '06/12' },
  { id: 2, dest: '京都',    title: '樱花树下的茶道仪式',   cover: '🌸', author: '阿楠 & 小鹿',   content: '茶道老师傅说：结婚不是仪式，是日常。我们点了一杯抹茶，从此相守。',     likes: '1.8k', date: '04/15' },
  { id: 3, dest: '马尔代夫', title: '水屋下方的星空晚宴',  cover: '✨', author: 'Lily & Jack',   content: '在马尔代夫的水屋里，管家准备了一桌星空晚宴。海底的鱼在为我们的誓言鼓掌。', likes: '4.1k', date: '05/20' },
  { id: 4, dest: '冰岛',    title: '极光下的我愿意',       cover: '🌌', author: '阿泽 & 阿宁',   content: '极光出现的那一刻，他说：你愿意吗？眼泪就下来了。',                          likes: '6.2k', date: '03/08' },
]

function onWriteStory() {
  // P2 渠道分流：本版块写故事默认归入 community=moon
  router.push('/publish?type=wedding&template=user.story&community=moon')
}

// ─── 仪式清单 ───
const rituals = [
  { id: 1, emoji: '🌅', title: '海边的第一缕阳光',  desc: '在巴厘岛、马尔代夫的海边，等待第一缕阳光，约定未来的每一天' },
  { id: 2, emoji: '🌌', title: '星空下的誓言',      desc: '在冰岛、斐济的夜空下，对着流星许下对彼此的承诺' },
  { id: 3, emoji: '🍷', title: '烛光晚宴',           desc: '在圣托里尼、巴黎的浪漫餐厅，让烛光见证爱情' },
  { id: 4, emoji: '⛰️', title: '山顶日出仪式',      desc: '在瑞士的雪山之巅，一起等待日出的那刻许下誓言' },
  { id: 5, emoji: '🌸', title: '樱花季茶道',         desc: '在京城的古寺，跟茶道老师学习一壶茶的人生哲学' },
  { id: 6, emoji: '💍', title: '海外婚礼仪式',       desc: '在巴厘岛、普吉岛举办小型海外婚礼，让亲友们见证' },
]

// ─── 真实案例 (无价格 · 价值优先) ───
const cases = [
  { id: 1, cover: '🏝️', title: '马尔代夫水屋 7 日',    value: '6 个独家瞬间 · 私人管家',  tag1: '私人定制', tag2: '管家服务' },
  { id: 2, cover: '🌊', title: '巴厘岛众神巡礼 5 日',  value: '4 个文化沉浸点 · 海神庙誓言', tag1: '文化体验', tag2: '海外婚礼' },
  { id: 3, cover: '🌸', title: '京都樱花季 6 日',     value: '3 个茶道仪式 · 古寺静修',  tag1: '和风文化', tag2: '禅意体验' },
  { id: 4, cover: '🏔️', title: '瑞士雪山 8 日',         value: '5 个日出等待 · 山顶仪式',  tag1: '自然探索', tag2: '极光礼遇' },
  { id: 5, cover: '🌌', title: '冰岛极光追光 6 日',   value: '2 个极光夜 · 蓝湖温泉',    tag1: '极光体验', tag2: '温泉疗愈' },
  { id: 6, cover: '🎈', title: '土耳其热气球 5 日',   value: '3 次日出热气球 · 古城漫步', tag1: '高空体验', tag2: '历史探索' },
]

// ─── 攻略 ───
const guides = [
  { id: 1, emoji: '📋', title: '签证攻略',         desc: '11 大目的地签证办理流程 · 出发前 3 个月准备' },
  { id: 2, emoji: '🧳', title: '行李清单',         desc: '证件 · 衣物 · 仪式道具 · 摄影设备' },
  { id: 3, emoji: '💰', title: '预算分配',         desc: '60% 体验 + 25% 住宿 + 15% 仪式 · 不显示金额' },
  { id: 4, emoji: '🗺️', title: '路线规划',         desc: '按时间 / 预算 / 仪式 三维度定制路线' },
  { id: 5, emoji: '📸', title: '蜜月摄影',         desc: '跟拍 3 大技巧 · 修图 5 大风格' },
  { id: 6, emoji: '💝', title: '蜜月礼物',         desc: '仪式感礼物的 10 种选择 · 价值传递' },
]

function onGuideClick(g) {
  showToast(`即将打开《${g.title}》详情`)
}
</script>

<style scoped>
.hmuniverse-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FCE4EC 0%, #FAFAFA 60%);
  padding-bottom: 40px;
  font-family: 'Noto Sans SC', -apple-system, sans-serif;
}

.hm-nav-share {
  font-size: 14px;
  color: #c2185b;
  cursor: pointer;
}

/* ============ Hero Banner ============ */
.hm-hero {
  position: relative;
  height: 360px;
  background: linear-gradient(135deg, #0284c7 0%, #0EA5E9 50%, #38BDF8 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-top: 46px;
}
.hm-hero-content { text-align: center; z-index: 2; }
.hm-hero-emoji { font-size: 64px; margin-bottom: 8px; }
.hm-hero-title {
  font-size: 32px;
  font-weight: 700;
  letter-spacing: 4px;
  margin-bottom: 8px;
  background: linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hm-hero-sub { font-size: 14px; opacity: 0.9; }
.hm-hero-tags {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}
.hm-hero-tag {
  padding: 4px 12px;
  background: rgba(255,255,255,0.25);
  border: 1px solid rgba(255,255,255,0.5);
  border-radius: 14px;
  font-size: 12px;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.hm-hero-deco {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}
.hm-deco-emoji {
  position: absolute;
  font-size: 32px;
  opacity: 0.4;
  animation: hmFloat 7s ease-in-out infinite;
}
.hm-deco-emoji:nth-child(1) { top: 18%; left: 8%; animation-delay: 0s; }
.hm-deco-emoji:nth-child(2) { top: 25%; right: 10%; animation-delay: 1s; }
.hm-deco-emoji:nth-child(3) { bottom: 25%; left: 12%; animation-delay: 2s; }
.hm-deco-emoji:nth-child(4) { bottom: 18%; right: 8%; animation-delay: 1.5s; }
.hm-deco-emoji:nth-child(5) { top: 12%; left: 50%; animation-delay: 0.5s; }
.hm-deco-emoji:nth-child(6) { bottom: 12%; right: 50%; animation-delay: 2.5s; }
@keyframes hmFloat {
  0%, 100% { transform: translateY(0) rotate(0); }
  50% { transform: translateY(-14px) rotate(8deg); }
}

/* ============ Tabs ============ */
.hm-tabs {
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
.hm-tabs { scrollbar-width: none; -ms-overflow-style: none; }
.hm-tabs::-webkit-scrollbar { display: none; }

.hm-tab-item {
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
.hm-tab-item.active {
  background: linear-gradient(135deg, #0284c7, #0EA5E9);
  color: #fff;
  font-weight: 600;
}
.hm-tab-emoji { font-size: 14px; }

/* ============ Section 通用 ============ */
.hm-section {
  padding: 20px 16px;
  background: #fff;
  margin: 12px 0;
}

.hm-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.hm-section-bar {
  width: 4px;
  height: 18px;
  background: linear-gradient(180deg, #0284c7, #38BDF8);
  border-radius: 2px;
}
.hm-section-title h2 {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

/* ============ 11 大圣地 ============ */
.hm-destinations-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.hm-destination-card {
  padding: 20px 16px;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.15s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.hm-destination-card:active { transform: scale(0.96); }
.hm-destination-emoji { font-size: 40px; margin-bottom: 8px; }
.hm-destination-name {
  font-size: 17px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.hm-destination-tag {
  font-size: 12px;
  color: #555;
  background: rgba(255,255,255,0.6);
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  margin-bottom: 8px;
}
.hm-destination-ritual {
  font-size: 11px;
  color: #0284c7;
  font-weight: 600;
}

/* ============ 故事 ============ */
.hm-stories-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.hm-story-card {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #FFF5F8 0%, #FFE8F0 100%);
  border-radius: 12px;
}
.hm-story-cover {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  background: linear-gradient(135deg, #FFD0E0, #FFB0C8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  flex-shrink: 0;
}
.hm-story-content { flex: 1; min-width: 0; }
.hm-story-title {
  font-size: 15px;
  font-weight: 700;
  color: #333;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.hm-story-dest {
  font-size: 11px;
  color: #fff;
  background: linear-gradient(135deg, #0284c7, #38BDF8);
  padding: 2px 8px;
  border-radius: 8px;
  font-weight: 600;
}
.hm-story-text {
  font-size: 13px;
  color: #555;
  line-height: 1.5;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.hm-story-meta {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: #888;
}
.hm-write-btn-wrap { text-align: center; margin-top: 16px; }
.hm-write-btn {
  padding: 10px 24px;
  border: 1px solid #0284c7;
  background: transparent;
  color: #0284c7;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.hm-write-btn:active { background: rgba(2,132,199,0.08); }

/* ============ 仪式清单 ============ */
.hm-rituals-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.hm-ritual-card {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #FFF5F8 0%, #FFE0F0 100%);
  border-radius: 12px;
  align-items: center;
}
.hm-ritual-num {
  font-size: 24px;
  font-weight: 900;
  color: #0284c7;
  opacity: 0.5;
  font-family: serif;
  flex-shrink: 0;
  width: 40px;
}
.hm-ritual-emoji {
  font-size: 32px;
  flex-shrink: 0;
}
.hm-ritual-content { flex: 1; min-width: 0; }
.hm-ritual-title {
  font-size: 15px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.hm-ritual-desc {
  font-size: 12px;
  color: #555;
  line-height: 1.5;
}

/* ============ 真实案例 ============ */
.hm-cases-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.hm-case-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #f0e8e0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
}
.hm-case-cover {
  width: 100%;
  height: 100px;
  background: linear-gradient(135deg, #B3E5FC, #4FC3F7);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
}
.hm-case-content { padding: 12px; }
.hm-case-title {
  font-size: 14px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.hm-case-value {
  font-size: 12px;
  color: #0284c7;
  margin-bottom: 8px;
  font-weight: 500;
}
.hm-case-tags { display: flex; gap: 4px; flex-wrap: wrap; }
.hm-case-tag {
  font-size: 10px;
  padding: 2px 6px;
  background: rgba(2,132,199,0.08);
  color: #0284c7;
  border-radius: 6px;
}
.hm-cases-tip {
  margin-top: 12px;
  padding: 10px;
  background: linear-gradient(135deg, #FFF5F8, #FFE0F0);
  border-radius: 8px;
  font-size: 12px;
  color: #c2185b;
  text-align: center;
}

/* ============ 攻略 ============ */
.hm-guides-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}
.hm-guide-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}
.hm-guide-card:active { background: #f5f5f5; }
.hm-guide-emoji { font-size: 28px; flex-shrink: 0; }
.hm-guide-content { flex: 1; }
.hm-guide-title { font-size: 15px; font-weight: 600; color: #333; margin-bottom: 2px; }
.hm-guide-desc { font-size: 12px; color: #888; }
.hm-guide-arrow { font-size: 18px; color: #ccc; }
</style>