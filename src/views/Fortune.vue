<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import api, { unwrapData } from '../api'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
// 2026-07-06 未央 · “喜事贴士”接 /api/knowledge?category=tradition (phase 5 婚事禁忌)
const tips = ref([])
async function fetchTips() {
  try {
    const data = await unwrapData(api.get('/knowledge', { params: { category: 'tradition' } }))
    const all = data?.items || []
    tips.value = all.filter(it => it.item_type === 'tip' || it.item_type === 'note').slice(0, 3)
  } catch (e) {
    console.log('fortune tips fetch failed:', e.message)
  }
}

// 签文库（36 签 · 上上/上/中/下 各 9）
const qianwen = [
  // 上上签
  { level: '上上', poem: '天作之合喜相连，百年佳偶共婵娟', meaning: '大吉。婚嫁、成家、合作均佳。', color: '#c2185b' },
  { level: '上上', poem: '执子之手与偕老，两情相悦到白头', meaning: '婚事可成。家庭和睦，事业有成。', color: '#c2185b' },
  { level: '上上', poem: '凤翥龙翔庆良缘，鸾凤和鸣共此时', meaning: '良缘天定，把握良机。', color: '#c2185b' },
  { level: '上上', poem: '桃花朵朵迎春开，好事成双今归来', meaning: '姻缘将至，单身者宜把握机会。', color: '#c2185b' },
  { level: '上上', poem: '金玉良缘天配就，喜结连理共春秋', meaning: '大吉。适宜一切喜事。', color: '#c2185b' },
  { level: '上上', poem: '红鸾星动照良宵，佳偶天成喜气饶', meaning: '姻缘主动上门，宜主动出击。', color: '#c2185b' },
  { level: '上上', poem: '良辰吉日百事宜，百年好合今可期', meaning: '诸事顺遂，尤其适合婚嫁。', color: '#c2185b' },
  { level: '上上', poem: '喜鹊登枝报佳音，良缘夙定合家欣', meaning: '喜事临门，全家同庆。', color: '#c2185b' },
  { level: '上上', poem: '琴瑟和鸣百年春，瓜瓞绵绵福满门', meaning: '家业兴旺，宜求子嗣。', color: '#c2185b' },

  // 上签
  { level: '上', poem: '春风化雨润心田，好事多磨终有成', meaning: '吉。虽有波折，终成正果。', color: '#e91e63' },
  { level: '上', poem: '有缘千里来相会，无缘对面不相逢', meaning: '姻缘看缘分，强求无益。', color: '#e91e63' },
  { level: '上', poem: '心诚则灵福自来，静待花开自有时', meaning: '宜守不宜攻，等待为佳。', color: '#e91e63' },
  { level: '上', poem: '小别重逢情更浓，苦尽甘来喜气盈', meaning: '吉。先苦后甜。', color: '#e91e63' },
  { level: '上', poem: '千里姻缘一线牵，命中注定是良缘', meaning: '命中有缘，珍惜当下。', color: '#e91e63' },
  { level: '上', poem: '贵人相助事业兴，姻缘水到渠自成', meaning: '有贵人，宜主动求助。', color: '#e91e63' },
  { level: '上', poem: '柳暗花明又一村，绝处逢生喜事临', meaning: '转机出现，要坚持。', color: '#e91e63' },
  { level: '上', poem: '鱼水和谐情意长，相敬如宾共一房', meaning: '婚后生活和睦温馨。', color: '#e91e63' },
  { level: '上', poem: '举案齐眉敬如宾，互敬互爱家道兴', meaning: '家庭经营有道，长久。', color: '#e91e63' },

  // 中签
  { level: '中', poem: '月有阴晴圆缺时，人有悲欢离合事', meaning: '平常。顺其自然即可。', color: '#ff9800' },
  { level: '中', poem: '守得云开见月明，耐心等待好运来', meaning: '中等，宜守不宜攻。', color: '#ff9800' },
  { level: '中', poem: '谋事在人成在天，尽力而为听天命', meaning: '结果未定，尽力就好。', color: '#ff9800' },
  { level: '中', poem: '好事多磨终有成，疾风骤雨见彩虹', meaning: '需经磨炼，方见成果。', color: '#ff9800' },
  { level: '中', poem: '前路漫漫云遮月，待得云散月更明', meaning: '眼前有阻，未来可期。', color: '#ff9800' },
  { level: '中', poem: '事缓则圆莫强求，水到渠成自然成', meaning: '不宜急躁，徐徐图之。', color: '#ff9800' },
  { level: '中', poem: '人心不足蛇吞象，知足常乐福满堂', meaning: '少欲则安，知足常乐。', color: '#ff9800' },
  { level: '中', poem: '退一步海阔天空，让三分心平气和', meaning: '宜退让，不宜争执。', color: '#ff9800' },
  { level: '中', poem: '花开两朵各表一枝，人生何处不相逢', meaning: '各有各的缘，不必强求。', color: '#ff9800' },

  // 下签
  { level: '下', poem: '强扭的瓜不甜，强求的缘不圆', meaning: '不可强求，顺其自然。', color: '#757575' },
  { level: '下', poem: '屋漏偏逢连夜雨，行船又遇打头风', meaning: '暂时不顺，需谨慎。', color: '#757575' },
  { level: '下', poem: '路遥知马力不足，日久见人心叵测', meaning: '识人需慎，防小人。', color: '#757575' },
  { level: '下', poem: '姻缘未到莫强求，缘分天定自有由', meaning: '缘分未到，等待为佳。', color: '#757575' },
  { level: '下', poem: '画虎不成反类犬，谋事不周难成全', meaning: '准备不足，宜缓行。', color: '#757575' },
  { level: '下', poem: '欲速则不达，操之过急反生乱', meaning: '放慢节奏，从长计议。', color: '#757575' },
  { level: '下', poem: '破镜难圆覆水难收，覆水难收复难求', meaning: '过去的事难以挽回。', color: '#757575' },
  { level: '下', poem: '山重水复疑无路，柳暗花明未可知', meaning: '前路未明，需再观察。', color: '#757575' },
  { level: '下', poem: '孤枕难眠夜漫长，独上高楼望故乡', meaning: '思乡思人，宜归家团聚。', color: '#757575' }
]

// 用日期 seed 选今日运势（同一日期稳定，不真随机）
function dateSeed() {
  const d = new Date()
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

function seededRandom(seed) {
  // 简单 LCG
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

const todayFortune = ref(null)
const current = ref(null)
const drawing = ref(false)
// 2026-07-12 沐燊 · 抽→解连续流程:抽签后默认只显示签诗,revealed=true 时才展开解签
const revealed = ref(false)

function drawFortune() {
  if (drawing.value) return
  drawing.value = true
  revealed.value = false // 重抽时收起解签
  // 摇签动画 1.5s
  setTimeout(() => {
    const seed = dateSeed()
    const rng = seededRandom(seed)
    // 给上上签 + 上签更高权重（80% 吉）
    const weights = [0.15, 0.35, 0.35, 0.15] // 上上/上/中/下
    let r = rng()
    let idx = 0
    for (let i = 0; i < weights.length; i++) {
      if (r < weights[i]) { idx = i; break }
      r -= weights[i]
    }
    const startIdx = idx * 9
    const qianIdx = Math.floor(rng() * 9)
    const q = qianwen[startIdx + qianIdx]
    current.value = q
    todayFortune.value = q
    drawing.value = false
  }, 1500)
}

function revealFortune() {
  revealed.value = true
}

// 今日运势计算（基于日期）
function calcDailyFortune() {
  const seed = dateSeed()
  const rng = seededRandom(seed)
  const scores = {
    整体: Math.floor(rng() * 30 + 70),
    爱情: Math.floor(rng() * 40 + 60),
    事业: Math.floor(rng() * 30 + 60),
    财运: Math.floor(rng() * 40 + 50),
    健康: Math.floor(rng() * 30 + 70)
  }
  return scores
}

const daily = ref(calcDailyFortune())

// 今日五行 + 喜用神
function getDayMeta() {
  const d = new Date()
  const dayGanZhi = ['甲子', '乙丑', '丙寅', '丁卯', '戊辰', '己巳', '庚午', '辛未', '壬申', '癸酉',
                     '甲戌', '乙亥', '丙子', '丁丑', '戊寅', '己卯', '庚辰', '辛巳', '壬午', '癸未']
  const wuxing = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水']
  const idx = (dateSeed() * 7) % 20
  return {
    ganzhi: dayGanZhi[idx],
    wuxing: wuxing[idx],
    lucky: ['粉色', '玫瑰金', '香槟色'][idx % 3],
    number: ((dateSeed() % 9) + 1)
  }
}

const dayMeta = ref(getDayMeta())

onMounted(() => {
  document.title = '喜签 · 甜蜜联盟'
  fetchTips()
})
</script>

<template>
  <div class="fortune-page">
    <van-nav-bar title="喜签 · 每日一签" left-arrow @click-left="safeBack(router)" />

    <!-- 今日运势 -->
    <div class="daily-card">
      <div class="daily-date">
        {{ new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }) }}
      </div>
      <div class="daily-title">今日运势</div>
      <div class="daily-scores">
        <div v-for="(v, k) in daily" :key="k" class="score-item">
          <div class="score-label">{{ k }}</div>
          <div class="score-bar">
            <div class="score-fill" :style="{ width: v + '%' }"></div>
          </div>
          <div class="score-num">{{ v }}</div>
        </div>
      </div>
      <div class="daily-meta">
        <span>🌟 {{ dayMeta.ganzhi }}日</span>
        <span>五行属{{ dayMeta.wuxing }}</span>
        <span>幸运色：{{ dayMeta.lucky }}</span>
        <span>幸运数：{{ dayMeta.number }}</span>
      </div>
    </div>

    <!-- 抽签区 -->
    <div class="qian-container">
      <div class="qian-bowl" :class="{ shaking: drawing }">
        <div class="qian-sticks">🎋</div>
        <div class="qian-bowl-body">签筒</div>
      </div>
      <button class="draw-btn" :disabled="drawing" @click="drawFortune">
        {{ drawing ? '签筒摇晃中...' : '🎋 求签' }}
      </button>
      <div class="draw-hint">每日一签，仅限一次</div>
    </div>

    <!-- 签文结果 · 沐燊 7/12 · 抽→解连续流程(同卡片内,先签诗后解签) -->
    <div v-if="current" class="result-card" :class="{ 'result-card--revealed': revealed }">
      <div class="result-level" :style="{ background: current.color }">{{ current.level }}签</div>
      <div class="result-poem">{{ current.poem }}</div>

      <!-- 阶段 1:未解签 · 显示"解签"按钮 -->
      <button v-if="!revealed" class="reveal-btn" @click="revealFortune">
        <span class="reveal-btn__icon">📜</span>
        <span>解签</span>
      </button>

      <!-- 阶段 2:已解签 · 同卡片内展开解签内容 -->
      <div v-else class="result-meaning-block">
        <div class="result-divider"></div>
        <div class="result-meaning-title">解签</div>
        <div class="result-meaning">{{ current.meaning }}</div>
      </div>
    </div>

    <!-- 当日记录 -->
    <div v-if="todayFortune" class="today-record">
      ✓ 你今天的签已记录在喜事钱包
    </div>

    <!-- 喜事贴士 - 未央 2026-07-06 加 -->
    <div v-if="tips.length" class="fortune-tips">
      <div class="fortune-tips-title">📜 喜事贴士</div>
      <div v-for="t in tips" :key="t.id" class="fortune-tip-item">
        <span class="fortune-tip-tag">{{ t.item_type === 'tip' ? '贴士' : '须知' }}</span>
        <span class="fortune-tip-text">{{ t.content }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fortune-page { background: #fff8e7; min-height: 100vh; padding-bottom: 20px; }

.daily-card {
  background: white;
  margin: 16px;
  padding: 20px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(212,161,74,0.1);
}
.daily-date { font-size: 13px; color: #888; text-align: center; margin-bottom: 8px; }
.daily-title {
  font-size: 22px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 16px;
  color: #c2185b;
}
.daily-scores { padding: 0 8px; }
.score-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  font-size: 13px;
}
.score-label { width: 50px; color: #555; }
.score-bar {
  flex: 1;
  height: 8px;
  background: #f0e8d8;
  border-radius: 4px;
  overflow: hidden;
  margin: 0 8px;
}
.score-fill {
  height: 100%;
  background: linear-gradient(90deg, #ffd1dc, #c2185b);
  border-radius: 4px;
  transition: width 1s ease;
}
.score-num { width: 30px; text-align: right; font-weight: 600; color: #c2185b; }

.daily-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: #888;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #f0e8d8;
}

.qian-container {
  text-align: center;
  padding: 20px;
}
.qian-bowl {
  display: inline-block;
  width: 120px;
  height: 140px;
  background: linear-gradient(180deg, #d4a14a, #a87d2c);
  border-radius: 12px 12px 50% 50%;
  position: relative;
  margin-bottom: 20px;
  box-shadow: inset 0 -8px 16px rgba(0,0,0,0.2);
}
.qian-bowl.shaking { animation: shake 0.1s linear infinite alternate; }
@keyframes shake {
  from { transform: rotate(-2deg); }
  to { transform: rotate(2deg); }
}
.qian-sticks {
  font-size: 60px;
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
}
.qian-bowl-body {
  position: absolute;
  bottom: 8px;
  width: 100%;
  color: #fff;
  text-align: center;
  font-size: 16px;
  font-weight: 700;
}
.draw-btn {
  background: #c2185b;
  color: white;
  border: none;
  padding: 12px 40px;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(194,24,91,0.3);
}
.draw-btn:disabled { background: #ccc; box-shadow: none; }
.draw-hint { font-size: 12px; color: #999; margin-top: 12px; }

.result-card {
  background: white;
  margin: 16px;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(212,161,74,0.15);
  position: relative;
  border: 2px solid #d4a14a;
}
.result-level {
  position: absolute;
  top: -16px;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  font-size: 18px;
  font-weight: 700;
  padding: 6px 20px;
  border-radius: 20px;
}
.result-poem {
  font-size: 22px;
  line-height: 1.8;
  text-align: center;
  color: #2a2a2a;
  font-family: "STKaiti", "KaiTi", serif;
  margin: 16px 0;
  letter-spacing: 2px;
}
.result-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, #d4a14a, transparent);
  margin: 20px 0;
}
.result-meaning-title {
  font-size: 14px;
  color: #888;
  margin-bottom: 8px;
}
.result-meaning {
  font-size: 14px;
  color: #444;
  line-height: 1.8;
}

/* 2026-07-12 沐燊 · 抽→解连续流程 · 同卡片内展开动画 */
.reveal-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  margin-top: 8px;
  padding: 12px 20px;
  background: linear-gradient(135deg, #E8567F 0%, #C2185B 100%);
  color: white;
  border: none;
  border-radius: 24px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(194,24,91,0.25);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  animation: fadeUp 0.5s ease-out;
}
.reveal-btn:active {
  transform: scale(0.97);
  box-shadow: 0 2px 6px rgba(194,24,91,0.3);
}
.reveal-btn__icon {
  font-size: 18px;
}

.result-meaning-block {
  animation: fadeUp 0.6s ease-out;
  overflow: hidden;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.today-record {
  text-align: center;
  font-size: 12px;
  color: #4caf50;
  padding: 12px;
}

/* 喜事贴士 - 未央 2026-07-06 加 */
.fortune-tips {
  margin: 16px;
  padding: 16px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.fortune-tips-title {
  font-size: 16px;
  font-weight: 600;
  color: #c92a42;
  margin-bottom: 12px;
}
.fortune-tip-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 1px dashed #f0f0f0;
  font-size: 13px;
  line-height: 1.6;
  color: #555;
}
.fortune-tip-item:last-child { border-bottom: none; }
.fortune-tip-tag {
  background: #fce4ec;
  color: #c2185b;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 11px;
  flex-shrink: 0;
}
.fortune-tip-text { flex: 1; }
</style>