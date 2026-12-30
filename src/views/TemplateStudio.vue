<!--
  TemplateStudio.vue · 排版工作室（v0.2）
  未央 2026-12-18 · 复刻"块 + 模板 + 内联样式输出"的玩法（不取用任何第三方代码/素材）
  用途：喜帖 / 商品详情（蜜月·酒店·婚宴·婚庆·旅拍）/ 用户测评故事，三处共用的排版内核样板
  v0.2：模板来自 GET /api/studio-templates（studio_templates 表）；图片字段接 POST /api/upload；
        运营可用 /admin/ 登录后的 admin_token 把当前 doc 存入模板库（/api/admin/studio-templates）
-->
<template>
  <div class="ts-page">
    <van-nav-bar title="排版工作室 · 样板" left-arrow @click-left="goBack" />

    <div class="ts-body">
      <div class="ts-left">
        <!-- 模板库 -->
        <section class="panel">
          <h3>模板库 <span class="src" :class="source">{{ source === 'db' ? '来自模板库' : '内置样板（接口不可用）' }}</span></h3>
          <div class="chips">
            <span
              v-for="c in CATEGORIES"
              :key="c.code"
              class="chip"
              :class="{ active: cat === c.code }"
              @click="cat = c.code"
            >{{ c.label }}</span>
          </div>
          <div class="tpl-list">
            <div
              v-for="t in tplList"
              :key="t.id"
              class="tpl-card"
              :class="{ active: tplId === t.id }"
              @click="applyTpl(t)"
            >
              <span class="tpl-dot" :style="{ background: THEMES[t.theme].accent }"></span>
              <span class="tpl-name">{{ t.name }}</span>
              <span class="tpl-cat">{{ catLabel(t.category) }}</span>
            </div>
          </div>
        </section>

        <!-- 主题 -->
        <section class="panel">
          <h3>主题</h3>
          <div class="chips">
            <span
              v-for="(v, k) in THEMES"
              :key="k"
              class="chip"
              :class="{ active: doc.theme === k }"
              @click="doc.theme = k"
            >
              <i class="sw" :style="{ background: v.accent }"></i>{{ v.name }}
            </span>
          </div>
        </section>

        <!-- 内容块 -->
        <section class="panel">
          <h3>内容块（{{ doc.blocks.length }}）</h3>
          <div v-for="(b, i) in doc.blocks" :key="b.id" class="blk">
            <div class="blk-head">
              <span class="blk-type">{{ labelOf(b.type) }}</span>
              <span class="blk-ops">
                <button @click="move(i, -1)">↑</button>
                <button @click="move(i, 1)">↓</button>
                <button class="del" @click="remove(i)">删</button>
              </span>
            </div>
            <div v-for="f in FIELDS[b.type] || []" :key="f.k" class="field">
              <label>{{ f.label }}</label>
              <div v-if="isImg(f.k)" class="img-field">
                <img v-if="b[f.k]" :src="b[f.k]" class="img-thumb" alt="" />
                <input v-model="b[f.k]" />
                <button class="up-btn" @click="pickImg(b, f.k)">上传</button>
              </div>
              <textarea v-else-if="f.ml" v-model="b[f.k]" rows="3"></textarea>
              <input v-else v-model="b[f.k]" />
            </div>
            <div v-if="LIST_FIELDS[b.type]" class="list">
              <div v-for="(it, j) in b.items" :key="j" class="list-row">
                <template v-for="lf in LIST_FIELDS[b.type]" :key="lf.k">
                  <img v-if="isImg(lf.k) && it[lf.k]" :src="it[lf.k]" class="img-thumb" alt="" />
                  <input v-model="it[lf.k]" :placeholder="lf.label" />
                  <button v-if="isImg(lf.k)" class="up-btn" @click="pickImg(it, lf.k)">上传</button>
                </template>
                <button class="del" aria-label="删除" @click="b.items.splice(j, 1)">×</button>
              </div>
              <button class="add-row" @click="addItem(b)">+ 添加一项</button>
            </div>
          </div>

          <div class="add-bar">
            <span v-for="d in BLOCKS" :key="d.type" class="add-chip" @click="addBlock(d.type)">+ {{ d.label }}</span>
          </div>
        </section>

        <!-- 运营入库 -->
        <section class="panel">
          <h3>存入模板库 <span class="src builtin">需管理员登录</span></h3>
          <div class="field"><label>模板名称</label><input v-model="saveForm.name" /></div>
          <div class="save-row">
            <div class="field"><label>类目</label>
              <select v-model="saveForm.category">
                <option v-for="c in CATEGORIES.filter(x => x.code !== 'all')" :key="c.code" :value="c.code">{{ c.label }}</option>
              </select>
            </div>
            <div class="field"><label>排序（小在前）</label><input v-model.number="saveForm.sort" type="number" /></div>
          </div>
          <div class="field"><label>模板编码（同编码会覆盖更新）</label><input v-model="saveForm.code" placeholder="留空自动生成" /></div>
          <button class="primary full" @click="saveToLib">保存到模板库</button>
        </section>
      </div>

      <!-- 预览 -->
      <div class="ts-right">
        <div class="phone">
          <div class="phone-bar"></div>
          <div class="phone-inner" v-html="html"></div>
        </div>
        <div class="ops">
          <button class="primary" @click="copyHtml">复制内联 HTML</button>
          <button @click="reset">恢复模板</button>
        </div>
        <p class="hint">预览即所得：同一份内联 HTML 既是预览也是导出结果，可直接粘贴到公众号后台。</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import { showToast, closeToast } from 'vant'
import api from '../api'
import { pickFiles } from '../utils/imageUploader'
import {
  THEMES, BLOCKS, FIELDS, LIST_FIELDS, TEMPLATES, CATEGORIES, catLabel,
  newBlock, renderInline, normalizeDoc
} from '../editor/templateEngine'

const router = useRouter()
const route = useRoute()
const goBack = () => {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

/* ---------- 模板源：优先模板库，失败退回内置 ---------- */
const templates = ref(TEMPLATES.map((t) => Object.assign({ code: t.id }, t)))
const source = ref('builtin')
const cat = ref('all')
const tplId = ref(templates.value[0].id)
const doc = reactive(normalizeDoc(templates.value[0]))

const saveForm = reactive({ name: '', category: 'invitation', sort: 0, code: '' })

const tplList = computed(() => (cat.value === 'all' ? templates.value : templates.value.filter((t) => t.category === cat.value)))
const html = computed(() => renderInline(doc))

const labelOf = (type) => {
  const d = BLOCKS.find((x) => x.type === type)
  return d ? d.label : type
}
const isImg = (k) => k === 'url' || k === 'image'

async function loadTemplates() {
  try {
    const res = await api.get('/studio-templates', { params: { limit: 100 } })
    const list = (res && res.data && res.data.templates) || []
    if (list.length) {
      templates.value = list.map((t) => ({
        id: t.code, code: t.code, name: t.name, category: t.category,
        theme: t.theme, blocks: t.blocks, dbId: t.dbId, sort: t.sort
      }))
      source.value = 'db'
      return
    }
  } catch (e) { /* fallback below */ }
  source.value = 'builtin'
}

function applyTpl(t) {
  tplId.value = t.id
  Object.assign(doc, normalizeDoc({ theme: t.theme, blocks: t.blocks }))
  saveForm.name = t.name
  saveForm.category = t.category || 'invitation'
  saveForm.sort = t.sort || 0
  saveForm.code = t.code || ''
}

function reset() {
  const t = templates.value.find((x) => x.id === tplId.value) || templates.value[0]
  applyTpl(t)
  showToast('已恢复模板')
}

function move(i, d) {
  const j = i + d
  if (j < 0 || j >= doc.blocks.length) return
  const arr = doc.blocks
  const tmp = arr[i]
  arr[i] = arr[j]
  arr[j] = tmp
}

function remove(i) { doc.blocks.splice(i, 1) }
function addBlock(type) { doc.blocks.push(newBlock(type)) }

function addItem(b) {
  const fields = LIST_FIELDS[b.type] || []
  const it = {}
  fields.forEach((f) => { it[f.k] = '' })
  b.items.push(it)
}

/* ---------- 图片上传：POST /api/upload（字段 images） ---------- */
async function uploadFile(file) {
  const fd = new FormData()
  fd.append('images', file, file.name || 'image.jpg')
  const res = await api.post('/upload', fd, { timeout: 60000 })
  const urls = res && res.data && res.data.urls
  if (!urls || !urls.length) throw new Error('上传失败')
  return urls[0]
}

async function pickImg(target, key) {
  const files = await pickFiles({ accept: 'image/*' })
  if (!files.length) return
  showToast({ type: 'loading', message: '上传中…', duration: 0, forbidClick: true })
  try {
    target[key] = await uploadFile(files[0])
    closeToast()
    showToast('已上传')
  } catch (e) {
    closeToast()
    showToast(e.message || '上传失败')
  }
}

/* ---------- 复制内联 HTML ---------- */
async function copyHtml() {
  const text = html.value
  try {
    await navigator.clipboard.writeText(text)
    showToast('已复制，可直接粘贴到公众号后台')
  } catch (e) {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    showToast('已复制')
  }
}

/* ---------- 存入模板库（运营） ---------- */
async function saveToLib() {
  const adminTok = localStorage.getItem('admin_token')
  if (!adminTok) {
    showToast('需先用管理员账号登录 /admin/')
    return
  }
  if (!saveForm.name.trim()) {
    showToast('请填写模板名称')
    return
  }
  const blocks = JSON.parse(JSON.stringify(doc.blocks)).map((b) => {
    delete b.id
    return b
  })
  const payload = {
    name: saveForm.name.trim(),
    category: saveForm.category,
    sort: Number(saveForm.sort) || 0,
    code: saveForm.code.trim() || undefined,
    doc: { theme: doc.theme, blocks }
  }
  showToast({ type: 'loading', message: '保存中…', duration: 0, forbidClick: true })
  try {
    const r = await axios.post('/api/admin/studio-templates', payload, {
      headers: { Authorization: 'Bearer ' + adminTok },
      timeout: 20000
    })
    const ok = r.data && r.data.code === 0
    closeToast()
    if (!ok) throw new Error((r.data && r.data.message) || '保存失败')
    const t = r.data.data.template
    await loadTemplates()
    const saved = templates.value.find((x) => x.code === t.code)
    if (saved) { tplId.value = saved.id; saveForm.code = saved.code }
    showToast(r.data.data.updated ? '已覆盖更新' : '已存入模板库')
  } catch (e) {
    closeToast()
    const msg = (e.response && e.response.data && e.response.data.message) || e.message || '保存失败'
    showToast(msg)
  }
}

onMounted(async () => {
  await loadTemplates()
  const want = String(route.query.code || '')
  const hit = want && templates.value.find((x) => x.code === want)
  applyTpl(hit || templates.value[0])
})
</script>

<style scoped>
.ts-page { background: #f5f6f8; min-height: 100vh; }
.ts-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 400px;
  gap: 16px;
  max-width: 1120px;
  margin: 0 auto;
  padding: 12px 12px 40px;
  align-items: start;
}
@media (max-width: 860px) {
  .ts-body { grid-template-columns: 1fr; }
  .ts-right { position: static; }
}
.panel {
  background: #fff;
  border-radius: 14px;
  padding: 12px 14px 14px;
  margin-bottom: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .05);
}
.panel h3 { margin: 0 0 10px; font-size: 15px; color: #222; }
.src { font-size: 11px; font-weight: 400; padding: 1px 8px; border-radius: 999px; margin-left: 4px; }
.src.db { background: #e8f6ee; color: #2f7d4f; }
.src.builtin { background: #fdf0e3; color: #a86a1d; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 12px; border-radius: 999px; font-size: 13px;
  background: #f2f3f5; color: #555; cursor: pointer;
}
.chip.active { background: #fde8e6; color: #c8322b; font-weight: 600; }
.sw { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
.tpl-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
.tpl-card {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 12px; border-radius: 10px; border: 1px solid #eee;
  cursor: pointer; background: #fff;
}
.tpl-card.active { border-color: #e5534d; background: #fff8f7; }
.tpl-dot { width: 10px; height: 10px; border-radius: 50%; flex: 0 0 10px; }
.tpl-name { flex: 1; font-size: 13px; color: #333; }
.tpl-cat { font-size: 11px; color: #999; }

.blk { border: 1px solid #eee; border-radius: 10px; padding: 10px; margin-bottom: 10px; }
.blk-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.blk-type { font-size: 13px; font-weight: 700; color: #333; }
.blk-ops button {
  border: 1px solid #e5e5e5; background: #fafafa; border-radius: 6px;
  padding: 2px 8px; font-size: 12px; margin-left: 4px; cursor: pointer; color: #555;
}
.blk-ops .del { color: #c8322b; }
.field { margin-bottom: 8px; }
.field label { display: block; font-size: 12px; color: #888; margin-bottom: 3px; }
.field input, .field textarea, .field select, .list-row input {
  width: 100%; box-sizing: border-box; border: 1px solid #e3e3e3; border-radius: 8px;
  padding: 7px 9px; font-size: 13px; background: #fff; color: #333; font-family: inherit;
}
.img-field { display: flex; gap: 6px; align-items: center; }
.img-field input { flex: 1; min-width: 0; }
.img-thumb { width: 40px; height: 40px; object-fit: cover; border-radius: 6px; flex: 0 0 40px; border: 1px solid #eee; }
.up-btn {
  flex: 0 0 auto; border: 1px solid #e5e5e5; background: #fff; border-radius: 8px;
  padding: 6px 10px; font-size: 12px; color: #c8322b; cursor: pointer;
}
.list-row { display: flex; gap: 6px; align-items: center; margin-bottom: 6px; }
.list-row .del { border: 1px solid #e5e5e5; background: #fafafa; border-radius: 6px; padding: 4px 8px; cursor: pointer; color: #c8322b; }
.add-row { border: 1px dashed #d9d9d9; background: #fff; border-radius: 8px; padding: 6px 10px; font-size: 12px; color: #666; cursor: pointer; width: 100%; }
.add-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
.add-chip {
  padding: 6px 12px; border-radius: 8px; background: #f2f3f5; color: #444;
  font-size: 12px; cursor: pointer;
}
.save-row { display: flex; gap: 8px; }
.save-row .field { flex: 1; }
.full { width: 100%; padding: 10px; border-radius: 10px; border: none; background: #e5534d; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; }

.ts-right { position: sticky; top: 12px; }
.phone {
  width: 375px; max-width: 100%; margin: 0 auto; background: #fff;
  border: 10px solid #1f1f22; border-radius: 30px; overflow: hidden;
  box-shadow: 0 6px 24px rgba(0, 0, 0, .12);
}
.phone-bar { height: 26px; background: #f7f7f7; border-bottom: 1px solid #eee; }
.phone-inner { max-height: 68vh; overflow-y: auto; }
.ops { display: flex; gap: 8px; margin: 12px 0 6px; }
.ops button {
  flex: 1; padding: 10px; border-radius: 10px; border: 1px solid #e5e5e5;
  background: #fff; font-size: 14px; cursor: pointer; color: #333;
}
.ops .primary { background: #e5534d; border-color: #e5534d; color: #fff; font-weight: 600; }
.hint { font-size: 12px; color: #999; line-height: 1.6; margin: 6px 2px 0; }
</style>
