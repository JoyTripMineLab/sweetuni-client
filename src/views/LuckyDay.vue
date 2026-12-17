<template>
  <div class="lucky-day">
    <!-- 顶部导航(2026-07-09 未央补:返回上一页/回到主页) -->
    <van-nav-bar
      title="择吉日"
      left-arrow
      left-text="返回"
      @click-left="onBack"
      fixed
      placeholder
    />
    <!-- 顶部吉言金句 -->
    <div class="hero-banner">
      <div class="hero-inner">
        <div class="hero-eyebrow">{{ solarDate }} · {{ lunarDate }}</div>
        <div class="hero-quote">{{ quote.text }}</div>
        <div class="hero-scene">{{ quote.scene }}</div>
      </div>
      <div class="hero-deco">☸</div>
    </div>

    <!-- 公农历对照 + 宜忌 -->
    <div class="date-card">
      <div class="date-main">
        <div class="date-gregorian">
          <span class="dg-day">{{ day }}</span>
          <span class="dg-monyr">{{ monthYear }}</span>
        </div>
        <div class="date-lunar">{{ lunarFull }}</div>
        <div class="date-weekday">{{ weekday }}</div>
        <div class="date-zodiac">生肖 {{ zodiac }} · {{ ganZhiYear }}年 · {{ ganZhiMonth }}月</div>
      </div>

      <!-- 吉神标签 -->
      <div class="lucky-tags" v-if="auspiciousDeities.length">
        <div class="tags-label">吉神</div>
        <div class="tags-row">
          <span
            class="tag tag-good"
            v-for="d in auspiciousDeities"
            :key="d.name"
            @click="showDeityDetail(d)"
          >{{ d.name }}</span>
        </div>
      </div>

      <!-- 建除十二神（2026-12-17 沐燊：择吉日底层参考十二建星） -->
      <div class="jianchu-section" v-if="jcInfo">
        <div class="jc-head">
          <div class="jc-badge" :class="'jc-badge--' + jcInfo.tone">{{ jcInfo.name }}</div>
          <div class="jc-title">
            建除十二神 · {{ jcInfo.good ? '黄道吉日' : '黑道日' }}
            <span class="jc-sub">{{ jcInfo.ganzhiDay }}日 · 月建{{ jcInfo.monthBuild }}</span>
          </div>
        </div>
        <div class="jc-line jc-line--yi">宜 {{ jcInfo.yi.join('、') }}</div>
        <div class="jc-line jc-line--ji">忌 {{ jcInfo.ji.join('、') }}</div>
        <div class="jc-note">口诀：{{ jianchuKoujue }}</div>
      </div>

      <!-- 宜忌 -->
      <div class="yiji-section">
        <div class="yiji-row yiji-yi" v-if="yiList.length">
          <div class="yiji-label">宜</div>
          <div class="yiji-items">
            <span class="yi-item" v-for="item in yiList" :key="item">{{ item }}</span>
          </div>
        </div>
        <div class="yiji-row yiji-ji" v-if="jiList.length">
          <div class="yiji-label">忌</div>
          <div class="yiji-items">
            <span class="ji-item" v-for="item in jiList" :key="item">{{ item }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 月历吉日图 -->
    <div class="calendar-section">
      <div class="cal-header">
        <div class="cal-nav" @click="prevMonth">
          <van-icon name="arrow-left" />
        </div>
        <div class="cal-title">{{ calYear }}年{{ calMonth + 1 }}月</div>
        <div class="cal-nav" @click="nextMonth">
          <van-icon name="arrow" />
        </div>
      </div>

      <!-- 星期标题 -->
      <div class="cal-weekdays">
        <span v-for="d in ['日','一','二','三','四','五','六']" :key="d">{{ d }}</span>
      </div>

      <!-- 日期格子 -->
      <div class="cal-grid">
        <div
          v-for="(cell, idx) in calCells"
          :key="idx"
          class="cal-cell"
          :class="{
            'cell-empty': !cell.day,
            'cell-today': cell.isToday,
            'cell-lucky': cell.isLucky,
            'cell-selected': cell.isSelected
          }"
          @click="cell.day && selectDate(cell)"
        >
          <span v-if="cell.day">{{ cell.day }}</span>
          <span v-if="cell.isLucky" class="lucky-dot">♥</span>
        </div>
      </div>
    </div>

    <!-- 底部导航 · 沐燊 7/12 改版 · 4 Tab + 中央囍(商家发布) -->
    <div class="bottom-nav">
      <div class="nav-item" @click="openBlissHub">
        <span class="nav-label">喜盟</span>
      </div>
      <div class="nav-item" @click="$router.push('/market')">
        <span class="nav-label">喜铺</span>
      </div>
      <div class="nav-item-center">
        <TabBarCenter to="/merchant/" />
      </div>
      <div class="nav-item" @click="$router.push('/fortune')">
        <span class="nav-label">喜签</span>
      </div>
      <div class="nav-item" @click="$router.push('/personal')">
        <span class="nav-label">我的</span>
      </div>
    </div>

    <!-- 喜盟抽屉 · 沐燊 7/12 · 7 个选项统一对接(6 子板块+返回首页) -->
    <BlissHubSheet v-model:show="showBlissHub" />

    <!-- 吉神详解弹窗 -->
    <van-popup v-model:show="showDeityPopup" round position="bottom" :style="{ maxHeight: '60vh' }">
      <div class="deity-popup" v-if="selectedDeity">
        <div class="deity-header">{{ selectedDeity.name }}</div>
        <div class="deity-desc">{{ selectedDeity.desc }}</div>
        <van-button type="primary" block round @click="showDeityPopup = false" class="deity-close-btn">
          我知道了
        </van-button>
      </div>
    </van-popup>

    <!-- 近期宜嫁娶吉日 - 未央 2026-07-06 加 -->
    <div v-if="luckyDays.length" class="lucky-days">
      <div class="lucky-days-title">🎎 近期宜嫁娶吉日</div>
      <div v-for="d in luckyDays" :key="d.id" class="lucky-day-item">
        <div class="lucky-day-tag">{{ d.item_type === 'tip' ? '宜' : '选' }}</div>
        <div class="lucky-day-text">{{ d.content }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const showBlissHub = ref(false)
function openBlissHub() { showBlissHub.value = true }
const canGoBack = ref(false)

function onBack() {
  // 浏览器栈有历史 + 同站 referrer → 真正 back;否则强制回主页
  if (canGoBack.value && document.referrer && document.referrer.includes(window.location.host)) {
    router.back()
  } else {
    router.replace('/')
  }
}

// 进入页面时检测能不能 back
onMounted(() => {
  canGoBack.value = window.history.length > 1
})
import { showToast } from 'vant'
import { calendar } from 'lunar-calendar'
import TabBarCenter from '../components/TabBarCenter.vue'
import BlissHubSheet from '../components/BlissHubSheet.vue'
import api, { unwrapData } from '../api'
// 2026-12-17 19:08 沐燊：择吉日底层参考十二建星（建除满平定执破危成收开闭）
import { jianChuOf, luckyDaysOfMonth, JIANCHU_KOUJUE } from '../utils/jianchu'

// 2026-07-06 未央 · “近期宜嫁娶吉日”接 /api/knowledge?category=tradition
const luckyDays = ref([])
async function fetchLuckyDays() {
  try {
    const data = await unwrapData(api.get('/knowledge', { params: { category: 'tradition' } }))
    const all = data?.items || []
    luckyDays.value = all.filter(it => it.item_type === 'tip' || it.item_type === 'sample').slice(0, 4)
  } catch (e) {
    console.log('lucky day tips fetch failed:', e.message)
  }
}

// ─── 今日数据 ───────────────────────────────────────────────
const today = new Date()
const curYear = today.getFullYear()
const curMonth = today.getMonth() // 0-indexed

const day = today.getDate()
const monthYear = `${curYear}年${curMonth + 1}月`
const weekday = '星期' + ['日','一','二','三','四','五','六'][today.getDay()]

// ─── 农历数据 ───────────────────────────────────────────────
const lunarData = calendar(curYear, curMonth + 1, 1)
const dayData = lunarData.monthData[day - 1]
const lunarDate = `${dayData.lunarMonthName}${dayData.lunarDayName}`
const lunarFull = `农历${dayData.lunarMonthName}${dayData.lunarDayName}`
const zodiac = lunarData.zodiac
const ganZhiYear = lunarData.GanZhiYear
const ganZhiMonth = lunarData.GanZhiMonth
const solarDate = `${curYear}年${String(curMonth + 1).padStart(2,'0')}月${String(day).padStart(2,'0')}日`

// ─── 宜忌 ────────────────────────────────────────────────────
// 基于天干地支推导的静态数据（第一版）
const yiList = ref(['嫁娶', '纳采', '订盟', '祭祀', '祈福', '求嗣'])
const jiList = ref(['动土', '破土', '安葬'])

const auspiciousDeities = ref([
  { name: '黄道吉日', desc: '诸事顺遂的一天，适合人生重要决定。古人选择此日行事，寓意顺利圆满。' },
  { name: '天德', desc: '天赐祥瑞之日，所求皆得护佑，诸事皆宜。' },
  { name: '月德', desc: '月令精华，宜营建嫁娶，福泽绵长。' },
  { name: '六合', desc: '命盘相合之日，宜嫁娶纳采，姻缘人事大吉。' },
  { name: '天赦', desc: '上天赦宥之日，百无禁忌，宜宽心行事。' },
])

// ─── 吉言寄语 ────────────────────────────────────────────────
const quotes = [
  { text: '宜嫁娶，宜结两姓之好，今日定情，白头永偕', scene: '婚嫁吉言' },
  { text: '宜订盟，宜纳采，良缘天定，鸾凤和鸣', scene: '订婚吉言' },
  { text: '诸事顺遂，宜心想事成，所愿皆得', scene: '通用吉言' },
  { text: '宜开市，宜招财进宝，新业初开，大吉大利', scene: '开业吉言' },
  { text: '宜出行，宜远行，一路平安，归来仍是少年', scene: '出行吉言' },
]
const quote = ref(quotes[Math.floor(Math.random() * quotes.length)])

// ─── 月历 ────────────────────────────────────────────────────
const calYear = ref(curYear)
const calMonth = ref(curMonth)
const selectedDate = ref({ year: curYear, month: curMonth, day })

// 2026-12-17 沐燊：所选日期的建除十二神（黄道/黑道 + 宜忌 + 口诀）
const jianchuKoujue = JIANCHU_KOUJUE
const jcInfo = computed(() => {
  const d = selectedDate.value
  if (!d) return null
  return jianChuOf(d.year, d.month + 1, d.day)
})

const calCells = computed(() => {
  const year = calYear.value
  const month = calMonth.value + 1
  const monthData = calendar(year, month, 1)
  const firstDay = monthData.firstDay // 0=周日
  const daysInMonth = monthData.monthDays

  const cells = []
  // 填充空白
  for (let i = 0; i < firstDay; i++) {
    cells.push({ day: 0 })
  }
  // 填充日期
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = year === curYear && month === curMonth + 1 && d === day
    const isSelected = year === selectedDate.value.year &&
                       month === selectedDate.value.month + 1 &&
                       d === selectedDate.value.day
    // 2026-12-17 沐燊：吉日标记改用十二建星判定（黄道为吉日）
    const isLucky = luckyDaysOfMonth(year, month).has(d)
    cells.push({ day: d, isToday, isLucky, isSelected })
  }
  return cells
})

const prevMonth = () => {
  if (calMonth.value === 0) {
    calMonth.value = 11
    calYear.value--
  } else {
    calMonth.value--
  }
}
const nextMonth = () => {
  if (calMonth.value === 11) {
    calMonth.value = 0
    calYear.value++
  } else {
    calMonth.value++
  }
}
const selectDate = (cell) => {
  selectedDate.value = { year: calYear.value, month: calMonth.value, day: cell.day }
  // 重新查当天数据（简化：直接复用今日结构，实际应查cell.day对应的数据）
  const d = calendar(calYear.value, calMonth.value + 1, cell.day)
  // 重新渲染当天宜忌
  showToast(`${calYear.value}年${calMonth.value + 1}月${cell.day}日 已选中`)
}

// ─── 吉神弹窗 ────────────────────────────────────────────────
const showDeityPopup = ref(false)
const selectedDeity = ref(null)
const showDeityDetail = (d) => {
  selectedDeity.value = d
  showDeityPopup.value = true
}

onMounted(() => {
  document.title = '择吉日 · 甜蜜联盟'
  fetchLuckyDays()
})
</script>

<style scoped>
.lucky-day {
  background: #faf7f5;
  min-height: 100vh;
  padding-bottom: 5.625rem;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #333;
}

/* ── 英雄 banner ── */
.hero-banner {
  background: linear-gradient(135deg, #e85d75 0%, #c92a42 100%);
  color: #fff;
  padding: 1.75rem 1.25rem 1.5rem;
  position: relative;
  overflow: hidden;
}
.hero-inner { position: relative; z-index: 1; }
.hero-eyebrow {
  font-size: 0.75rem;
  opacity: 0.85;
  margin-bottom: 0.5rem;
  letter-spacing: 0.05em;
}
.hero-quote {
  font-size: 1.1875rem;
  line-height: 1.6;
  margin-bottom: 0.375rem;
  font-weight: 500;
}
.hero-scene {
  font-size: 0.75rem;
  opacity: 0.7;
}
.hero-deco {
  position: absolute;
  right: -0.5rem;
  top: -0.5rem;
  font-size: 7rem;
  opacity: 0.07;
  line-height: 1;
}

/* ── 日期卡片 ── */
.date-card {
  background: #fff;
  margin: -1rem 0.75rem 0.75rem;
  border-radius: 1rem;
  padding: 1.25rem;
  box-shadow: 0 2px 12px rgba(232, 93, 117, 0.12);
  position: relative;
  z-index: 2;
}
.date-main { text-align: center; margin-bottom: 1rem; }
.date-gregorian {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.25rem;
  margin-bottom: 0.25rem;
}
.dg-day {
  font-size: 3rem;
  font-weight: 800;
  color: #e85d75;
  line-height: 1;
}
.dg-monyr {
  font-size: 0.875rem;
  color: #999;
  margin-left: 0.25rem;
}
/* 2026-12-17 沐燊：建除十二神卡片 */
.jianchu-section {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  background: linear-gradient(135deg, #FFF7F0 0%, #FFF1E6 100%);
  border: 1px solid #F3E0CE;
}
.jc-head { display: flex; align-items: center; gap: 10px; }
.jc-badge {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  background: #B03A3A;
}
.jc-badge--good { background: linear-gradient(135deg, #E2708F 0%, #B0446A 100%); }
.jc-badge--black { background: #8C8C8C; }
.jc-title { font-size: 14px; font-weight: 600; color: #7A2A2A; }
.jc-sub { margin-left: 6px; font-size: 11px; font-weight: 400; color: #A08575; }
.jc-line { margin-top: 8px; font-size: 12.5px; line-height: 1.7; color: #555; }
.jc-line--yi { color: #A8442F; }
.jc-line--ji { color: #7A7A7A; }
.jc-note { margin-top: 8px; font-size: 11px; color: #B09A88; line-height: 1.6; }

.date-lunar {
  font-size: 1rem;
  color: #c92a42;
  font-weight: 600;
  margin-bottom: 0.25rem;
}
.date-weekday {
  font-size: 0.8125rem;
  color: #666;
  margin-bottom: 0.25rem;
}
.date-zodiac {
  font-size: 0.75rem;
  color: #bbb;
}

/* ── 吉神标签 ── */
.lucky-tags { margin-bottom: 1rem; }
.tags-label {
  font-size: 0.75rem;
  color: #bbb;
  margin-bottom: 0.5rem;
}
.tags-row { display: flex; flex-wrap: wrap; gap: 0.375rem; }
.tag {
  font-size: 0.75rem;
  padding: 0.25rem 0.625rem;
  border-radius: 999px;
  cursor: pointer;
}
.tag-good {
  background: #fff0f3;
  color: #e85d75;
  border: 1px solid #f8d0d6;
}

/* ── 宜忌 ── */
.yiji-section { display: flex; flex-direction: column; gap: 0.5rem; }
.yiji-row {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
  padding: 0.625rem;
  border-radius: 0.5rem;
}
.yiji-yi { background: #fff7f8; }
.yiji-ji { background: #f8f8f8; }
.yiji-label {
  font-size: 0.75rem;
  font-weight: 700;
  min-width: 1.25rem;
  padding-top: 0.1rem;
}
.yiji-yi .yiji-label { color: #e85d75; }
.yiji-ji .yiji-label { color: #999; }
.yiji-items { display: flex; flex-wrap: wrap; gap: 0.375rem; }
.yi-item, .ji-item {
  font-size: 0.8125rem;
  padding: 0.125rem 0.375rem;
  border-radius: 4px;
}
.yi-item { color: #c92a42; }
.ji-item { color: #999; }

/* ── 月历 ── */
.calendar-section {
  background: #fff;
  margin: 0.5rem 0.75rem;
  border-radius: 1rem;
  padding: 1rem;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}
.cal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}
.cal-nav {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #e85d75;
  cursor: pointer;
}
.cal-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #333;
}
.cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-size: 0.75rem;
  color: #bbb;
  margin-bottom: 0.5rem;
}
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}
.cal-cell {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 0.8125rem;
  color: #333;
  border-radius: 50%;
  cursor: pointer;
  position: relative;
  transition: all 0.15s;
}
.cell-empty { pointer-events: none; }
.cell-today {
  background: #fff0f3;
  color: #e85d75;
  font-weight: 700;
}
.cell-selected {
  background: #e85d75 !important;
  color: #fff !important;
  font-weight: 700;
}
.cell-lucky .lucky-dot {
  position: absolute;
  bottom: 2px;
  font-size: 0.5rem;
  color: #e85d75;
}

/* ── 底部导航 ── */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 5.625rem;
  background: #fff;
  border-top: 1px solid #f0e8e5;
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  padding-bottom: env(safe-area-inset-bottom, 0.5rem);
  z-index: 100;
}
.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 0.5rem;
  cursor: pointer;
  color: #999;
}
.nav-item span.nav-label { font-size: 0.6875rem; }
.nav-item-center {
  flex: 1;
  display: flex;
  justify-content: center;
  cursor: pointer;
}
.center-hex {
  width: 3rem;
  height: 3rem;
  background: linear-gradient(135deg, #e85d75, #c92a42);
  color: #fff;
  font-size: 1.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: -1.25rem;
  box-shadow: 0 4px 12px rgba(232, 93, 117, 0.4);
  font-weight: 800;
}


/* ── 吉神弹窗 ── */
.deity-popup { padding: 1.5rem; }
.deity-header {
  font-size: 1.25rem;
  font-weight: 700;
  color: #c92a42;
  text-align: center;
  margin-bottom: 0.75rem;
}
.deity-desc {
  font-size: 0.9375rem;
  color: #555;
  line-height: 1.7;
  margin-bottom: 1.25rem;
}
.deity-close-btn {
  background: linear-gradient(135deg, #e85d75, #c92a42) !important;
  border: none !important;
}

/* 近期宜嫁娶吉日 - 未央 2026-07-06 加 */
.lucky-days {
  margin: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 0.0625rem 0.1875rem rgba(0,0,0,0.04);
}
.lucky-days-title {
  font-size: 1rem;
  font-weight: 600;
  color: #c92a42;
  margin-bottom: 0.75rem;
}
.lucky-day-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.625rem 0;
  border-bottom: 1px dashed #f0f0f0;
  font-size: 0.8125rem;
  line-height: 1.6;
  color: #555;
}
.lucky-day-item:last-child { border-bottom: none; }
.lucky-day-tag {
  background: #fce4ec;
  color: #c2185b;
  padding: 0.0625rem 0.375rem;
  border-radius: 0.1875rem;
  font-size: 0.6875rem;
  flex-shrink: 0;
}
.lucky-day-text { flex: 1; }
</style>