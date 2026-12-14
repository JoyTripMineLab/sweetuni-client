<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
// 集体婚礼活动详情
const activity = {
  title: '南阳首届集体婚礼',
  subtitle: '明制汉婚 · 三书六礼 · 凤冠霞帔',
  date: '2026-10-01',
  weekday: '周四',
  venue: '南阳府衙',
  city: '南阳',
  total_couples: 50,
  applied: 32,
  remaining_days: 94
}

const schedule = [
  { time: '08:00', event: '新人在府衙正门集合（着明制汉服）', icon: '👘' },
  { time: '08:30', event: '净手礼 · 入场', icon: '💧' },
  { time: '09:00', event: '三书六礼 · 聘礼呈递', icon: '📜' },
  { time: '09:30', event: '新人入堂 · 就位', icon: '🚪' },
  { time: '10:00', event: '正婚礼 · 拜堂（50 对同时）', icon: '🪷' },
  { time: '10:30', event: '合卺交杯 · 结发为夫妻', icon: '💞' },
  { time: '11:00', event: '执手盟誓 · 集体宣读', icon: '🤝' },
  { time: '11:30', event: '礼成 · 花轿迎亲巡游', icon: '🎎' },
  { time: '12:00', event: '喜宴 · 全城同庆', icon: '🍲' }
]

const features = [
  { icon: '👘', title: '明制汉婚', desc: '全程还原明制汉婚仪轨' },
  { icon: '📜', title: '三书六礼', desc: '聘礼、礼书、迎亲、拜堂' },
  { icon: '👑', title: '凤冠霞帔', desc: '明制婚服，新人全套装扮' },
  { icon: '💞', title: '合卺交杯', desc: '复原传统婚仪之精髓' },
  { icon: '🎎', title: '花轿迎亲', desc: '全城巡游，与民同乐' },
  { icon: '📸', title: '专业跟拍', desc: '汉服摄影师全程跟拍' }
]

const reviews = [
  { couple: '李先生 & 王女士', text: '明制汉婚的仪式感太震撼了，50 对新人一起拜堂，终身难忘。', date: '2026-05-22' },
  { couple: '张先生 & 陈女士', text: '三书六礼的过程让我们重新理解了婚姻的分量。', date: '2026-05-22' },
  { couple: '刘先生 & 赵女士', text: '凤冠霞帔太美了，回家爸妈看照片都哭了。', date: '2026-05-23' }
]

const pastEvents = [
  { year: '2025', title: '南阳世界告白日 · 集体婚礼（30 对）', cover: '💒' },
  { year: '2024', title: '中原婚俗文化节 · 集体婚礼（20 对）', cover: '🏮' }
]

function apply() {
  if (activity.applied >= activity.total_couples) {
    showToast({ message: '名额已满，可加入候补名单', duration: 2000 })
    return
  }
  if (!confirm(`确认报名参加《${activity.title}》？\n时间：${activity.date} (${activity.weekday})\n地点：${activity.venue}`)) return
  showToast({ message: '报名成功！客服将在 24 小时内联系您', duration: 2500 })
}

onMounted(() => {
  document.title = '集体婚礼 · 甜蜜联盟'
})
</script>

<template>
  <div class="gw-page">
    <van-nav-bar title="集体婚礼" left-arrow @click-left="safeBack(router)" />

    <!-- 顶部 Hero -->
    <div class="hero">
      <div class="hero-cover">💒</div>
      <div class="hero-content">
        <div class="hero-subtitle">{{ activity.subtitle }}</div>
        <div class="hero-title">{{ activity.title }}</div>
        <div class="hero-meta">
          <div class="hero-meta-item">
            <div class="hero-meta-label">📅 日期</div>
            <div class="hero-meta-value">{{ activity.date }}</div>
          </div>
          <div class="hero-meta-item">
            <div class="hero-meta-label">📍 地点</div>
            <div class="hero-meta-value">{{ activity.venue }}</div>
          </div>
          <div class="hero-meta-item">
            <div class="hero-meta-label">💑 名额</div>
            <div class="hero-meta-value">{{ activity.applied }}/{{ activity.total_couples }} 对</div>
          </div>
        </div>
        <div class="hero-countdown">
          距离活动还有 <strong>{{ activity.remaining_days }}</strong> 天
        </div>
      </div>
    </div>

    <!-- 亮点 -->
    <div class="section">
      <div class="section-title">✨ 活动亮点</div>
      <div class="features-grid">
        <div v-for="f in features" :key="f.title" class="feature-item">
          <div class="feature-icon">{{ f.icon }}</div>
          <div class="feature-title">{{ f.title }}</div>
          <div class="feature-desc">{{ f.desc }}</div>
        </div>
      </div>
    </div>

    <!-- 流程 -->
    <div class="section">
      <div class="section-title">📋 活动流程</div>
      <div class="schedule-list">
        <div v-for="(s, i) in schedule" :key="i" class="schedule-item">
          <div class="schedule-icon">{{ s.icon }}</div>
          <div class="schedule-time">{{ s.time }}</div>
          <div class="schedule-line" v-if="i < schedule.length - 1"></div>
          <div class="schedule-event">{{ s.event }}</div>
        </div>
      </div>
    </div>

    <!-- 报名 -->
    <div class="apply-card">
      <div class="apply-title">立即报名</div>
      <div class="apply-subtitle">还剩 {{ activity.total_couples - activity.applied }} 对名额</div>
      <button class="apply-btn" @click="apply">💒 我要报名</button>
      <div class="apply-hint">报名后客服 24 小时内联系，享平台喜糖礼包</div>
    </div>

    <!-- 历届回顾 -->
    <div class="section">
      <div class="section-title">📚 历届回顾</div>
      <div v-for="p in pastEvents" :key="p.year" class="past-card">
        <div class="past-cover">{{ p.cover }}</div>
        <div class="past-info">
          <div class="past-year">{{ p.year }}</div>
          <div class="past-title">{{ p.title }}</div>
        </div>
      </div>
    </div>

    <!-- 新人感言 -->
    <div class="section">
      <div class="section-title">💬 新人感言</div>
      <div v-for="r in reviews" :key="r.couple" class="review-card">
        <div class="review-text">"{{ r.text }}"</div>
        <div class="review-meta">
          <span>{{ r.couple }}</span>
          <span>{{ r.date }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gw-page { background: #fafafa; min-height: 100vh; padding-bottom: 20px; }

.hero {
  background: linear-gradient(135deg, #c2185b, #e8477c, #d4a14a);
  color: white;
  padding: 30px 16px 24px;
  position: relative;
}
.hero-cover { font-size: 64px; text-align: center; margin-bottom: 16px; }
.hero-subtitle { font-size: 12px; opacity: 0.9; text-align: center; margin-bottom: 4px; }
.hero-title {
  font-size: 26px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 16px;
}
.hero-meta {
  display: flex;
  justify-content: space-around;
  background: rgba(255,255,255,0.15);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 16px;
}
.hero-meta-item { text-align: center; }
.hero-meta-label { font-size: 11px; opacity: 0.85; }
.hero-meta-value { font-size: 14px; font-weight: 600; margin-top: 2px; }
.hero-countdown {
  text-align: center;
  font-size: 14px;
  background: rgba(255,255,255,0.2);
  padding: 10px;
  border-radius: 8px;
}
.hero-countdown strong { font-size: 20px; color: #ffd700; }

.section {
  background: white;
  margin: 12px 16px;
  border-radius: 12px;
  padding: 16px;
}
.section-title { font-size: 16px; font-weight: 700; margin-bottom: 12px; }

.features-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}
.feature-item { text-align: center; padding: 8px; }
.feature-icon { font-size: 36px; margin-bottom: 4px; }
.feature-title { font-size: 13px; font-weight: 600; margin-bottom: 2px; }
.feature-desc { font-size: 11px; color: #888; line-height: 1.4; }

.schedule-list { padding-left: 8px; }
.schedule-item {
  display: flex;
  align-items: flex-start;
  padding: 8px 0;
  position: relative;
}
.schedule-icon { font-size: 24px; margin-right: 12px; flex-shrink: 0; }
.schedule-time {
  font-size: 13px;
  font-weight: 600;
  color: #c2185b;
  width: 50px;
  flex-shrink: 0;
}
.schedule-event {
  flex: 1;
  font-size: 13px;
  color: #444;
  margin-left: 8px;
  position: relative;
  padding-bottom: 8px;
}
.schedule-line {
  position: absolute;
  left: 38px;
  top: 36px;
  bottom: 0;
  width: 2px;
  background: #fce4ec;
}

.apply-card {
  background: white;
  margin: 12px 16px;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  border: 2px solid #c2185b;
}
.apply-title { font-size: 18px; font-weight: 700; color: #c2185b; margin-bottom: 4px; }
.apply-subtitle { font-size: 12px; color: #888; margin-bottom: 12px; }
.apply-btn {
  background: linear-gradient(135deg, #c2185b, #e8477c);
  color: white;
  border: none;
  padding: 12px 40px;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(194,24,91,0.3);
}
.apply-hint { font-size: 11px; color: #999; margin-top: 8px; }

.past-card, .review-card {
  display: flex;
  background: #fff;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  border: 1px solid #f0f0f0;
}
.past-cover { font-size: 40px; margin-right: 12px; }
.past-year { font-size: 12px; color: #c2185b; font-weight: 600; }
.past-title { font-size: 13px; color: #444; margin-top: 2px; }

.review-card {
  display: block;
  padding: 14px;
}
.review-text {
  font-size: 13px;
  color: #444;
  line-height: 1.7;
  margin-bottom: 8px;
}
.review-meta {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #999;
}
</style>