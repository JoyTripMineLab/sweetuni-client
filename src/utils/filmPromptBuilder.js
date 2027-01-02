// 喜事片场 · 提示词组装（纯函数，无副作用）· 2027-01-02 未央
// 对齐参考站「底层组装逻辑」：段×镜分配 → 秒数切分 → 逐镜取节拍/运镜/转场 → 五段式提示词
// 所有随机来自 seed，同 seed 同结果（重掷 = 换 seed）

import { FILM_PACES, FILM_TRANSITIONS, FILM_TRANSITIONS_NEWYEAR, FILM_CAMERA_MOVES } from '../data/film-libraries'

// 极简确定性 hash（32 位）
export function hashSeed(str) {
  let h = 2166136261
  const s = String(str)
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function pick(list, seed, salt) {
  if (!list || !list.length) return ''
  return list[hashSeed(seed + ':' + salt) % list.length]
}

export function paceOf(chapters, shots) {
  const hit = FILM_PACES.find((p) => p.chapters === chapters && p.shots === shots)
  return hit ? hit.label : '自定义'
}

// 段 × 镜：把 shots 均匀分到 chapters，余数从前面的段开始 +1
export function allocateShots(chapters, shots) {
  const c = Math.max(1, chapters)
  const s = Math.max(c, shots)
  const base = Math.floor(s / c)
  const rest = s % c
  return Array.from({ length: c }, (_, i) => base + (i < rest ? 1 : 0))
}

// 秒数切分：整数秒，均分，末镜收在 duration
export function shotTimes(duration, shots) {
  const d = Math.max(15, Math.round(duration))
  const n = Math.max(1, shots)
  const out = []
  for (let i = 0; i < n; i++) {
    const from = Math.floor((i * d) / n)
    const to = i === n - 1 ? d : Math.floor(((i + 1) * d) / n)
    out.push({ from, to: Math.max(to, from + 1) })
  }
  return out
}

// 从模板段里取节拍（超出则循环，循环时换运镜/转场避免重复）
function beatOf(seg, i) {
  const beats = seg && seg.beats && seg.beats.length ? seg.beats : ['']
  return beats[i % beats.length]
}

// 生成全部镜头
export function buildShots({ template, duration = 30, chapters = 8, shots = 16, seed = 1, locked = {}, manual = {}, salt = {} }) {
  const segs = template && template.segs ? template.segs : []
  const banks = template && template.cat === 'newyear' ? FILM_TRANSITIONS_NEWYEAR : FILM_TRANSITIONS
  const counts = allocateShots(chapters, shots)
  const times = shotTimes(duration, shots)
  const out = []
  let idx = 0
  for (let c = 0; c < counts.length; c++) {
    const seg = segs[c % Math.max(1, segs.length)] || { label: '第' + (c + 1) + '段', beats: [] }
    for (let k = 0; k < counts[c]; k++) {
      const t = times[idx] || { from: 0, to: 0 }
      const key = idx + 1
      const beat = beatOf(seg, k)
      const s = seed + ':' + (salt[key] || 0)
      const camera = pick(FILM_CAMERA_MOVES, s, 'cam' + key)
      const bank = banks[hashSeed(s + ':bank' + (c + 1)) % banks.length]
      const trans = pick(bank.items, s, 'tr' + key)
      const auto = [beat, camera, trans ? trans.v : ''].filter(Boolean).join('。') + '。'
      const isLocked = !!locked[key]
      const body = manual[key] && manual[key].trim() ? manual[key] : isLocked && locked[key].body ? locked[key].body : auto
      out.push({
        idx: key,
        chapter: c + 1,
        chapterLabel: seg.label || '第' + (c + 1) + '段',
        from: t.from,
        to: t.to,
        body,
        auto,
        locked: isLocked,
        custom: !!(manual[key] && manual[key].trim()),
      })
      idx++
    }
  }
  return out
}

// 每段镜头数 → 每段文案：第 X 段 · label  from–to秒 镜N body
export function shotsToText(shots) {
  return shots
    .map((s, i) => {
      const head = i === 0 || shots[i - 1].chapter !== s.chapter ? '第' + s.chapter + '段 · ' + s.chapterLabel + ' ' : ''
      return head + s.from + '–' + s.to + '秒 镜' + s.idx + ' ' + s.body
    })
    .join('\n')
}

// 地域素材：六类设定拼成一句
export function regionLine(region) {
  if (!region) return ''
  const dims = ['culture', 'costume', 'route', 'flavor', 'custom', 'camera']
  const names = ['地域文化', '服饰造型', '场景路线', '地方风味', '民俗现场', '标志运镜']
  return dims.map((d, i) => names[i] + '：' + (region[d] || '')).filter((x) => !x.endsWith('：')).join('。')
}

// 主组装：输出完整提示词（复制用）
export function composePrompt(state) {
  const {
    title = '',
    duration = 30,
    ratio = '9:16',
    pace = '',
    heroName = '',
    heroDesc = '',
    role = '',
    look = '',
    region = null,
    mustShots = [],
    note = '',
    shots = [],
    shotsText = '',
  } = state

  const lines = []
  lines.push('《' + (title || '喜事片场作品') + '》')
  lines.push('一次生成' + duration + '秒，' + ratio + '，' + (pace || '自定义') + '。')

  const who = heroName && heroName.trim() ? heroName.trim() : ''
  const roleText = heroDesc && heroDesc.trim()
    ? heroDesc.trim()
    : (heroName && heroName.trim() ? '主角始终为' + heroName.trim() + '，保持外貌、体型、服装与动作方式一致。' : role || '')
  lines.push('')
  lines.push('【固定角色】' + (who ? '主角为' + who + '。' : '') + roleText)
  lines.push('【视听风格】' + (look || ''))
  if (region) lines.push('【地域素材】' + regionLine(region) + '。依照分镜取舍，按场景换装，标志运镜融入对应场景，不额外增加时长。')
  if (mustShots.length) lines.push('【必拍内容】' + mustShots.join('；') + '。')
  if (note && note.trim()) lines.push('【导演要求】' + note.trim())
  lines.push('')
  lines.push('【连续分镜】以动作、声源和光线为转场依据，在每镜末完成衔接。')
  lines.push(shotsText && shotsText.trim() ? shotsText.trim() : shotsToText(shots))
  return lines.join('\n')
}

// 参数校验（对齐参考站的约束）
export function validateParams(state) {
  const d = Number(state.duration)
  if (!Number.isInteger(d) || d < 15 || d > 600) return '时长为 15 至 600 的整数秒'
  if (!state.title || !state.title.trim()) return '请填写版本名称'
  if (!state.region) return '请选择地域元素'
  const dims = ['culture', 'costume', 'route', 'flavor', 'custom', 'camera']
  if (!dims.every((k) => state.region[k] && String(state.region[k]).trim())) return '六类地域设定需填写完整'
  return ''
}
