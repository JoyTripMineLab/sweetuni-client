// 喜事片场 · 提示词组装（纯函数，无副作用）· 2027-01-02 未央
// 对齐参考站「底层组装逻辑」：段×镜夹取 → 秒数切分 → 逐镜取节拍/运镜/转场 → 五段式提示词
// 所有随机来自 seed，同 seed 同结果（重掷 = 换 seed）

import { FILM_PACES } from '../data/film-libraries'
import { FILM_LENS_GROUPS, FILM_CUTS, FILM_QUICK_CUTS, FILM_ENDINGS, FILM_CUTS_WEDDING, FILM_QUICK_CUTS_WEDDING, FILM_ENDINGS_WEDDING } from '../data/film-lens'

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

// 确定性洗牌（对齐参考站 Jt：同 seed 同顺序，穷尽前不重复）
export function shuffle(list, seedNum) {
  const out = (list || []).slice()
  let l = 1 + Math.abs((seedNum | 0) * 3373) % 2147483646
  for (let u = out.length - 1; u > 0; u--) {
    l = (l * 48271) % 2147483647
    const f = l % (u + 1)
    const t = out[u]
    out[u] = out[f]
    out[f] = t
  }
  return out
}

export function paceOf(chapters, shots) {
  const hit = FILM_PACES.find((p) => p.chapters === chapters && p.shots === shots)
  return hit ? hit.label : '自定义'
}

// 参考站 wi：按片长定镜数上限（15s→8 镜，72s 起封顶 40 镜）
export function maxShotsOf(duration) {
  const d = Number(duration) || 0
  return Math.min(40, Math.max(8, Math.floor(d / 1.8)))
}

// 参考站 Rd：段 8–16、镜不得少于段也不得多于片长上限
export function clampPace(duration, chapters, shots) {
  const t = maxShotsOf(duration)
  const ch = Math.min(16, Math.max(8, chapters || 8), t)
  return { chapters: ch, shots: Math.min(t, Math.max(ch, shots || ch)) }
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

// 主角替换：对齐参考站 DL（顺序也照它：先小羊，再蹄四个，再蹄，再毛/角/布料，最后两只羊）
// 严格对齐参考站：主角名为空时不替换；小羊主角（新春模板）原样保留
export function swapHero(text, heroName, isLamb) {
  if (!text) return ''
  const who = String(heroName == null ? '' : heroName).trim()
  if (isLamb || !who) return String(text)
  return String(text)
    .replaceAll('小羊', () => who)
    .replace(/蹄尖/g, '指尖').replace(/两蹄/g, '双手').replace(/前蹄/g, '手')
    .replace(/蹄印/g, '印记').replace(/蹄/g, '手')
    .replace(/卷毛|绒毛|毛尖/g, '衣角').replace(/羊角/g, '弧线').replace(/羊毛/g, '布料')
    .replace(/一只实体羊/g, '一个实体角色').replace(/只羊/g, '个角色')
}

// 参考站「电影混合」的景别自动判定（仅 lens=0 且未手改时生效）
export function lensByBeat(beat, fallback) {
  const b = String(beat || '')
  if (/远山|拉到极远|完整展开|飞上天空|草原|越过小羊|灯海|地平线|屋顶/.test(b)) return '广角远景'
  if (/指尖|耳尖|纹理|鼻尖|嘴角|水滴|油花|瞳孔/.test(b)) return '微距特写'
  if (/跑|冲上来|飞出|掠过|穿过去|滑行|纵身|跃起/.test(b)) return '侧向跟拍'
  if (/得意|眨眼|微笑|惊讶|屏住呼吸/.test(b)) return '表情特写'
  return fallback
}

const ENDING_RE = /[。；，、\s]+$/
// 参考站 Ff：段内标点规范化（去尾部句读，避免出现「。。」）
export function normalizePunct(s) {
  return String(s || '').trim().replace(ENDING_RE, '')
}

function bankOf(fxIdx, isLamb) {
  const cuts = isLamb ? FILM_CUTS : FILM_CUTS_WEDDING
  if (fxIdx < 0) return { name: '剧情衔接', items: isLamb ? FILM_QUICK_CUTS : FILM_QUICK_CUTS_WEDDING }
  return cuts[fxIdx] || null
}

// 生成全部镜头
export function buildShots({ template, duration = 30, chapters = 8, shots = 16, seed = 1, locked = {}, manual = {}, salt = {}, lens = 0, fx = [-1], end = 0, heroName = '', region = null }) {
  const segs = template && template.segs ? template.segs : []
  const isLamb = !template || template.cat === 'newyear'
  const pace = clampPace(duration, chapters, shots)
  const counts = allocateShots(pace.chapters, pace.shots)
  const times = shotTimes(duration, pace.shots)
  const group = FILM_LENS_GROUPS[Math.max(0, Math.min(FILM_LENS_GROUPS.length - 1, lens || 0))]
  const moveOrder = shuffle(group ? group.moves : [], hashSeed(String(seed) + ':lens'))
  const fxList = (fx && fx.length ? fx : [-1]).slice()
  const quickCuts = isLamb ? FILM_QUICK_CUTS : FILM_QUICK_CUTS_WEDDING
  const endings = isLamb ? FILM_ENDINGS : FILM_ENDINGS_WEDDING
  const bankOrder = shuffle(fxList.map((v) => bankOf(v, isLamb)).filter(Boolean), hashSeed(String(seed) + ':fx'))
  const endText = end > 0 ? (endings[end] && endings[end].text) || '' : ''
  const endBody = endText === '__REGION_ENDING__' ? ((region && region.ending) || '') : endText

  const raw = []
  let idx = 0
  const total = counts.reduce((a, b) => a + b, 0)
  for (let c = 0; c < counts.length; c++) {
    const seg = segs[c % Math.max(1, segs.length)] || { label: '未命名段落', beats: [] }
    for (let k = 0; k < counts[c]; k++) {
      const t = times[idx] || { from: 0, to: 0 }
      const key = idx + 1
      const s = seed + ':' + (salt[key] || 0)
      let beat = beatOf(seg, k)
      let move = moveOrder.length ? moveOrder[idx % moveOrder.length] : '中景'
      let trans = ''
      if (idx === total - 1) {
        if (endBody) beat = endBody
      } else if (bankOrder.length) {
        const bank = bankOrder[idx % bankOrder.length]
        const items = bank.items && bank.items.length ? bank.items : quickCuts
        trans = items[Math.floor(idx / bankOrder.length) % items.length] || ''
      } else {
        trans = quickCuts[idx % quickCuts.length] || ''
      }
      raw.push({
        idx: key, chapter: c + 1, chapterLabel: seg.label || '未命名段落',
        from: t.from, to: t.to, move, beat, trans, locked: !!locked[key],
        manual: manual[key] && manual[key].trim() ? manual[key] : '',
        lockedBody: locked[key] && locked[key].body ? locked[key].body : '',
      })
      idx++
    }
  }

  // 参考站：选了结尾 → 末段改「收束」，倒数第二镜的转场也清掉
  if (end > 0 && raw.length) {
    const lastChapter = raw[raw.length - 1].chapter
    raw.forEach((r) => { if (r.chapter === lastChapter) r.chapterLabel = '收束' })
    raw[raw.length - 1].trans = ''
    if (raw.length > 1) raw[raw.length - 2].trans = ''
  }

  return raw.map((r) => {
    const move = (!lens && !r.manual ? lensByBeat(r.beat, r.move) : r.move)
    const b = normalizePunct(swapHero(r.beat, heroName, isLamb))
    const tr = normalizePunct(swapHero(r.trans, heroName, isLamb))
    const auto = move + '。' + b + '。' + (tr ? '  转场：' + tr + '。' : '')
    const body = r.manual || r.lockedBody || auto
    return {
      idx: r.idx, chapter: r.chapter, chapterLabel: r.chapterLabel,
      from: r.from, to: r.to, body, auto, move,
      locked: r.locked, custom: !!r.manual,
    }
  })
}

// 每段镜头数 → 每段文案（对齐参考站两行式）
// 第1段 · 序 · 灯火
// 0–2秒  镜1  景别。动作。  转场：xxx。
export function shotsToText(shots) {
  return shots
    .map((s, i) => {
      const head = i === 0 || shots[i - 1].chapter !== s.chapter ? '第' + s.chapter + '段 · ' + s.chapterLabel + '\n' : ''
      return head + s.from + '–' + s.to + '秒  镜' + s.idx + '  ' + s.body
    })
    .join('\n')
}

// 地域素材：参考站固定 6 项（文化／服饰／路线／风味／民俗／标志运镜）
// 结尾设定不进这一段，只在结尾方式=地区原设 时作末镜文案
export function regionLine(region, heroName, isLamb) {
  if (!region) return ''
  const dims = ['culture', 'costume', 'route', 'flavor', 'custom', 'camera']
  const names = ['地域文化', '地域服饰', '场景路线', '地方风味', '民俗现场', '标志运镜']
  const body = dims.map((d, i) => names[i] + '：' + (region[d] || '')).filter((x) => !x.endsWith('：')).join('。')
  return swapHero(body, heroName, isLamb)
}

// 必拍内容：模板自带 + 自由输入（参考站 Xf：按 换行 / 分号 / 顿号 拆分）
export function mustList(mustShots, mustExtra) {
  const extra = String(mustExtra || '').split(/[\n；;、]/).map((x) => x.trim()).filter(Boolean)
  return [...(mustShots || []).filter((x) => x && String(x).trim()), ...extra]
}

// 主组装：输出完整提示词（复制用）
export function composePrompt(state) {
  const {
    title = '',
    duration = 30,
    ratio = '9:16',
    lensName = '',
    path = '',
    desc = '',
    chapters = 8,
    shotsCount = 0,
    heroName = '',
    heroDesc = '',
    role = '',
    look = '',
    region = null,
    isLamb = false,
    mustShots = [],
    mustExtra = '',
    note = '',
    shots = [],
    shotsText = '',
    end = 0,
  } = state

  const who = String(heroName || '').trim()
  // 词表隔离：婚礼（非小羊）一律用真实材质细节，不出现毛绒
  const lookText = isLamb ? String(look || '') : String(look || '').replace('细腻毛绒质感', '真实材质细节')
  const roleText = heroDesc && heroDesc.trim()
    ? heroDesc.trim()
    : (who ? '主角始终为' + who + '，保持外貌、体型、服装与运动方式一致。' : role || '')
  const head2 = path || lensName
  const pace = clampPace(duration, chapters, shotsCount || shots.length)
  const realShots = shots && shots.length ? shots.length : pace.shots
  // 参考站：结尾方式非 0 时，第二行的模板描述只留前两段
  const descText = desc ? (end > 0 ? String(desc).split(' · ').slice(0, 2).join('，') : String(desc).replaceAll(' · ', '，')) : ''
  const must = mustList(mustShots, mustExtra)

  const blocks = []
  const tt = String(title || '喜事片场作品').trim()
  blocks.push(/^《.*》$/.test(tt) ? tt : '《' + tt + '》')
  blocks.push('一次生成' + duration + '秒，' + ratio + '，' + (head2 || '电影混合') + '。' + pace.chapters + '段，' + realShots + '镜。' + (descText ? descText.replace(/[。.]+$/, '') + '。' : ''))
  blocks.push('【固定角色】' + roleText + '\n【视听风格】' + lookText)
  if (region) blocks.push('【地域素材】' + regionLine(region, who, isLamb) + '。依照分镜取舍，按地点换装，标志运镜融入对应场景，不额外增加时长。')
  if (must.length) blocks.push('【必拍内容】' + must.join('；'))
  if (note && note.trim()) blocks.push('【导演要求】' + note.trim())
  blocks.push('【连续分镜】以动作、声源和光线为转场依据，在每镜末完成衔接。')
  blocks.push(shotsText && shotsText.trim() ? shotsText.trim() : shotsToText(shots))
  return blocks.filter(Boolean).join('\n\n')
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
