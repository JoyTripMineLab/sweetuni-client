<!--
  WorldTellLoveDay.vue · 520 世界告白日 (沐燊 7/13 S1)
  沐燊 13:43 "开干" 第一站 · 5 大板块架构 · 全球 IP 核心 · 节日申报
-->
<template>
  <div class="wtd-page">

    <!-- Top Nav -->
    <van-nav-bar title="520 世界告白日" left-arrow fixed @click-left="goBack">
      <template #right>
        <span class="wtd-nav-share" @click="onShare">分享</span>
      </template>
    </van-nav-bar>

    <!-- Hero Banner -->
    <section class="wtd-hero">
      <div class="wtd-hero-content">
        <div class="wtd-hero-emoji">💕</div>
        <div class="wtd-hero-date">5 · 20</div>
        <div class="wtd-hero-title">世界告白日</div>
        <div class="wtd-hero-sub">我爱你 · 不止这一天</div>
        <div class="wtd-hero-tags">
          <span class="wtd-hero-tag">🌍 全球 IP</span>
          <span class="wtd-hero-tag">✨ 节日申报中</span>
        </div>
      </div>
      <div class="wtd-hero-deco">
        <span class="wtd-deco-emoji">🌸</span>
        <span class="wtd-deco-emoji">💖</span>
        <span class="wtd-deco-emoji">🦢</span>
        <span class="wtd-deco-emoji">🌹</span>
        <span class="wtd-deco-emoji">✨</span>
        <span class="wtd-deco-emoji">🎀</span>
      </div>
    </section>

    <!-- 5 大活动 tab -->
    <div class="wtd-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="wtd-tab-item"
        :class="{ active: currentTab === tab.key }"
        @click="currentTab = tab.key"
      >
        <span class="wtd-tab-emoji">{{ tab.emoji }}</span>
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- Tab 1 · 节日由来 -->
    <section v-if="currentTab === 'origin'" class="wtd-section">
      <div class="wtd-section-title">
        <span class="wtd-section-bar"></span>
        <h2>节日由来</h2>
      </div>
      <div class="wtd-origin-card">
        <div class="wtd-origin-item">
          <div class="wtd-origin-emoji">📖</div>
          <div class="wtd-origin-text">
            <h3>数字谐音 · 我爱你</h3>
            <p>520 取自中文"我爱你"的谐音，1999 年由国内网络社区发起，逐渐成为年轻人表达爱意的日子。</p>
          </div>
        </div>
        <div class="wtd-origin-item">
          <div class="wtd-origin-emoji">🌐</div>
          <div class="wtd-origin-text">
            <h3>520.baby · 全球 IP 起点</h3>
            <p>520.baby 平台以 5 月 20 日为核心，每年举办世界告白日活动，覆盖全国 30+ 城市。</p>
          </div>
        </div>
        <div class="wtd-origin-item">
          <div class="wtd-origin-emoji">💫</div>
          <div class="wtd-origin-text">
            <h3>从 1 天到 1 个月</h3>
            <p>2026 年世界告白日活动周期为 <b>5 月 1 日 - 5 月 31 日</b>，包含告白、婚礼、蜜月等 30+ 主题。</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Tab 2 · 全球活动 -->
    <section v-if="currentTab === 'global'" class="wtd-section">
      <div class="wtd-section-title">
        <span class="wtd-section-bar"></span>
        <h2>2026 全球联动城市</h2>
      </div>
      <div class="wtd-cities-grid">
        <div v-for="city in cities" :key="city.name" class="wtd-city-card" :style="{background: city.bg}">
          <div class="wtd-city-emoji">{{ city.emoji }}</div>
          <div class="wtd-city-name">{{ city.name }}</div>
          <div class="wtd-city-theme">{{ city.theme }}</div>
          <div class="wtd-city-status">{{ city.status }}</div>
        </div>
      </div>
    </section>

    <!-- Tab 3 · 节日申报 -->
    <section v-if="currentTab === 'apply'" class="wtd-section">
      <div class="wtd-section-title">
        <span class="wtd-section-bar"></span>
        <h2>节日申报 · 共建全球 IP</h2>
      </div>
      <div class="wtd-apply-intro">
        🌟 成为 2026 世界告白日合作方：商家 / 个人 / 城市 / 媒体均可申请
      </div>
      <van-cell-group inset class="wtd-apply-form">
        <van-field
          v-model="applyForm.type"
          label="申报类型"
          placeholder="选择申报类型"
          readonly
          is-link
          @click="showTypePicker = true"
        />
        <van-field
          v-model="applyForm.name"
          label="申报人/商家"
          placeholder="姓名或品牌名称"
        />
        <van-field
          v-model="applyForm.phone"
          label="联系电话"
          placeholder="11 位手机号"
        />
        <van-field
          v-model="applyForm.title"
          label="活动主题"
          placeholder="如：城市集体告白仪式"
        />
        <van-field
          v-model="applyForm.desc"
          label="活动介绍"
          type="textarea"
          rows="3"
          autosize
          placeholder="简要描述活动内容与价值"
          maxlength="300"
          show-word-limit
        />
        <van-field
          v-model="applyForm.city"
          label="所在城市"
          placeholder="如：南阳"
        />
      </van-cell-group>
      <div class="wtd-apply-tip">
        💡 申报后由运营团队 3 个工作日内审核，结果通过短信通知
      </div>
      <button class="wtd-apply-btn" @click="onSubmitApply">提交申报</button>

      <!-- 类型选择弹窗 -->
      <van-popup v-model:show="showTypePicker" position="bottom" round>
        <van-picker
          :columns="applyTypeOptions"
          @confirm="onTypeConfirm"
          @cancel="showTypePicker = false"
        />
      </van-popup>
    </section>

    <!-- Tab 4 · 历年回顾 -->
    <section v-if="currentTab === 'history'" class="wtd-section">
      <div class="wtd-section-title">
        <span class="wtd-section-bar"></span>
        <h2>历年回顾</h2>
      </div>
      <div class="wtd-history-timeline">
        <div v-for="year in historyYears" :key="year.year" class="wtd-history-item">
          <div class="wtd-history-year">{{ year.year }}</div>
          <div class="wtd-history-card">
            <div class="wtd-history-theme">{{ year.theme }}</div>
            <div class="wtd-history-stats">
              <span class="wtd-history-stat">👥 {{ year.participants }} 人</span>
              <span class="wtd-history-stat">🏙️ {{ year.cities }} 城</span>
              <span class="wtd-history-stat">💬 {{ year.stories }} 故事</span>
            </div>
            <div class="wtd-history-desc">{{ year.desc }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Tab 5 · 参与方式 -->
    <section v-if="currentTab === 'join'" class="wtd-section">
      <div class="wtd-section-title">
        <span class="wtd-section-bar"></span>
        <h2>个人如何参与</h2>
      </div>
      <div class="wtd-join-grid">
        <div class="wtd-join-item" @click="onJoin('story')">
          <div class="wtd-join-emoji">📝</div>
          <div class="wtd-join-title">发布告白故事</div>
          <div class="wtd-join-desc">+1 喜糖奖励 · 进入喜事星球</div>
        </div>
        <div class="wtd-join-item" @click="onJoin('invite')">
          <div class="wtd-join-emoji">💌</div>
          <div class="wtd-join-title">发喜帖邀请</div>
          <div class="wtd-join-desc">免费创建 6 场景喜帖</div>
        </div>
        <div class="wtd-join-item" @click="onJoin('album')">
          <div class="wtd-join-emoji">📸</div>
          <div class="wtd-join-title">上传相册</div>
          <div class="wtd-join-desc">个人主页博客式展示</div>
        </div>
        <div class="wtd-join-item" @click="onJoin('feed')">
          <div class="wtd-join-emoji">🪐</div>
          <div class="wtd-join-title">逛喜事星球</div>
          <div class="wtd-join-desc">看所有人的喜事</div>
        </div>
        <div class="wtd-join-item" @click="onJoin('market')">
          <div class="wtd-join-emoji">🛍️</div>
          <div class="wtd-join-title">逛甜蜜集市</div>
          <div class="wtd-join-desc">看商家创意案例</div>
        </div>
        <div class="wtd-join-item" @click="onJoin('honeymoon')">
          <div class="wtd-join-emoji">🌙</div>
          <div class="wtd-join-title">看蜜月宇宙</div>
          <div class="wtd-join-desc">11 大蜜月圣地</div>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'

const router = useRouter()

function goBack() {
  if (window.history.length > 1) router.back()
  else router.replace('/')
}

function onShare() {
  showSuccessToast('链接已复制 · 邀请朋友加入 520 世界告白日')
}

// ─── 5 大 tab ───
const tabs = [
  { key: 'origin',  emoji: '📖', label: '节日由来' },
  { key: 'global',  emoji: '🌍', label: '全球活动' },
  { key: 'apply',   emoji: '📋', label: '节日申报' },
  { key: 'history', emoji: '🏆', label: '历年回顾' },
  { key: 'join',    emoji: '✨', label: '参与方式' },
]
const currentTab = ref('origin')

// ─── 全球活动城市 mock ───
const cities = [
  { name: '南阳',   theme: '府衙集体婚礼',       emoji: '🏛️', status: '已申报', bg: 'linear-gradient(135deg, #FFE8D6, #FFCFA8)' },
  { name: '深圳',   theme: '海岛告白仪式',       emoji: '🌊', status: '已申报', bg: 'linear-gradient(135deg, #D4F0FF, #A8DCFF)' },
  { name: '北京',   theme: '中央广场快闪',       emoji: '🏙️', status: '筹备中', bg: 'linear-gradient(135deg, #F0E8FF, #D8C8FF)' },
  { name: '上海',   theme: '外滩集体告白',       emoji: '🌃', status: '已申报', bg: 'linear-gradient(135deg, #FFE0E8, #FFC0D0)' },
  { name: '成都',   theme: '茶馆喜事说书',       emoji: '🍵', status: '筹备中', bg: 'linear-gradient(135deg, #E8F5E0, #C8E5B8)' },
  { name: '杭州',   theme: '西湖游船告白',       emoji: '🌸', status: '已申报', bg: 'linear-gradient(135deg, #FFE0F0, #FFC0E0)' },
]

// ─── 节日申报表单 ───
const applyTypeOptions = [
  { text: '🏪 商家', value: '商家' },
  { text: '👤 个人', value: '个人' },
  { text: '🏛️ 城市', value: '城市' },
  { text: '📰 媒体', value: '媒体' },
]
const showTypePicker = ref(false)
const applyForm = reactive({
  type: '',
  name: '',
  phone: '',
  title: '',
  desc: '',
  city: '',
})
function onTypeConfirm({ selectedOptions }) {
  applyForm.type = selectedOptions[0]?.text || ''
  showTypePicker.value = false
}
function onSubmitApply() {
  if (!applyForm.type) { showToast('请选择申报类型'); return }
  if (!applyForm.name) { showToast('请填写姓名或品牌'); return }
  if (!/^1[3-9]\d{9}$/.test(applyForm.phone)) { showToast('手机号格式错误'); return }
  if (!applyForm.title) { showToast('请填写活动主题'); return }
  if (!applyForm.desc) { showToast('请填写活动介绍'); return }
  showSuccessToast('申报已提交 · 3 个工作日内审核')
  Object.assign(applyForm, { type: '', name: '', phone: '', title: '', desc: '', city: '' })
}

// ─── 历年回顾 ───
const historyYears = [
  { year: '2026', theme: '让爱发光 · 全球告白季', participants: '50万+', cities: 32, stories: '12万+', desc: '覆盖全国 32 城，世界告白日主题曲《让爱发光》登陆 QQ 音乐热门榜' },
  { year: '2025', theme: '世界告白日 · 我们的故事', participants: '30万+', cities: 22, stories: '8万+',  desc: '首推"告白气球"全国派送，与 10 城商家联动推出限定喜糖' },
  { year: '2024', theme: '521 喜事宇宙 · 全城热恋', participants: '15万+', cities: 15, stories: '5万+',  desc: '从南阳起步，第一个"集体婚礼仪式"在府衙举办' },
  { year: '2023', theme: '520 · 我爱你', participants: '5万+',  cities: 8,  stories: '2万+',  desc: '520.baby 上线，第一次"全城告白"线上活动' },
]

// ─── 参与方式跳转 ───
function onJoin(type) {
  const routeMap = {
    story:    '/publish',
    invite:   '/invitation',
    album:    '/good-item-publish?mode=album',
    feed:     '/planet',
    market:   '/market',
    honeymoon: '/honeymoon',
  }
  router.push(routeMap[type] || '/')
}
</script>

<style scoped>
.wtd-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF5E8 0%, #FAFAFA 60%);
  padding-bottom: 40px;
  font-family: 'Noto Sans SC', -apple-system, sans-serif;
}

.wtd-nav-share {
  font-size: 14px;
  color: #c2185b;
  cursor: pointer;
}

/* ============ Hero Banner ============ */
.wtd-hero {
  position: relative;
  height: 360px;
  background: linear-gradient(135deg, #FF6B9D 0%, #C2185B 50%, #880E4F 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-top: 46px;
}

.wtd-hero-content {
  text-align: center;
  z-index: 2;
}

.wtd-hero-emoji { font-size: 64px; margin-bottom: 8px; }
.wtd-hero-date {
  font-size: 80px;
  font-weight: 900;
  letter-spacing: 4px;
  line-height: 1;
  background: linear-gradient(180deg, #FFE8D6 0%, #FFD0D0 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
.wtd-hero-title {
  font-size: 28px;
  font-weight: 700;
  margin-top: 8px;
  letter-spacing: 4px;
}
.wtd-hero-sub {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 8px;
}
.wtd-hero-tags {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}
.wtd-hero-tag {
  padding: 4px 12px;
  background: rgba(255,255,255,0.25);
  border: 1px solid rgba(255,255,255,0.5);
  border-radius: 14px;
  font-size: 12px;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

/* 装饰 emoji */
.wtd-hero-deco {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}
.wtd-deco-emoji {
  position: absolute;
  font-size: 32px;
  opacity: 0.4;
  animation: wtdFloat 6s ease-in-out infinite;
}
.wtd-deco-emoji:nth-child(1) { top: 20%; left: 10%; animation-delay: 0s; }
.wtd-deco-emoji:nth-child(2) { top: 30%; right: 12%; animation-delay: 1s; }
.wtd-deco-emoji:nth-child(3) { bottom: 25%; left: 15%; animation-delay: 2s; }
.wtd-deco-emoji:nth-child(4) { bottom: 20%; right: 10%; animation-delay: 1.5s; }
.wtd-deco-emoji:nth-child(5) { top: 15%; left: 50%; animation-delay: 0.5s; }
.wtd-deco-emoji:nth-child(6) { bottom: 15%; right: 50%; animation-delay: 2.5s; }
@keyframes wtdFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

/* ============ Tabs ============ */
.wtd-tabs {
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
.wtd-tabs { scrollbar-width: none; -ms-overflow-style: none; }
.wtd-tabs::-webkit-scrollbar { display: none; }

.wtd-tab-item {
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
  transition: all 0.2s;
  white-space: nowrap;
}
.wtd-tab-item.active {
  background: linear-gradient(135deg, #FF6B9D, #C2185B);
  color: #fff;
  font-weight: 600;
}
.wtd-tab-emoji { font-size: 14px; }

/* ============ Section 通用 ============ */
.wtd-section {
  padding: 20px 16px;
  background: #fff;
  margin: 12px 0;
}

.wtd-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.wtd-section-bar {
  width: 4px;
  height: 18px;
  background: linear-gradient(180deg, #FF6B9D, #C2185B);
  border-radius: 2px;
}
.wtd-section-title h2 {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

/* ============ Tab 1 · 节日由来 ============ */
.wtd-origin-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.wtd-origin-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #FFF5F8 0%, #FFE8F0 100%);
  border-radius: 12px;
}
.wtd-origin-emoji {
  font-size: 32px;
  flex-shrink: 0;
}
.wtd-origin-text h3 {
  font-size: 15px;
  font-weight: 700;
  color: #c2185b;
  margin: 0 0 6px 0;
}
.wtd-origin-text p {
  font-size: 13px;
  color: #555;
  line-height: 1.6;
  margin: 0;
}

/* ============ Tab 2 · 全球活动 ============ */
.wtd-cities-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.wtd-city-card {
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.wtd-city-emoji { font-size: 32px; margin-bottom: 8px; }
.wtd-city-name { font-size: 16px; font-weight: 700; color: #333; }
.wtd-city-theme { font-size: 12px; color: #666; margin-top: 4px; }
.wtd-city-status {
  display: inline-block;
  margin-top: 8px;
  padding: 2px 10px;
  background: rgba(255,255,255,0.6);
  border-radius: 10px;
  font-size: 11px;
  color: #c2185b;
  font-weight: 600;
}

/* ============ Tab 3 · 节日申报 ============ */
.wtd-apply-intro {
  background: linear-gradient(135deg, #FFF5E8, #FFE8D0);
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 13px;
  color: #8B4513;
  margin-bottom: 16px;
}
.wtd-apply-form {
  border-radius: 12px;
  overflow: hidden;
}
.wtd-apply-tip {
  margin-top: 12px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 12px;
  color: #888;
  text-align: center;
}
.wtd-apply-btn {
  margin-top: 16px;
  width: 100%;
  padding: 14px;
  border: none;
  background: linear-gradient(135deg, #FF6B9D, #C2185B);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  border-radius: 24px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(194, 24, 91, 0.3);
}
.wtd-apply-btn:active { transform: scale(0.98); }

/* ============ Tab 4 · 历年回顾 ============ */
.wtd-history-timeline {
  position: relative;
  padding-left: 60px;
}
.wtd-history-timeline::before {
  content: '';
  position: absolute;
  left: 50px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: linear-gradient(180deg, #FF6B9D, #FFD0D0);
}
.wtd-history-item {
  position: relative;
  margin-bottom: 16px;
}
.wtd-history-year {
  position: absolute;
  left: -60px;
  top: 16px;
  width: 40px;
  text-align: center;
  font-size: 14px;
  font-weight: 700;
  color: #c2185b;
  background: #fff;
  padding: 4px 0;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(194, 24, 91, 0.1);
}
.wtd-history-card {
  background: #fff;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #f0e8e0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
}
.wtd-history-theme {
  font-size: 15px;
  font-weight: 700;
  color: #333;
  margin-bottom: 8px;
}
.wtd-history-stats {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.wtd-history-stat {
  font-size: 12px;
  color: #c2185b;
  background: rgba(194, 24, 91, 0.08);
  padding: 2px 8px;
  border-radius: 6px;
}
.wtd-history-desc {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
}

/* ============ Tab 5 · 参与方式 ============ */
.wtd-join-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.wtd-join-item {
  padding: 20px 16px;
  background: linear-gradient(135deg, #FFF5F8 0%, #FFE8F0 100%);
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.15s;
}
.wtd-join-item:active { transform: scale(0.96); }
.wtd-join-emoji { font-size: 36px; margin-bottom: 8px; }
.wtd-join-title {
  font-size: 15px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.wtd-join-desc {
  font-size: 12px;
  color: #888;
}
</style>