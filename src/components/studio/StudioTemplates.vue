<!-- 喜事片场 · 免费模板 / 专业包 -->
<template>
  <div class="tpl">
    <div class="seg">
      <button class="seg-btn" :class="{ on: kind === 'free' }" @click="kind = 'free'">免费模板 {{ freeCount }}</button>
      <button class="seg-btn" :class="{ on: kind === 'pro' }" @click="kind = 'pro'">专业创作包 {{ packs.length }}</button>
    </div>

    <div v-if="kind === 'free'" class="cats">
      <button v-for="c in cats" :key="c.id" class="cat" :class="{ on: cat === c.id }" @click="cat = c.id">{{ c.name }}</button>
    </div>

    <div v-if="kind === 'free'" class="grid">
      <button v-for="(t, i) in templates" :key="t.id" class="card" @click="pick(t)">
        <div class="cover" :class="t.cat === 'newyear' ? 'ny' : 'g' + ((i % 4) + 1)">
          <span class="tag">{{ t.style }}</span>
          <span class="tone">{{ t.tone }}</span>
        </div>
        <div class="name">{{ t.name }}</div>
        <div class="meta">{{ t.chapters }}段 · {{ t.shots }}镜 · {{ t.duration }}s · {{ t.ratio }}</div>
        <div class="desc">{{ t.desc }}</div>
      </button>
    </div>

    <div v-else class="list">
      <div v-for="p in packs" :key="p.id" class="pro-row" @click="lockedTip(p)">
        <div class="pro-left">
          <div class="pro-name">{{ p.name }} <span class="pro-tag">{{ p.tag }}</span></div>
          <div class="pro-desc">{{ p.desc }}</div>
          <div class="pro-meta">含 {{ p.count }} 套方案</div>
        </div>
        <van-icon name="lock" size="16" color="#c9a35a" />
      </div>
      <div class="tip">专业包 P1 开放（登录后解锁），P0 先用 {{ freeCount }} 套免费模板。</div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { showToast } from 'vant'
import { studio, saveStudio, createWork } from '../../composables/useStudioStore'
import { FILM_TEMPLATES, FILM_PRO_PACKS } from '../../data/film-templates'

const kind = ref('free')
const cat = ref('all')
const packs = FILM_PRO_PACKS
const freeCount = FILM_TEMPLATES.length
const cats = [
  { id: 'all', name: '全部' },
  { id: 'wedding', name: '婚礼' },
  { id: 'newyear', name: '新春' },
]
const templates = computed(() => {
  const q = (studio.query || '').trim()
  return FILM_TEMPLATES.filter((t) => {
    if (cat.value === 'wedding' && t.cat === 'newyear') return false
    if (cat.value === 'newyear' && t.cat !== 'newyear') return false
    if (q && !(t.name + t.style + t.tone + t.desc).includes(q)) return false
    return true
  })
})
function pick(t) {
  createWork(t.id)
  studio.tab = 'editor'
  saveStudio()
  window.scrollTo(0, 0)
}
function lockedTip(p) { showToast({ message: '「' + p.name + '」专业包 P1 开放，先体验免费模板', duration: 1600 }) }
</script>

<style scoped>
.seg { display: flex; gap: 8px; margin-bottom: 12px; }
.seg-btn { flex: 1; border: 1px solid #eddcd4; background: #fff; color: #8a6a5e; font-size: 13px; padding: 9px; border-radius: 10px; }
.seg-btn.on { background: #c8382f; border-color: #c8382f; color: #fff; font-weight: 600; }
.cats { display: flex; gap: 8px; margin-bottom: 10px; }
.cat { border: 1px solid #eddcd4; background: #fff; color: #8a6a5e; font-size: 12px; padding: 6px 14px; border-radius: 999px; }
.cat.on { background: #c8382f; border-color: #c8382f; color: #fff; font-weight: 600; }
.cover.ny { background: linear-gradient(135deg, #f2c98a, #c8382f); }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.card { text-align: left; border: 1px solid #f2e7e2; background: #fff; border-radius: 14px; overflow: hidden; padding: 0 0 10px; }
.cover { height: 72px; display: flex; align-items: flex-start; justify-content: space-between; padding: 6px; }
.cover.g1 { background: linear-gradient(135deg, #f3c9b0, #d97b5c); }
.cover.g2 { background: linear-gradient(135deg, #e8c9c9, #b4626b); }
.cover.g3 { background: linear-gradient(135deg, #cfd8e6, #6f86a8); }
.cover.g4 { background: linear-gradient(135deg, #e5dcc2, #a79365); }
.tag { font-size: 10px; background: rgba(255,255,255,.88); color: #7a4b3d; padding: 2px 7px; border-radius: 8px; }
.tone { font-size: 10px; color: #fff; background: rgba(0,0,0,.18); padding: 2px 7px; border-radius: 8px; }
.name { font-size: 14px; font-weight: 700; color: #3a2b26; padding: 8px 10px 2px; }
.meta { font-size: 11px; color: #a08d85; padding: 0 10px; }
.desc { font-size: 11px; color: #8d7a72; padding: 4px 10px 0; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.list { display: flex; flex-direction: column; gap: 10px; }
.pro-row { display: flex; align-items: center; gap: 10px; background: #fff; border: 1px solid #f2e7e2; border-radius: 12px; padding: 12px 14px; }
.pro-left { flex: 1; min-width: 0; }
.pro-name { font-size: 14px; font-weight: 600; color: #3a2b26; display: flex; align-items: center; gap: 6px; }
.pro-tag { font-size: 10px; background: #fdf3e2; color: #b3832f; padding: 1px 6px; border-radius: 6px; }
.pro-desc { font-size: 12px; color: #8d7a72; margin-top: 4px; line-height: 1.5; }
.pro-meta { font-size: 11px; color: #b3a096; margin-top: 4px; }
.tip { font-size: 11px; color: #a08d85; text-align: center; padding: 10px 0; }
</style>
