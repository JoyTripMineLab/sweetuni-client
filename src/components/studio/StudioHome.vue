<!-- 喜事片场 · 创作首页（Hero + 地域精选 + 常用模板 + 最近编辑） -->
<template>
  <div class="home">
    <section class="hero">
      <div class="hero-tag">AI 喜帖视频 · 婚礼大屏 · 新春喜庆短片</div>
      <h1>把你们的喜事，写成一支片。</h1>
      <p>{{ freeCount }} 套免费模板 · 免登录直接体验。选模板 → 调段数镜数 → 一键复制提示词，去视频模型出片。</p>
      <div class="hero-actions">
        <button class="btn primary" @click="startBlank">开始创作</button>
        <button class="btn ghost" @click="go('templates')">逛模板</button>
      </div>
      <div class="hero-note">作品暂存在本机浏览器，刷新不丢；换设备前请复制提示词。</div>
    </section>

    <section class="block">
      <div class="block-head">
        <h2>继续创作</h2>
        <button class="link" @click="go('works')">全部作品 ›</button>
      </div>
      <div v-if="recent.length" class="recent">
        <button v-for="w in recent" :key="w.id" class="recent-card" @click="open(w)">
          <span class="rc-title">{{ w.title }}</span>
          <span class="rc-meta">{{ w.duration }}s · {{ w.ratio }} · {{ w.chapters }}段{{ w.shots }}镜 · {{ w.status }}</span>
        </button>
      </div>
      <div v-else class="empty">还没有作品。选一套模板，两分钟出一版提示词。</div>
    </section>

    <section class="block">
      <div class="block-head">
        <h2>精选模板</h2>
        <button class="link" @click="go('templates')">{{ freeCount }} 套免费模板 ›</button>
      </div>
      <div class="feature-grid">
        <button v-for="t in featured" :key="t.id" class="feature-card" @click="pick(t)">
          <div class="fc-cover" :class="'g' + ((idxOf(t) % 4) + 1)">
            <span class="fc-style">{{ t.style }}</span>
          </div>
          <div class="fc-name">{{ t.name }}</div>
          <div class="fc-meta">{{ t.chapters }}段 · {{ t.shots }}镜 · {{ t.duration }}s · {{ t.ratio }}</div>
          <div class="fc-desc">{{ t.desc }}</div>
        </button>
      </div>
    </section>

    <section class="block">
      <div class="block-head"><h2>常用模板</h2></div>
      <div class="quick-list">
        <button v-for="t in quick" :key="t.id" class="quick-row" @click="pick(t)">
          <div class="qr-left">
            <div class="qr-name">{{ t.name }}</div>
            <div class="qr-meta">{{ t.chapters }}段 · {{ t.shots }}镜 · {{ t.style }} · {{ t.tone }}</div>
          </div>
          <van-icon name="arrow" size="14" color="#c9b3aa" />
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { studio, createWork, saveStudio } from '../../composables/useStudioStore'
import { FILM_TEMPLATES } from '../../data/film-templates'

const freeCount = computed(() => FILM_TEMPLATES.length)
const featured = computed(() => {
  const w = FILM_TEMPLATES.filter((t) => t.cat !== 'newyear').slice(0, 2)
  const n = FILM_TEMPLATES.filter((t) => t.cat === 'newyear').slice(0, 2)
  return w.concat(n)
})
const quick = computed(() => {
  const q = (studio.query || '').trim()
  const list = q ? FILM_TEMPLATES.filter((t) => (t.name + t.style + t.tone + t.desc).includes(q)) : FILM_TEMPLATES
  return list.slice(0, 8)
})
const recent = computed(() => studio.works.slice(0, 3))

function idxOf(t) { return FILM_TEMPLATES.findIndex((x) => x.id === t.id) }
function go(tab) { studio.tab = tab; saveStudio(); window.scrollTo(0, 0) }
function pick(t) { const w = createWork(t.id); studio.tab = 'editor'; saveStudio(); return w }
function open(w) { studio.currentId = w.id; studio.tab = 'editor'; saveStudio(); window.scrollTo(0, 0) }
function startBlank() { createWork(FILM_TEMPLATES[0].id); studio.tab = 'editor'; saveStudio() }
</script>

<style scoped>
.hero { background: linear-gradient(160deg, #b8322b 0%, #d4623f 55%, #e2a06a 100%); color: #fff; border-radius: 16px; padding: 22px 18px 18px; }
.hero-tag { font-size: 12px; opacity: .9; letter-spacing: .5px; }
.hero h1 { font-size: 21px; line-height: 1.35; margin: 8px 0 8px; font-weight: 800; }
.hero p { font-size: 13px; line-height: 1.6; opacity: .94; }
.hero-actions { display: flex; gap: 10px; margin-top: 16px; }
.btn { border: none; border-radius: 10px; padding: 10px 18px; font-size: 14px; font-weight: 600; }
.btn.primary { background: #fff; color: #b8322b; }
.btn.ghost { background: rgba(255,255,255,.18); color: #fff; border: 1px solid rgba(255,255,255,.5); }
.hero-note { font-size: 11px; opacity: .82; margin-top: 12px; }
.block { margin-top: 20px; }
.block-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.block-head h2 { font-size: 15px; color: #3a2b26; }
.link { border: none; background: none; color: #b8322b; font-size: 12px; }
.recent { display: flex; flex-direction: column; gap: 8px; }
.recent-card { text-align: left; border: 1px solid #f0e3dd; background: #fff; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 4px; }
.rc-title { font-size: 14px; color: #3a2b26; font-weight: 600; }
.rc-meta { font-size: 11px; color: #9c857b; }
.empty { font-size: 12px; color: #a08d85; background: #fff; border: 1px dashed #ecdcd4; border-radius: 12px; padding: 18px; text-align: center; }
.feature-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.feature-card { text-align: left; border: none; background: #fff; border-radius: 14px; overflow: hidden; padding: 0 0 10px; border: 1px solid #f2e7e2; }
.fc-cover { height: 76px; position: relative; display: flex; align-items: flex-start; justify-content: flex-end; padding: 6px; }
.fc-cover.g1 { background: linear-gradient(135deg, #f3c9b0, #d97b5c); }
.fc-cover.g2 { background: linear-gradient(135deg, #e8c9c9, #b4626b); }
.fc-cover.g3 { background: linear-gradient(135deg, #cfd8e6, #6f86a8); }
.fc-cover.g4 { background: linear-gradient(135deg, #e5dcc2, #a79365); }
.fc-style { font-size: 10px; background: rgba(255,255,255,.85); color: #7a4b3d; padding: 2px 7px; border-radius: 8px; }
.fc-name { font-size: 14px; font-weight: 700; color: #3a2b26; padding: 8px 10px 2px; }
.fc-meta { font-size: 11px; color: #a08d85; padding: 0 10px; }
.fc-desc { font-size: 11px; color: #8d7a72; padding: 4px 10px 0; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.quick-list { background: #fff; border-radius: 12px; border: 1px solid #f2e7e2; overflow: hidden; }
.quick-row { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; background: none; border: none; padding: 12px 14px; border-bottom: 1px solid #f6eeea; text-align: left; }
.quick-row:last-child { border-bottom: none; }
.qr-name { font-size: 14px; color: #3a2b26; font-weight: 600; }
.qr-meta { font-size: 11px; color: #a08d85; margin-top: 3px; }
</style>
