// 喜事片场 · 本地状态（localStorage 持久化；P0 不上后端）
// 对齐参考站「作品仅在本页暂存」的提示条：本地存，不联网，刷新不丢（我们比它多存一层）
import { reactive, watch } from 'vue'
import { FILM_TEMPLATES, FILM_PRO_PACKS } from '../data/film-templates'
import { FILM_ROLES, FILM_THEMES, FILM_LOOK } from '../data/film-libraries'
import { FILM_LENS_GROUPS } from '../data/film-lens'
import { FILM_MODES, modeOf, pathOf } from '../data/film-modes'
import { clampPace } from '../utils/filmPromptBuilder'
import { buildShots, composePrompt, validateParams, paceOf } from '../utils/filmPromptBuilder'

const KEY = 'sweet_studio_v1'

export const studio = reactive({
  loaded: false,
  tab: 'home',         // home | works | templates | roles | shop
  user: '',            // 预留给 P1 登录态
  works: [],           // 作品库
  currentId: '',       // 当前编辑中的作品
  roles: [],           // 自定义角色
  query: '',           // 搜索词
})

export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function nowIso() { return new Date().toISOString() }

export function loadStudio() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      if (d && typeof d === 'object') {
        studio.works = Array.isArray(d.works) ? d.works : []
        studio.roles = Array.isArray(d.roles) ? d.roles : []
        studio.currentId = d.currentId || ''
        studio.tab = d.tab || 'home'
      }
    }
  } catch (e) { /* ignore */ }
  if (!studio.roles.length) studio.roles = defaultRoles()
  studio.loaded = true
}

function defaultRoles() {
  return FILM_ROLES.map((r) => ({ id: r.id, name: r.name, desc: r.desc, tag: r.tag, builtin: true }))
}

let saveTimer = null
export function saveStudio() {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        works: studio.works.slice(0, 60),
        roles: studio.roles,
        currentId: studio.currentId,
        tab: studio.tab,
      }))
    } catch (e) { /* 配额满时静默 */ }
  }, 300)
}

export function findTemplate(id) {
  return FILM_TEMPLATES.find((t) => t.id === id) || FILM_TEMPLATES[0]
}

// 新建作品（从模板或空白）
export function createWork(templateId) {
  const t = findTemplate(templateId)
  const presetId = t.cat === 'newyear' ? 'lamb' : 'couple'
  const preset = FILM_ROLES.find((r) => r.id === presetId) || FILM_ROLES[0]
  const work = {
    id: uid(),
    title: t.name,
    templateId: t.id,
    templateName: t.name,
    mode: -1,        // -1 = 用模板自带分镜；0..4 = 创作模式
    path: 0,
    duration: t.duration,
    ratio: t.ratio,
    chapters: t.chapters,
    shots: t.shots,
    seed: 1,
    hero: { name: '', desc: preset.desc, presetId: preset.id },
    region: defaultRegion(t.cat === 'newyear'),
    mustShots: [],
    note: '',
    locked: {},
    manual: {},
    salt: {},
    shotsData: [],
    customMode: false,
    customText: '',
    status: '草稿',
    versions: [],
    lens: 0,
    fx: [-1],
    end: 0,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }
  work.title = titleOf(work)
  work.titleAuto = true
  work.shotsData = rebuildShots(work)
  studio.works.unshift(work)
  studio.currentId = work.id
  saveStudio()
  return work
}

export function defaultRegion(isNewYear) {
  const p = FILM_THEMES.find((x) => x.code === (isNewYear ? 'theme-newyear' : 'theme-cn')) || FILM_THEMES[0]
  return { code: p.code, name: p.name, level: 'theme', culture: p.culture, costume: p.costume, route: p.route, flavor: p.flavor, custom: p.custom, camera: p.camera, ending: isNewYear ? '收在门口的红灯笼与春联，画面留白给拜年吉语' : '收在两人并肩的红毯尽头，画面留白给喜字' }
}

export function rebuildShots(work) {
  const t = findTemplate(work.templateId)
  const mp = work.mode == null || work.mode < 0 ? null : pathOf(work.mode, work.path || 0)
  const tpl = { ...t, segs: (mp && mp.segs) || t.segs || [] }
  // 参考站 Rd：段 8–16、镜随片长封顶（wi），越界的旧草稿在这里被夹回
  const pace = clampPace(work.duration, work.chapters, work.shots)
  work.chapters = pace.chapters
  work.shots = pace.shots
  // 夹掉越界镜位时同步清理其锁定/手改/salt，避免孤儿键
  const prune = (m) => { for (const k of Object.keys(m || {})) { if (Number(k) > pace.shots) delete m[k] } }
  prune(work.locked); prune(work.manual); prune(work.salt)
  return buildShots({
    template: tpl,
    duration: work.duration,
    chapters: work.chapters,
    shots: work.shots,
    seed: work.seed,
    locked: work.locked || {},
    manual: work.manual || {},
    salt: work.salt || {},
    lens: work.lens || 0,
    fx: work.fx || [-1],
    end: work.end || 0,
    heroName: (work.hero && work.hero.name) || '',
    region: work.region || null,
  })
}

export function touch(work) {
  work.updatedAt = nowIso()
  if (work.titleAuto !== false && work.mode != null && work.mode >= 0) work.title = titleOf(work)
  work.shotsData = rebuildShots(work)
  saveStudio()
}

export function currentWork() {
  return studio.works.find((w) => w.id === studio.currentId) || null
}

function templateOf(work) {
  return FILM_TEMPLATES.find((x) => x.id === (work && work.templateId)) || null
}
function templateDesc(work) {
  if (work.mode != null && work.mode >= 0) {
    const p = pathOf(work.mode, work.path || 0)
    if (p && p.desc) return p.desc
  }
  const t = templateOf(work)
  return t && t.desc ? t.desc : ''
}

export function pathLine(work) {
  if (!work || work.mode == null || work.mode < 0) return ''
  const m = modeOf(work.mode)
  const p = pathOf(work.mode, work.path || 0)
  return (m.name + ' · ' + p.name)
}

// 切换创作模式 / 剧情走向（参考站：切走向同时换段模板与默认节奏）
// 标题行对齐参考站：《主角游地区 · 主题》
export function titleOf(work) {
  if (!work || work.mode == null || work.mode < 0) return ((work && work.templateName) || (work && work.title) || '')
  const m = modeOf(work.mode)
  const who = (work.hero && work.hero.name) || ''
  const rn = String((work.region && work.region.name) || '').replace(/(省|市|区)$/, '') || (m.cat === 'newyear' ? '新春' : '喜事')
  return '《' + (who || (m.cat === 'newyear' ? '小羊' : '新人')) + '游' + rn + ' · ' + m.name + '》'
}

export function setMode(work, i) {
  if (i < 0) {
    work.mode = -1
    work.path = 0
    const t = findTemplate(work.templateId)
    work.chapters = t.chapters
    work.shots = t.shots
    if (work.titleAuto !== false) work.title = t.name
    touch(work)
    return
  }
  work.mode = Math.max(0, Math.min(FILM_MODES.length - 1, i))
  work.path = 0
  const md = FILM_MODES[work.mode]
  const tpl0 = findTemplate(work.templateId)
  if ((md.cat === 'newyear') !== (tpl0.cat === 'newyear')) work.region = defaultRegion(md.cat === 'newyear')
  const p = pathOf(work.mode, 0)
  work.chapters = p.chapters
  work.shots = p.shots
  if (work.titleAuto !== false) work.title = titleOf(work)
  touch(work)
}
export function setPath(work, i) {
  if (work.mode == null || work.mode < 0) return
  const m = modeOf(work.mode)
  work.path = Math.max(0, Math.min(m.paths.length - 1, i))
  const p = pathOf(work.mode, work.path)
  work.chapters = p.chapters
  work.shots = p.shots
  if (work.titleAuto !== false) work.title = titleOf(work)
  touch(work)
}
export { FILM_MODES }

export function promptOf(work) {
  if (!work) return ''
  const shots = work.shotsData && work.shotsData.length ? work.shotsData : rebuildShots(work)
  return composePrompt({
    title: work.title,
    duration: work.duration,
    ratio: work.ratio,
    lensName: (FILM_LENS_GROUPS[work.lens || 0] || FILM_LENS_GROUPS[0]).name,
    path: pathLine(work),
    desc: templateDesc(work),
    chapters: work.chapters,
    shotsCount: work.shots,
    isLamb: templateOf(work) ? templateOf(work).cat === 'newyear' : false,
    end: work.end || 0,
    heroName: work.hero.name || '',
    heroDesc: work.hero.desc,
    role: '',
    look: FILM_LOOK.film,
    region: work.region,
    mustShots: work.mustShots,
    mustExtra: work.mustExtra || '',
    note: work.note,
    shots,
    shotsText: work.customMode ? (work.customText || '') : '',
  })
}

// 保存版本快照
export function snapshot(work, name) {
  const v = {
    id: uid(),
    name: name || (work.title || '版本') + ' · ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    at: nowIso(),
    data: JSON.parse(JSON.stringify({
      title: work.title, templateId: work.templateId, mode: work.mode, path: work.path, duration: work.duration, ratio: work.ratio,
      chapters: work.chapters, shots: work.shots, seed: work.seed,
      lens: work.lens || 0, fx: work.fx || [-1], end: work.end || 0, mustExtra: work.mustExtra || '',
      hero: work.hero, region: work.region, mustShots: work.mustShots,
      note: work.note, locked: work.locked, manual: work.manual,
      salt: work.salt, customMode: work.customMode, customText: work.customText,
      shotsData: work.shotsData,
    })),
  }
  work.versions.unshift(v)
  if (work.versions.length > 12) work.versions.length = 12
  saveStudio()
  return v
}

export function applyVersion(work, v) {
  const d = JSON.parse(JSON.stringify(v.data))
  if (!d.templateId) delete d.templateId
  Object.assign(work, d)
  work.seed = v.data.seed
  work.status = work.status || '草稿'
  touch(work)
  return work
}

export function removeWork(id) {
  const i = studio.works.findIndex((w) => w.id === id)
  if (i >= 0) studio.works.splice(i, 1)
  if (studio.currentId === id) studio.currentId = ''
  saveStudio()
}

export function setStatus(work, status) {
  work.status = status
  touch(work)
}

export { FILM_TEMPLATES, FILM_PRO_PACKS, FILM_ROLES, FILM_THEMES, composePrompt, validateParams }
