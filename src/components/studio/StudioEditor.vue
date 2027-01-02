<!--
  喜事片场 · 创作工作台（三板块：分镜设置 / 地域元素 / 角色与版本）
  逐镜：锁定 · 重掷 · 手改全文 · 自动分镜↔自定义全文
  输出：一键复制提示词（P0 不出片，复制去视频模型）
-->
<template>
  <div class="editor">
    <div v-if="!work" class="empty">
      <div>还没有正在编辑的作品</div>
      <button class="btn primary" @click="createNew">从第一套模板开始</button>
    </div>

    <template v-else>
      <div class="status-bar">
        <div class="sb-name">{{ work.title }}</div>
        <select class="sb-select" :value="work.status" @change="onStatus($event.target.value)">
          <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>

      <!-- ① 分镜设置 -->
      <section class="panel">
        <h3 class="p-title">① 分镜设置</h3>
        <div class="row">
          <label class="lab">时长（秒）</label>
          <input class="inp short" type="number" min="15" max="600" :value="work.duration" @input="setDuration($event.target.value)" />
        </div>
        <div class="ctl-title">创作模式 <small>换模式＝换整段分镜模板，节奏跟着走</small></div>
        <div class="two-sel">
          <label class="lab">模式
            <select class="sel" :value="work.mode == null ? -1 : work.mode" @change="onMode(+$event.target.value)">
              <option :value="-1">模板自带分镜（默认）</option>
              <option v-for="(m, i) in modes" :key="m.id" :value="i">{{ m.name }} · {{ m.group }}</option>
            </select>
          </label>
        </div>
        <template v-if="work.mode >= 0">
          <div class="ctl-title">剧情走向 <small>{{ modeNow.desc }}</small></div>
          <div class="chips">
            <button v-for="(p, i) in paths" :key="p.name" class="chip" :class="{ on: (work.path || 0) === i }" @click="onPath(i)">{{ p.name }}</button>
          </div>
        </template>
        <div class="ctl-title">画幅</div>
        <div class="chips">
          <button v-for="r in ratios" :key="r" class="chip" :class="{ on: work.ratio === r }" @click="setRatio(r)">{{ r }}</button>
        </div>
        <div class="ctl-title">剪辑节奏 <small>平均每镜 {{ (work.duration / work.shots).toFixed(1) }} 秒</small></div>
        <div class="chips">
          <button v-for="p in paces" :key="p.label" class="chip" :class="{ on: work.chapters === p.chapters && work.shots === p.shots }" @click="setPace(p)">{{ p.label }}</button>
          <button class="chip" @click="resetPace">模板默认</button>
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>段落数</span><b>{{ work.chapters }}</b></div>
          <input type="range" min="8" :max="maxChapters" :value="work.chapters" @input="setChapters(+$event.target.value)" />
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>镜头数</span><b>{{ work.shots }}</b></div>
          <input type="range" :min="work.chapters" :max="maxShots" :value="work.shots" @input="setShots(+$event.target.value)" />
        </div>
        <div class="two-sel">
          <label class="lab">运镜偏好
            <select class="sel" :value="work.lens || 0" @change="setLens(+$event.target.value)">
              <option v-for="(g, i) in lensGroups" :key="g.name" :value="i">{{ g.name }}</option>
            </select>
          </label>
          <label class="lab">结尾方式
            <select class="sel" :value="work.end || 0" @change="setEnd(+$event.target.value)">
              <option v-for="(e, i) in endings" :key="e.name" :value="i">{{ e.name }}</option>
            </select>
          </label>
        </div>
        <div class="ctl-title">转场方式 <small>剧情衔接默认走顺切库，可再叠 6 类</small></div>
        <div class="chips">
          <button v-for="c in cutChips" :key="c.value" class="chip" :class="{ on: (work.fx && work.fx.length ? work.fx : [-1]).includes(c.value) }" @click="toggleFx(c.value)">{{ c.name }}</button>
        </div>
        <div class="p-foot">当前：{{ work.chapters }} 段 · {{ work.shots }} 镜 · 模板《{{ work.templateName }}》</div>
      </section>

      <!-- ② 地域元素 -->
      <section class="panel">
        <h3 class="p-title">② 地域元素</h3>
        <div class="selects">
          <select class="sel" :value="path.province" @change="pickProvince($event.target.value)">
            <option value="">省份 / 地区</option>
            <option v-for="p in regionTree" :key="p.code" :value="p.code">{{ p.name }}</option>
          </select>
          <select class="sel" :value="path.city" :disabled="!cities.length" @change="pickCity($event.target.value)">
            <option value="">城市</option>
            <option v-for="c in cities" :key="c.code" :value="c.code">{{ c.name }}</option>
          </select>
          <select class="sel" :value="path.venue" :disabled="!venues.length" @change="pickVenue($event.target.value)">
            <option value="">场地 / 景区</option>
            <option v-for="v in venues" :key="v.code" :value="v.code">{{ v.name }}</option>
          </select>
          <select class="sel" :value="themeCode" @change="pickTheme($event.target.value)">
            <option value="">主题（覆盖设定）</option>
            <option v-for="t in themes" :key="t.code" :value="t.code">{{ t.name }}</option>
          </select>
        </div>

        <div class="dims">
          <label v-for="d in dims" :key="d.key" class="dim">
            <span class="dim-name">{{ d.label }}</span>
            <input class="inp" :value="work.region[d.key]" @input="setDim(d.key, $event.target.value)" />
          </label>
        </div>

        <div class="ctl-title">必拍内容 <small>点选写入【必拍内容】</small></div>
        <div class="chips">
          <button v-for="m in mustPool" :key="m" class="chip" :class="{ on: work.mustShots.includes(m) }" @click="toggleMust(m)">{{ m }}</button>
        </div>
        <input class="note-in" placeholder="自己补必拍镜头，用 、或；分隔" :value="work.mustExtra || ''" @input="work.mustExtra = $event.target.value; touch(work)" />
        <div class="ctl-title">导演补充 <small>写入【导演要求】，可不填</small></div>
        <textarea class="note-in" rows="2" placeholder="例如：全片暖色，结尾不要字幕" :value="work.note || ''" @input="work.note = $event.target.value; touch(work)"></textarea>
      </section>

      <!-- ③ 角色与版本 -->
      <section class="panel">
        <h3 class="p-title">③ 角色与版本</h3>
        <div class="row">
          <label class="lab">主角名</label>
          <input class="inp" :value="work.hero.name" placeholder="如：阿哲与小满" @input="setHero('name', $event.target.value)" />
        </div>
        <div class="row col">
          <label class="lab">角色设定</label>
          <textarea class="area" rows="3" :value="work.hero.desc" placeholder="留空沿用默认角色设定，或填写主角的外貌、动作和服饰" @input="setHero('desc', $event.target.value)"></textarea>
        </div>
        <div class="chips">
          <button v-for="r in presets" :key="r.id" class="chip" :class="{ on: work.hero.presetId === r.id }" @click="usePreset(r)">{{ r.name }}</button>
        </div>
        <div class="row">
          <label class="lab">版本名称</label>
          <input class="inp" :value="work.title" placeholder="给这次创作取名" @input="setTitle($event.target.value)" />
        </div>
        <div class="btn-row">
          <button class="btn" @click="saveVersion">保存版本</button>
          <button class="btn" @click="duplicateWork">另存副本</button>
          <button class="btn" @click="showCompare = !showCompare">版本对比</button>
        </div>
        <div v-if="work.versions.length" class="ver-list">
          <div v-for="v in work.versions" :key="v.id" class="ver-row">
            <span class="ver-name">{{ v.name }}</span>
            <span class="ver-at">{{ fmt(v.at) }}</span>
            <button class="mini" @click="revert(v)">载入</button>
          </div>
        </div>
        <div v-if="showCompare" class="compare">
          <div class="cmp-row">
            <select class="sel" v-model="cmpA">
              <option value="">版本 A</option>
              <option v-for="v in work.versions" :key="v.id" :value="v.id">{{ v.name }}</option>
            </select>
            <select class="sel" v-model="cmpB">
              <option value="">版本 B</option>
              <option v-for="v in work.versions" :key="v.id" :value="v.id">{{ v.name }}</option>
            </select>
          </div>
          <div v-if="cmpA && cmpB" class="cmp-text">
            <pre class="cmp-pre">{{ promptFromVersion(cmpA) }}</pre>
            <pre class="cmp-pre">{{ promptFromVersion(cmpB) }}</pre>
          </div>
          <div v-else class="cmp-hint">先保存两版，再选 A / B 对比。</div>
        </div>
      </section>

      <!-- 连续分镜 -->
      <section class="panel">
        <div class="p-head">
          <h3 class="p-title">连续分镜 <small>{{ shots.length }} 镜</small></h3>
          <button class="mini" @click="toggleCustomMode">{{ work.customMode ? '切回自动分镜' : '自定义全文' }}</button>
        </div>

        <template v-if="work.customMode">
          <textarea class="area big" rows="10" :value="work.customText" placeholder="在这里手动写全部分镜（每行一镜，写明秒数与镜号），切回自动分镜不影响生成" @input="setCustomText($event.target.value)"></textarea>
        </template>

        <template v-else>
          <div v-for="s in shots" :key="s.idx" class="shot" :class="{ locked: s.locked, editing: editIdx === s.idx }">
            <div class="shot-head">
              <span class="s-no">镜{{ s.idx }}</span>
              <span class="s-time">{{ s.from }}–{{ s.to }}秒</span>
              <span class="s-ch">第{{ s.chapter }}段 · {{ s.chapterLabel }}</span>
              <span class="s-btns">
                <button class="mini" :class="{ on: s.locked }" @click="toggleLock(s)">{{ s.locked ? '已锁定' : '锁定' }}</button>
                <button class="mini" @click="reroll(s)">重掷</button>
                <button class="mini" @click="startEdit(s)">手改</button>
              </span>
            </div>
            <textarea v-if="editIdx === s.idx" class="area" rows="3" v-model="editText"></textarea>
            <div v-else class="shot-body">{{ s.body }}</div>
            <div v-if="editIdx === s.idx" class="edit-actions">
              <button class="mini primary" @click="commitEdit(s)">保存</button>
              <button class="mini" @click="editIdx = -1">取消</button>
            </div>
          </div>
        </template>
      </section>

      <!-- 提示词输出 -->
      <section class="panel">
        <div class="p-head">
          <h3 class="p-title">提示词</h3>
          <button class="mini primary" @click="copyPrompt">一键复制</button>
        </div>
        <div v-if="err" class="err">{{ err }}</div>
        <pre class="prompt">{{ prompt }}</pre>
        <div class="p-foot">P0 只出提示词，把这段粘到即梦 / 可灵 / Veo 等视频模型里生成成片。</div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { showToast } from 'vant'
import {
  studio, currentWork, createWork, touch, saveStudio, snapshot, applyVersion,
  rebuildShots, promptOf, uid, FILM_TEMPLATES, FILM_MODES, setMode, setPath, titleOf,
} from '../../composables/useStudioStore'
import { composePrompt, paceOf, validateParams, maxShotsOf, clampPace } from '../../utils/filmPromptBuilder'
import {
  FILM_RATIOS, FILM_PACES, FILM_THEMES, FILM_ROLES, FILM_REGIONS, FILM_WORK_STATUS, FILM_LOOK,
} from '../../data/film-libraries'
import { FILM_LENS_GROUPS, FILM_CUT_CHIPS, FILM_ENDINGS } from '../../data/film-lens'

const ratios = FILM_RATIOS
const paces = FILM_PACES
const lensGroups = FILM_LENS_GROUPS
const cutChips = FILM_CUT_CHIPS
const endings = FILM_ENDINGS
const modes = FILM_MODES
const themes = FILM_THEMES
const presets = FILM_ROLES
const statuses = FILM_WORK_STATUS
const WEDDING_MUST = ['交换戒指', '掀头纱', '敬茶礼', '交杯酒', '抛捧花', '全场大合影', '父母落泪', '逆光剪影', '喜宴上菜', '彩带礼花', '婚礼倒计时', '牵手走过红毯']
const NEWYEAR_MUST = ['贴春联', '年夜饭', '舞龙舞狮', '发红包', '放烟花', '全家福', '拜年作揖', '返乡进站', '小羊登场', '守岁钟声', '包饺子', '庙会糖画']
const isNewYear = computed(() => {
  const t = FILM_TEMPLATES.find((x) => x.id === (work.value ? work.value.templateId : ''))
  return !!(t && t.cat === 'newyear')
})
const mustPool = computed(() => (isNewYear.value ? NEWYEAR_MUST : WEDDING_MUST))
const dims = [
  { key: 'culture', label: '地域文化' },
  { key: 'costume', label: '地域服饰' },
  { key: 'route', label: '场景路线' },
  { key: 'flavor', label: '地方风味' },
  { key: 'custom', label: '民俗现场' },
  { key: 'camera', label: '标志运镜' },
  { key: 'ending', label: '结尾设定' },
]

const work = computed(() => currentWork())
const shots = computed(() => (work.value ? work.value.shotsData || [] : []))
const shotCount = computed(() => shots.value.length) // keep lint quiet

const maxChapters = computed(() => Math.min(16, work.value ? work.value.shots : 16))
const maxShots = computed(() => (work.value ? maxShotsOf(work.value.duration) : 24))
const modeNow = computed(() => { const m = work.value && work.value.mode; return (m != null && m >= 0) ? modes[m] : modes[0] })
const paths = computed(() => modeNow.value.paths)

// 地域选择路径
const path = ref({ province: '', city: '', venue: '' })
const themeCode = ref('')
const regionTree = FILM_REGIONS
const cities = computed(() => {
  const p = regionTree.find((x) => x.code === path.value.province)
  return p ? p.children || [] : []
})
const venues = computed(() => {
  const c = cities.value.find((x) => x.code === path.value.city)
  return c ? c.children || [] : []
})

// 分镜交互
const editIdx = ref(-1)
const editText = ref('')
const showCompare = ref(false)
const cmpA = ref('')
const cmpB = ref('')

function syncFromRegion() {
  path.value = { province: '', city: '', venue: '' }
  themeCode.value = ''
  const r = work.value && work.value.region
  if (!r || !r.code) return
  if (r.level === 'theme') { themeCode.value = r.code; return }
  for (const p of FILM_REGIONS) {
    if (p.code === r.code) { path.value.province = p.code; return }
    for (const c of p.children || []) {
      if (c.code === r.code) { path.value = { province: p.code, city: c.code, venue: '' }; return }
      for (const v of c.children || []) {
        if (v.code === r.code) { path.value = { province: p.code, city: c.code, venue: v.code }; return }
      }
    }
  }
}
watch(() => (work.value ? work.value.id : ''), syncFromRegion, { immediate: true })

const err = computed(() => (work.value ? validateParams({
  ...work.value, title: work.value.title, duration: work.value.duration, region: work.value.region,
}) : ''))
const prompt = computed(() => (work.value ? promptOf(work.value) : ''))

function createNew() { createWork(FILM_TEMPLATES[0].id); window.scrollTo(0, 0) }
function onStatus(s) { work.value.status = s; touch(work.value) }
function setDuration(v) {
  const raw = parseInt(v, 10)
  if (!Number.isFinite(raw)) return
  const n = Math.min(600, Math.max(15, raw))
  work.value.duration = n
  touch(work.value)
}
function setRatio(r) { work.value.ratio = r; touch(work.value) }
function setPace(p) {
  work.value.chapters = p.chapters
  work.value.shots = p.shots
  touch(work.value)
}
function resetPace() {
  const t = FILM_TEMPLATES.find((x) => x.id === work.value.templateId) || FILM_TEMPLATES[0]
  work.value.chapters = t.chapters
  work.value.shots = t.shots
  touch(work.value)
}
function setChapters(n) {
  work.value.chapters = n
  if (work.value.shots < n) work.value.shots = n
  touch(work.value)
}
function setShots(n) {
  const p = clampPace(work.value.duration, work.value.chapters, n)
  work.value.chapters = p.chapters
  work.value.shots = p.shots
  touch(work.value)
}
function setLens(i) { work.value.lens = i; touch(work.value) }
function setEnd(i) { work.value.end = i; touch(work.value) }
function toggleFx(i) {
  const a = (work.value.fx && work.value.fx.length ? work.value.fx : [-1]).slice()
  const next = a.includes(i) ? a.filter((x) => x !== i) : a.concat(i)
  work.value.fx = next.length ? next : [-1]
  touch(work.value)
}

function setDim(key, val) { work.value.region[key] = val; touch(work.value) }
function applyNode(node) {
  if (!node) return
  const keys = ['culture', 'costume', 'route', 'flavor', 'custom', 'camera']
  keys.forEach((k) => { if (node[k]) work.value.region[k] = node[k] })
  work.value.region.name = node.name
  work.value.region.code = node.code
  work.value.region.level = node.level
  touch(work.value)
}
function pickProvince(code) {
  path.value.province = code
  path.value.city = ''
  path.value.venue = ''
  const p = regionTree.find((x) => x.code === code)
  if (p) applyNode(p)
}
function pickCity(code) {
  path.value.city = code
  path.value.venue = ''
  const c = cities.value.find((x) => x.code === code)
  if (c) applyNode(c)
}
function pickVenue(code) {
  path.value.venue = code
  const v = venues.value.find((x) => x.code === code)
  if (v) applyNode(v)
}
function pickTheme(code) {
  themeCode.value = code
  const t = themes.find((x) => x.code === code)
  if (t) applyNode(t)
}

function toggleMust(m) {
  const list = work.value.mustShots
  const i = list.indexOf(m)
  if (i >= 0) list.splice(i, 1)
  else list.push(m)
  touch(work.value)
}
function setHero(k, v) { work.value.hero[k] = v; touch(work.value) }
function usePreset(r) {
  work.value.hero.presetId = r.id
  work.value.hero.desc = r.desc
  touch(work.value)
}
function setTitle(v) { work.value.title = v; work.value.titleAuto = false; touch(work.value) }
function onMode(i) { setMode(work.value, i); showToast({ message: i < 0 ? '已切回模板自带分镜' : '已切到「' + modes[i].name + '」', duration: 1200 }) }
function onPath(i) { setPath(work.value, i); showToast({ message: '剧情走向：' + paths.value[i].name, duration: 1200 }) }

function toggleCustomMode() {
  work.value.customMode = !work.value.customMode
  touch(work.value)
}
function setCustomText(v) { work.value.customText = v; saveStudio() }

function toggleLock(s) {
  if (s.locked) delete work.value.locked[s.idx]
  else work.value.locked[s.idx] = { body: s.body }
  touch(work.value)
}
function reroll(s) {
  if (s.locked) { showToast({ message: '这一镜已锁定，先解锁再重掷', duration: 1400 }); return }
  work.value.salt = work.value.salt || {}
  work.value.salt[s.idx] = (work.value.salt[s.idx] || 0) + 1
  delete work.value.manual[s.idx]
  touch(work.value)
}
function startEdit(s) { editIdx.value = s.idx; editText.value = s.body }
function commitEdit(s) {
  work.value.manual = work.value.manual || {}
  work.value.manual[s.idx] = editText.value
  editIdx.value = -1
  touch(work.value)
}

function saveVersion() {
  snapshot(work.value, work.value.title + ' · ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }))
  showToast({ message: '已保存版本', duration: 1200 })
}
function duplicateWork() {
  const copy = JSON.parse(JSON.stringify(work.value))
  copy.id = uid()
  copy.title = work.value.title + ' · 副本'
  copy.versions = []
  copy.createdAt = new Date().toISOString()
  copy.updatedAt = copy.createdAt
  studio.works.unshift(copy)
  studio.currentId = copy.id
  saveStudio()
  showToast({ message: '已另存副本', duration: 1200 })
}
function revert(v) {
  applyVersion(work.value, v)
  showToast({ message: '已载入「' + v.name + '」', duration: 1400 })
}
function promptFromVersion(id) {
  const v = work.value.versions.find((x) => x.id === id)
  if (!v) return ''
  const d = v.data
  const tpl = FILM_TEMPLATES.find((x) => x.id === (d.templateId || work.value.templateId)) || {}
  return composePrompt({
    title: d.title, duration: d.duration, ratio: d.ratio,
    lensName: (lensGroups[d.lens || 0] || lensGroups[0]).name,
    path: (d.mode != null && d.mode >= 0 && FILM_MODES[d.mode]) ? (FILM_MODES[d.mode].name + ' · ' + FILM_MODES[d.mode].paths[d.path || 0].name) : '',
    desc: (d.mode != null && d.mode >= 0 && FILM_MODES[d.mode]) ? (FILM_MODES[d.mode].paths[d.path || 0].desc || tpl.desc || '') : (tpl.desc || ''),
    chapters: d.chapters, shotsCount: d.shots,
    isLamb: tpl.cat === 'newyear',
    heroName: d.hero && d.hero.name, heroDesc: d.hero && d.hero.desc, role: '',
    look: FILM_LOOK.film, region: d.region, mustShots: d.mustShots || [], mustExtra: d.mustExtra || '',
    note: d.note || '', end: d.end || 0,
    shots: d.shotsData || [], shotsText: d.customMode ? (d.customText || '') : '',
  })
}

async function copyPrompt() {
  if (err.value) { showToast({ message: err.value, duration: 1600 }); return }
  try {
    await navigator.clipboard.writeText(prompt.value)
    showToast({ message: '提示词已复制', duration: 1400 })
  } catch (e) {
    showToast({ message: '复制失败，请长按文本框手动复制', duration: 1800 })
  }
}

function fmt(iso) {
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return p(d.getMonth() + 1) + '/' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}
</script>

<style scoped>
.status-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #fff; border: 1px solid #f2e7e2; border-radius: 12px; padding: 10px 12px; margin-bottom: 12px; }
.sb-name { font-size: 14px; font-weight: 700; color: #3a2b26; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-select { border: 1px solid #eddcd4; border-radius: 8px; font-size: 12px; padding: 4px 6px; color: #7a5a4e; background: #fffaf8; }
.panel { background: #fff; border: 1px solid #f2e7e2; border-radius: 12px; padding: 14px; margin-bottom: 12px; }
.p-title { font-size: 15px; color: #3a2b26; margin-bottom: 10px; }
.p-title small { font-size: 11px; color: #a08d85; font-weight: 400; margin-left: 4px; }
.p-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.p-head .p-title { margin-bottom: 0; }
.row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.row.col { flex-direction: column; align-items: stretch; gap: 6px; }
.lab { font-size: 12px; color: #8a6a5e; white-space: nowrap; }
.inp { flex: 1; border: 1px solid #eddcd4; border-radius: 8px; padding: 8px 10px; font-size: 13px; color: #3a2b26; outline: none; background: #fffaf8; font-family: inherit; min-width: 0; }
.inp.short { max-width: 110px; }
.area { width: 100%; border: 1px solid #eddcd4; border-radius: 8px; padding: 8px 10px; font-size: 12px; line-height: 1.6; color: #3a2b26; outline: none; background: #fffaf8; font-family: inherit; resize: vertical; }
.area.big { margin-bottom: 8px; }
.note-in { width: 100%; box-sizing: border-box; margin: 6px 0 4px; padding: 8px 10px; border: 1px solid rgba(120,90,60,.22); border-radius: 10px; font-size: 13px; background: #fff; resize: vertical; }
.two-sel { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 8px 0 4px; }
.two-sel .lab { display: flex; flex-direction: column; gap: 4px; }
.ctl-title { font-size: 12px; color: #8a6a5e; margin: 8px 0 6px; }
.ctl-title small { font-size: 11px; color: #b3a096; margin-left: 4px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.chip { border: 1px solid #eddcd4; background: #fffaf8; color: #7a5a4e; font-size: 12px; padding: 5px 10px; border-radius: 12px; }
.chip.on { background: #c8382f; border-color: #c8382f; color: #fff; }
.slider-row { margin: 8px 0; }
.slider-head { display: flex; justify-content: space-between; font-size: 12px; color: #8a6a5e; margin-bottom: 2px; }
.slider-row input[type="range"] { width: 100%; accent-color: #c8382f; }
.p-foot { font-size: 11px; color: #b3a096; margin-top: 6px; line-height: 1.6; }
.selects { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
.sel { border: 1px solid #eddcd4; border-radius: 8px; padding: 7px 8px; font-size: 12px; color: #7a5a4e; background: #fffaf8; width: 100%; }
.dims { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
.dim { display: flex; align-items: center; gap: 8px; }
.dim-name { font-size: 11px; color: #8a6a5e; width: 56px; flex: 0 0 auto; }
.btn-row { display: flex; gap: 8px; margin: 10px 0; }
.btn { flex: 1; border: 1px solid #eddcd4; background: #fffaf8; color: #7a5a4e; font-size: 12px; padding: 9px 6px; border-radius: 9px; }
.btn.primary { background: #c8382f; border-color: #c8382f; color: #fff; font-weight: 600; }
.mini { border: 1px solid #eddcd4; background: #fff; color: #7a5a4e; font-size: 11px; padding: 4px 8px; border-radius: 8px; }
.mini.primary { background: #c8382f; border-color: #c8382f; color: #fff; }
.mini.on { background: #fde8e6; border-color: #e5a79c; color: #c8382f; }
.ver-list { margin-top: 6px; border-top: 1px solid #f6eeea; }
.ver-row { display: flex; align-items: center; gap: 8px; padding: 7px 0; border-bottom: 1px solid #f6eeea; }
.ver-name { flex: 1; font-size: 12px; color: #5a463c; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ver-at { font-size: 11px; color: #b3a096; }
.compare { margin-top: 10px; }
.cmp-row { display: flex; gap: 8px; margin-bottom: 8px; }
.cmp-text { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.cmp-pre { font-size: 10px; line-height: 1.5; background: #fffaf8; border: 1px solid #f2e7e2; border-radius: 8px; padding: 8px; max-height: 220px; overflow: auto; white-space: pre-wrap; word-break: break-word; font-family: inherit; }
.cmp-hint { font-size: 11px; color: #b3a096; }
.shot { border: 1px solid #f4ebe6; border-radius: 10px; padding: 9px 10px; margin-bottom: 8px; background: #fffdfc; }
.shot.locked { border-color: #e5c9c2; background: #fff6f4; }
.shot.editing { border-color: #e5a79c; }
.shot-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 5px; }
.s-no { font-size: 12px; font-weight: 700; color: #c8382f; }
.s-time { font-size: 11px; color: #a08d85; }
.s-ch { font-size: 11px; color: #b3a096; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.s-btns { display: flex; gap: 4px; }
.shot-body { font-size: 12px; line-height: 1.65; color: #5a463c; }
.edit-actions { display: flex; gap: 6px; margin-top: 6px; }
.prompt { font-size: 12px; line-height: 1.7; color: #3a2b26; background: #fffaf8; border: 1px solid #f2e7e2; border-radius: 10px; padding: 12px; white-space: pre-wrap; word-break: break-word; font-family: inherit; max-height: 420px; overflow: auto; }
.err { font-size: 12px; color: #c8382f; background: #fde8e6; border-radius: 8px; padding: 8px 10px; margin-bottom: 8px; }
.empty { text-align: center; padding: 40px 10px; color: #a08d85; font-size: 13px; display: flex; flex-direction: column; gap: 14px; align-items: center; }
</style>
