<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import api, { unwrapData } from '../api'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
// 2026-07-06 未央 · “近期喜事”接 /api/joy-events?sort=latest
const recentJoy = ref([])
async function fetchRecentJoy() {
  try {
    const data = await unwrapData(api.get('/joy-events', { params: { sort: 'latest', limit: 4 } }))
    recentJoy.value = (data?.list || []).map(j => ({
      id: j.id,
      title: j.title || '一段喜事',
      content: j.content || '',
      city: j.location_city || '',
      icon: '🎉'
    }))
  } catch (e) {
    console.log('calendar recent joy fetch failed:', e.message)
  }
}

// 当月
const today = new Date()
const year = ref(today.getFullYear())
const month = ref(today.getMonth() + 1) // 1-12

// 月份切换
function prevMonth() {
  if (month.value === 1) { year.value--; month.value = 12 }
  else month.value--
}
function nextMonth() {
  if (month.value === 12) { year.value++; month.value = 1 }
  else month.value++
}

// 当月第一天是星期几 (0=周日)
const firstDay = computed(() => new Date(year.value, month.value - 1, 1).getDay())
// 当月天数
const daysInMonth = computed(() => new Date(year.value, month.value, 0).getDate())

// 喜事日历标记（节气/节日/宜嫁娶吉日）
const festivalData = {
  '1-1': { name: '元旦', type: 'festival' },
  '2-14': { name: '情人节', type: 'romantic' },
  '3-8': { name: '女神节', type: 'romantic' },
  '5-1': { name: '劳动节', type: 'festival' },
  '5-20': { name: '520 告白日', type: 'romantic', big: true },
  '5-21': { name: '521 告白日', type: 'romantic' },
  '6-1': { name: '儿童节', type: 'family' },
  '6-22': { name: '端午', type: 'festival' },
  '7-7': { name: '七夕', type: 'romantic', big: true },
  '8-4': { name: '七夕 · 女儿节', type: 'romantic' },
  '8-22': { name: '七夕', type: 'romantic' },
  '9-9': { name: '重阳', type: 'family' },
  '10-1': { name: '国庆', type: 'festival' },
  '10-15': { name: '下元节', type: 'family' },
  '11-11': { name: '光棍节', type: 'romantic' },
  '12-24': { name: '平安夜', type: 'romantic' },
  '12-25': { name: '圣诞节', type: 'romantic' },
  // 节气（2026 年）
  '1-5': { name: '小寒', type: 'jieqi' },
  '1-20': { name: '大寒', type: 'jieqi' },
  '2-3': { name: '立春', type: 'jieqi', big: true },
  '2-18': { name: '雨水', type: 'jieqi' },
  '3-5': { name: '惊蛰', type: 'jieqi' },
  '3-20': { name: '春分', type: 'jieqi', big: true },
  '4-4': { name: '清明', type: 'jieqi' },
  '4-20': { name: '谷雨', type: 'jieqi' },
  '5-5': { name: '立夏', type: 'jieqi', big: true },
  '5-21': { name: '小满', type: 'jieqi' },
  '6-5': { name: '芒种', type: 'jieqi' },
  '6-21': { name: '夏至', type: 'jieqi', big: true },
  '7-7': { name: '小暑', type: 'jieqi' },
  '7-22': { name: '大暑', type: 'jieqi' },
  '8-7': { name: '立秋', type: 'jieqi', big: true },
  '8-23': { name: '处暑', type: 'jieqi' },
  '9-7': { name: '白露', type: 'jieqi' },
  '9-22': { name: '秋分', type: 'jieqi', big: true },
  '10-8': { name: '寒露', type: 'jieqi' },
  '10-23': { name: '霜降', type: 'jieqi' },
  '11-7': { name: '立冬', type: 'jieqi', big: true },
  '11-22': { name: '小雪', type: 'jieqi' },
  '12-7': { name: '大雪', type: 'jieqi' },
  '12-21': { name: '冬至', type: 'jieqi', big: true }
}

// 简单的"宜嫁娶"规则：双数日 + 当月有节日的前后 3 天
function isAuspicious(d) {
  if (d % 2 === 0) return true // 双数日宜嫁娶（民间说法）
  return false
}

function getMark(d) {
  const key = `${month.value}-${d}`
  return festivalData[key] || null
}

function isToday(d) {
  return d === today.getDate() && month.value === (today.getMonth() + 1) && year.value === today.getFullYear()
}

const weekHeaders = ['日', '一', '二', '三', '四', '五', '六']

const cells = computed(() => {
  const arr = []
  // 前面填充空白
  for (let i = 0; i < firstDay.value; i++) arr.push({ blank: true })
  // 当月日期
  for (let d = 1; d <= daysInMonth.value; d++) {
    arr.push({
      blank: false,
      day: d,
      mark: getMark(d),
      today: isToday(d),
      auspicious: isAuspicious(d)
    })
  }
  return arr
})

const upcoming = computed(() => {
  // 找出当月和下个月的节日
  const list = []
  for (const [k, v] of Object.entries(festivalData)) {
    const [m, d] = k.split('-').map(Number)
    if (m >= month.value) {
      list.push({ month: m, day: d, ...v })
    }
  }
  return list.slice(0, 6)
})

function clickDay(c) {
  if (c.blank) return
  const tags = []
  if (c.auspicious) tags.push('宜嫁娶')
  if (c.mark) tags.push(c.mark.name)
  if (tags.length === 0) {
    showToast({ message: `${month.value}月${c.day}日 · 平日`, duration: 1500 })
  } else {
    showToast({ message: `${month.value}月${c.day}日 · ${tags.join(' · ')}`, duration: 2000 })
  }
}

onMounted(() => {
  document.title = '佳期有约 · 甜蜜联盟'
  fetchRecentJoy()
})
</script>

<template>
  <div class="calendar-page">
    <van-nav-bar title="佳期有约" left-arrow @click-left="safeBack(router)" />

    <!-- 月份切换 -->
    <div class="month-bar">
      <span class="month-arrow" @click="prevMonth">‹</span>
      <span class="month-title">{{ year }}年{{ month }}月</span>
      <span class="month-arrow" @click="nextMonth">›</span>
    </div>

    <!-- 周表头 -->
    <div class="week-row">
      <span v-for="w in weekHeaders" :key="w" class="week-cell">{{ w }}</span>
    </div>

    <!-- 日期网格 -->
    <div class="day-grid">
      <div v-for="(c, i) in cells" :key="i"
        class="day-cell"
        :class="{ blank: c.blank, today: c.today, auspicious: c.auspicious, 'has-mark': c.mark, 'big-mark': c.mark?.big }"
        @click="clickDay(c)"
      >
        <span v-if="!c.blank" class="day-num">{{ c.day }}</span>
        <span v-if="c.mark" class="day-mark">{{ c.mark.name }}</span>
        <span v-if="c.auspicious && !c.mark" class="day-mark auspicious-mark">宜嫁娶</span>
      </div>
    </div>

    <!-- 图例 -->
    <div class="legend">
      <div class="legend-item"><span class="dot romantic"></span>节日/情人节</div>
      <div class="legend-item"><span class="dot jieqi"></span>节气</div>
      <div class="legend-item"><span class="dot auspicious"></span>宜嫁娶</div>
      <div class="legend-item"><span class="dot today-dot"></span>今天</div>
    </div>

    <!-- 即将到来 -->
    <div class="upcoming">
      <div class="upcoming-title">🎊 接下来</div>
      <div v-for="(u, i) in upcoming" :key="i" class="upcoming-item">
        <div class="upcoming-date">{{ u.month }}.{{ u.day }}</div>
        <div class="upcoming-name">{{ u.name }}</div>
        <div class="upcoming-type" :class="u.type">
          {{ u.type === 'romantic' ? '情人节' : u.type === 'festival' ? '节日' : u.type === 'jieqi' ? '节气' : '家庭' }}
        </div>
      </div>
    </div>

    <!-- 近期喜事 - 未央 2026-07-06 加 -->
    <div v-if="recentJoy.length" class="recent-joy">
      <div class="recent-joy-title">💕 近期喜事</div>
      <div v-for="j in recentJoy" :key="j.id" class="recent-joy-item">
        <span class="recent-joy-icon">{{ j.icon }}</span>
        <div class="recent-joy-body">
          <div class="recent-joy-text">{{ j.title }}</div>
          <div v-if="j.city" class="recent-joy-meta">📍 {{ j.city }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.calendar-page { background: #fafafa; min-height: 100vh; padding-bottom: 20px; }
.month-bar {
  display: flex; justify-content: center; align-items: center;
  padding: 20px;
  background: white;
}
.month-arrow {
  font-size: 28px;
  color: #c2185b;
  padding: 0 20px;
  cursor: pointer;
}
.month-title { font-size: 22px; font-weight: 600; margin: 0 20px; }

.week-row {
  display: grid; grid-template-columns: repeat(7, 1fr);
  background: white;
  border-bottom: 1px solid #f0f0f0;
}
.week-cell {
  text-align: center;
  padding: 10px 0;
  font-size: 12px;
  color: #888;
}

.day-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  padding: 8px;
  background: white;
}
.day-cell {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  position: relative;
}
.day-cell.blank { visibility: hidden; }
.day-num { font-size: 15px; line-height: 1.2; }
.day-mark {
  font-size: 9px;
  line-height: 1.2;
  margin-top: 2px;
  color: #999;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 90%;
  white-space: nowrap;
}
.day-cell.has-mark { background: linear-gradient(135deg, #fff3cd, #fff8e7); }
.day-cell.has-mark.big-mark { background: linear-gradient(135deg, #ffd1dc, #fff0f5); }
.day-cell.has-mark.big-mark .day-num { color: #c2185b; font-weight: 700; }
.day-cell.today {
  background: #c2185b;
  color: white;
}
.day-cell.today .day-num, .day-cell.today .day-mark { color: white; }
.day-cell.auspicious:not(.has-mark):not(.today) {
  background: linear-gradient(135deg, #e8f5e9, #f1f8e9);
}
.auspicious-mark { color: #2e7d32 !important; font-weight: 600; }

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
  background: white;
  margin-top: 12px;
  border-radius: 12px;
  margin: 12px 16px;
  font-size: 12px;
  color: #666;
}
.legend-item { display: flex; align-items: center; gap: 6px; }
.dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
.dot.romantic { background: #ffd1dc; }
.dot.jieqi { background: #fff3cd; }
.dot.auspicious { background: #e8f5e9; }
.dot.today-dot { background: #c2185b; }

.upcoming {
  background: white;
  margin: 16px;
  border-radius: 12px;
  padding: 16px;
}
.upcoming-title { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
.upcoming-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}
.upcoming-item:last-child { border-bottom: none; }
.upcoming-date {
  font-size: 13px;
  color: #888;
  width: 60px;
  font-weight: 500;
}
.upcoming-name { flex: 1; font-size: 14px; }
.upcoming-type {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
}
.upcoming-type.romantic { background: #fce4ec; color: #c2185b; }
.upcoming-type.festival { background: #fff3cd; color: #856404; }
.upcoming-type.jieqi { background: #e8f5e9; color: #2e7d32; }
.upcoming-type.family { background: #e3f2fd; color: #1565c0; }

/* 近期喜事 - 未央 2026-07-06 加 */
.recent-joy {
  margin: 16px;
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.recent-joy-title {
  font-size: 16px;
  font-weight: 600;
  color: #c92a42;
  margin-bottom: 12px;
}
.recent-joy-item {
  display: flex;
  align-items: flex-start;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
  gap: 10px;
}
.recent-joy-item:last-child { border-bottom: none; }
.recent-joy-icon {
  font-size: 22px;
  flex-shrink: 0;
}
.recent-joy-body { flex: 1; min-width: 0; }
.recent-joy-text {
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.recent-joy-meta {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
}
</style>