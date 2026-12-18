<!--
  TemplateStudio.vue · 排版工作室（样板 v0）
  未央 2026-12-18 · 复刻"块 + 模板 + 内联样式输出"的玩法（不取用任何第三方代码/素材）
  用途：喜帖 / 商品详情（蜜月·酒店·婚宴·婚庆·旅拍）/ 用户测评故事，三处共用的排版内核样板
  现状：纯前端样板，模板数据在 src/editor/templateEngine.js，未接数据库
-->
<template>
  <div class="ts-page">
    <van-nav-bar title="排版工作室 · 样板" left-arrow @click-left="goBack" />

    <div class="ts-body">
      <div class="ts-left">
        <!-- 模板库 -->
        <section class="panel">
          <h3>模板库</h3>
          <div class="chips">
            <span
              v-for="c in cats"
              :key="c"
              class="chip"
              :class="{ active: cat === c }"
              @click="cat = c"
            >{{ c }}</span>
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
              <span class="tpl-cat">{{ t.cat }}</span>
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
              <textarea v-if="f.ml" v-model="b[f.k]" rows="3"></textarea>
              <input v-else v-model="b[f.k]" />
            </div>
            <div v-if="LIST_FIELDS[b.type]" class="list">
              <div v-for="(it, j) in b.items" :key="j" class="list-row">
                <input
                  v-for="lf in LIST_FIELDS[b.type]"
                  :key="lf.k"
                  v-model="it[lf.k]"
                  :placeholder="lf.label"
                />
                <button class="del" @click="b.items.splice(j, 1)">×</button>
              </div>
              <button class="add-row" @click="addItem(b)">+ 添加一项</button>
            </div>
          </div>

          <div class="add-bar">
            <span v-for="d in BLOCKS" :key="d.type" class="add-chip" @click="addBlock(d.type)">+ {{ d.label }}</span>
          </div>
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
        <p class="hint">预览即所得：同一份内联 HTML 既是预览也是导出结果，可直接粘贴到公众号后台。示例图为占位色块，接入后换成真实图片。</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { THEMES, BLOCKS, FIELDS, LIST_FIELDS, TEMPLATES, newBlock, renderInline, cloneTemplate } from '../editor/templateEngine'

const router = useRouter()
const goBack = () => {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

const cats = ['全部', '喜帖', '蜜月', '婚宴', '旅拍', '测评']
const cat = ref('全部')
const tplId = ref(TEMPLATES[0].id)
const doc = reactive(cloneTemplate(TEMPLATES[0]))

const tplList = computed(() => (cat.value === '全部' ? TEMPLATES : TEMPLATES.filter((t) => t.cat === cat.value)))
const html = computed(() => renderInline(doc))

const labelOf = (type) => {
  const d = BLOCKS.find((x) => x.type === type)
  return d ? d.label : type
}

function applyTpl(t) {
  tplId.value = t.id
  Object.assign(doc, cloneTemplate(t))
}

function reset() {
  const t = TEMPLATES.find((x) => x.id === tplId.value) || TEMPLATES[0]
  Object.assign(doc, cloneTemplate(t))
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

function remove(i) {
  doc.blocks.splice(i, 1)
}

function addBlock(type) {
  doc.blocks.push(newBlock(type))
}

function addItem(b) {
  const fields = LIST_FIELDS[b.type] || []
  const it = {}
  fields.forEach((f) => { it[f.k] = '' })
  b.items.push(it)
}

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
.field input, .field textarea, .list-row input {
  width: 100%; box-sizing: border-box; border: 1px solid #e3e3e3; border-radius: 8px;
  padding: 7px 9px; font-size: 13px; background: #fff; color: #333; font-family: inherit;
}
.list-row { display: flex; gap: 6px; align-items: center; margin-bottom: 6px; }
.list-row .del { border: 1px solid #e5e5e5; background: #fafafa; border-radius: 6px; padding: 4px 8px; cursor: pointer; color: #c8322b; }
.add-row { border: 1px dashed #d9d9d9; background: #fff; border-radius: 8px; padding: 6px 10px; font-size: 12px; color: #666; cursor: pointer; width: 100%; }
.add-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
.add-chip {
  padding: 6px 12px; border-radius: 8px; background: #f2f3f5; color: #444;
  font-size: 12px; cursor: pointer;
}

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
