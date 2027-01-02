<!-- 喜事片场 · 作品库（草稿 / 待完善 / 已定稿 / 已发布） -->
<template>
  <div class="works">
    <div class="filter">
      <button class="f-btn" :class="{ on: status === '全部' }" @click="status = '全部'">全部</button>
      <button v-for="s in statuses" :key="s" class="f-btn" :class="{ on: status === s }" @click="status = s">{{ s }}</button>
    </div>

    <div v-if="list.length" class="list">
      <div v-for="w in list" :key="w.id" class="row">
        <div class="row-main" @click="open(w)">
          <div class="r-title">{{ w.title }}</div>
          <div class="r-meta">{{ w.templateName }} · {{ w.duration }}s · {{ w.ratio }} · {{ w.chapters }}段{{ w.shots }}镜</div>
          <div class="r-meta2">更新于 {{ fmt(w.updatedAt) }} · {{ w.versions.length }} 个版本</div>
        </div>
        <div class="row-side">
          <span class="status" :class="'s-' + statusKey(w.status)">{{ w.status }}</span>
          <button class="mini" @click="copy(w)">复制</button>
          <button class="mini danger" @click="del(w)">删除</button>
        </div>
      </div>
    </div>
    <div v-else class="empty">这个状态下还没有作品。</div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { showToast } from 'vant'
import { studio, removeWork, promptOf, saveStudio } from '../../composables/useStudioStore'
import { FILM_WORK_STATUS } from '../../data/film-libraries'

const status = ref('全部')
const statuses = FILM_WORK_STATUS

const list = computed(() => {
  const q = (studio.query || '').trim()
  return studio.works.filter((w) => {
    if (status.value !== '全部' && w.status !== status.value) return false
    if (q && !(w.title + w.templateName).includes(q)) return false
    return true
  })
})

function statusKey(s) {
  return { 草稿: 'draft', 待完善: 'todo', 已定稿: 'done', 已发布: 'pub' }[s] || 'draft'
}
function fmt(iso) {
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return d.getMonth() + 1 + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}
function open(w) {
  studio.currentId = w.id
  studio.tab = 'editor'
  saveStudio()
  window.scrollTo(0, 0)
}
async function copy(w) {
  const text = promptOf(w)
  try {
    await navigator.clipboard.writeText(text)
    showToast({ message: '提示词已复制', duration: 1400 })
  } catch (e) {
    showToast({ message: '复制失败，请进编辑器手动复制', duration: 1600 })
  }
}
function del(w) {
  removeWork(w.id)
  showToast({ message: '已删除', duration: 1200 })
}
</script>

<style scoped>
.filter { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px; }
.f-btn { flex: 0 0 auto; border: 1px solid #eddcd4; background: #fff; color: #8a6a5e; font-size: 12px; padding: 6px 12px; border-radius: 14px; }
.f-btn.on { background: #c8382f; border-color: #c8382f; color: #fff; }
.list { display: flex; flex-direction: column; gap: 10px; }
.row { background: #fff; border: 1px solid #f2e7e2; border-radius: 12px; padding: 12px; display: flex; gap: 10px; align-items: flex-start; }
.row-main { flex: 1; min-width: 0; }
.r-title { font-size: 14px; font-weight: 700; color: #3a2b26; }
.r-meta { font-size: 11px; color: #a08d85; margin-top: 4px; }
.r-meta2 { font-size: 11px; color: #b9a79e; margin-top: 3px; }
.row-side { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.status { font-size: 10px; padding: 2px 7px; border-radius: 8px; }
.status.s-draft { background: #f2f2f2; color: #888; }
.status.s-todo { background: #fdf3e2; color: #b3832f; }
.status.s-done { background: #e8f5ea; color: #3f8f4f; }
.status.s-pub { background: #fde8e6; color: #c8382f; }
.mini { border: 1px solid #eddcd4; background: #fff; color: #7a5a4e; font-size: 11px; padding: 4px 9px; border-radius: 8px; }
.mini.danger { color: #c8382f; border-color: #f4d6d2; }
.empty { font-size: 12px; color: #a08d85; background: #fff; border: 1px dashed #ecdcd4; border-radius: 12px; padding: 22px; text-align: center; }
</style>
