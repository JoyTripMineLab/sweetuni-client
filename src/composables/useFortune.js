/**
 * 喜签抽签 composable
 * 未央主理 · 2026-07-07
 *
 * 抽签逻辑复用：
 *   - views/Fortune.vue 独立路由页（保留）
 *   - components/FortuneDialog.vue 弹窗（中央 TabBar 点击用）
 *
 * 签文库：36 签（上上 9 + 上 9 + 中 9 + 下 9）
 * 抽签算法：日期 seed LCG，每日稳定，权重分布 15/35/35/15
 */

import { ref, computed } from 'vue'

// ─── 签文库 ───
export const QIANWEN = [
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

// ─── 日期 seed LCG ───
function dateSeed() {
  const d = new Date()
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

// ─── 今日运势（基于日期 seed，每日稳定） ───
function calcDailyFortune() {
  const seed = dateSeed()
  const rng = seededRandom(seed)
  const weights = [0.15, 0.35, 0.35, 0.15]
  let r = rng()
  let idx = 0
  for (let i = 0; i < weights.length; i++) {
    if (r < weights[i]) { idx = i; break }
    r -= weights[i]
  }
  const startIdx = idx * 9
  const qianIdx = Math.floor(rng() * 9)
  return QIANWEN[startIdx + qianIdx]
}

// ─── 抽签 composable ───
// 用法:
//   const { current, drawing, drawFortune, todayFortune } = useFortune()
export function useFortune() {
  const current = ref(null)
  const drawing = ref(false)
  const todayFortune = ref(calcDailyFortune())

  function drawFortune() {
    if (drawing.value) return
    drawing.value = true
    setTimeout(() => {
      const seed = dateSeed()
      const rng = seededRandom(seed)
      const weights = [0.15, 0.35, 0.35, 0.15]
      let r = rng()
      let idx = 0
      for (let i = 0; i < weights.length; i++) {
        if (r < weights[i]) { idx = i; break }
        r -= weights[i]
      }
      const startIdx = idx * 9
      const qianIdx = Math.floor(rng() * 9)
      const q = QIANWEN[startIdx + qianIdx]
      current.value = q
      drawing.value = false
    }, 1500)
  }

  return {
    current,
    drawing,
    drawFortune,
    todayFortune,
    QIANWEN
  }
}