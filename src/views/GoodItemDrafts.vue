<!-- 好物草稿箱(沐燊 7/12 22:05 优先级 D · 2026-09-23 改造为后端持久化) -->
<!-- 从后端 /api/good-items/drafts/list 拉取 · 点击恢复跳 publish,publish 端按 ?restore=<id> 拉草稿详情 -->
<template>
  <div class="gi-drafts-page">
    <div class="gi-d-top">
      <div class="gi-d-back" @click="safeBack(router)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </div>
      <div class="gi-d-title">草稿箱</div>
      <div v-if="drafts.length > 0" class="gi-d-clear-all" @click="onClearAll">清空</div>
      <div v-else class="gi-d-clear-all"></div>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && drafts.length === 0" class="gi-d-empty">
      <div class="gi-d-empty-icon">📭</div>
      <div class="gi-d-empty-text">还没有草稿</div>
      <div class="gi-d-empty-sub">好物发布时点击底部"草稿"自动保存</div>
    </div>

    <!-- 加载中 -->
    <div v-else-if="loading" class="gi-d-loading">
      <div class="gi-d-loading-icon">⏳</div>
      <div class="gi-d-loading-text">加载草稿中…</div>
    </div>

    <!-- 草稿列表 -->
    <div v-else class="gi-d-list">
      <div
        v-for="d in drafts"
        :key="d.id"
        class="gi-d-card"
        @click="onRestore(d)"
      >
        <div class="gi-d-card-imgs">
          <img v-for="(img, i) in d.previewImgs" :key="i" :src="img" alt="草稿预览图" />
          <div v-if="d.previewImgs.length === 0" class="gi-d-no-img">无图</div>
        </div>
        <div class="gi-d-card-body">
          <div class="gi-d-card-title">{{ d.title || '无标题' }}</div>
          <div class="gi-d-card-excerpt">{{ d.excerpt || '无正文' }}</div>
          <div class="gi-d-card-meta">
            <span class="gi-d-card-tag">{{ d.categoryName }}</span>
            <span class="gi-d-card-time">{{ d.timeText }}</span>
          </div>
        </div>
        <div class="gi-d-card-del" @click.stop="onDelete(d)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { safeBack } from '../utils/safeStorage'
import { goodItemsApi } from '../api'

const router = useRouter()
const drafts = ref([])
const loading = ref(false)

const catMap = {
  wedding: '婚庆好物',
  outfit: '穿搭',
  guide: '攻略',
  honeymoon: '蜜月',
  scene: '现场',
  other: '其他'
}

function timeAgo(ts) {
  if (!ts) return ''
  const t = new Date(ts).getTime()
  if (isNaN(t)) return ''
  const now = Date.now()
  const diff = Math.floor((now - t) / 1000)
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`
  if (diff < 604800) return `${Math.floor(diff / 86400)} 天前`
  return new Date(t).toLocaleDateString('zh-CN')
}

async function loadDrafts() {
  loading.value = true
  try {
    const res = await goodItemsApi.drafts()
    const list = (res.data || []).map(d => {
      const imgs = (d.images || []).filter(Boolean)
      return {
        id: d.id,
        title: d.title,
        excerpt: (d.content || '').slice(0, 50),
        previewImgs: imgs.slice(0, 3),
        imageCount: imgs.length,
        categoryName: catMap[d.category_code] || '好物',
        timeText: timeAgo(d.updated_at || d.created_at)
      }
    })
    drafts.value = list
  } catch (err) {
    console.error('[drafts load]', err)
    showToast(err.message || '加载草稿失败')
  } finally {
    loading.value = false
  }
}

function onRestore(d) {
  // 把草稿 ID 放进 query,publish 端 mount 时按 API 拉详情
  router.push(`/good-item-publish?restore=${d.id}`)
}

async function onDelete(d) {
  try {
    await showConfirmDialog({ title: '删除草稿', message: '确定要删除这条草稿吗?' })
    await goodItemsApi.deleteDraft(d.id)
    drafts.value = drafts.value.filter(x => x.id !== d.id)
    showToast('已删除')
  } catch (err) {
    if (err) console.error('[draft delete]', err)
  }
}

async function onClearAll() {
  try {
    await showConfirmDialog({ title: '清空草稿箱', message: `将删除所有 ${drafts.value.length} 条草稿,确定吗?` })
    await Promise.all(drafts.value.map(d => goodItemsApi.deleteDraft(d.id)))
    drafts.value = []
    showToast('已清空')
  } catch (err) {
    if (err) console.error('[drafts clear]', err)
  }
}

onMounted(() => {
  loadDrafts()
})
</script>

<style scoped>
.gi-drafts-page {
  min-height: 100vh;
  background: #f5f5f5;
  font-family: 'Noto Sans SC', -apple-system, sans-serif;
}

.gi-d-top {
  position: sticky;
  top: 0;
  z-index: 50;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background: #fff;
  border-bottom: 0.5px solid #eee;
}
.gi-d-back {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
  cursor: pointer;
}
.gi-d-back:active { background: #f5f5f5; }
.gi-d-back svg { width: 22px; height: 22px; color: #333; }
.gi-d-title { font-size: 17px; font-weight: 600; color: #333; }
.gi-d-clear-all { font-size: 14px; color: #E91E63; cursor: pointer; min-width: 36px; text-align: right; }

.gi-d-empty {
  text-align: center;
  padding: 80px 32px;
  color: #aaa;
}
.gi-d-empty-icon { font-size: 64px; margin-bottom: 16px; }
.gi-d-empty-text { font-size: 16px; color: #777; margin-bottom: 8px; }
.gi-d-empty-sub { font-size: 13px; color: #aaa; }

.gi-d-loading {
  text-align: center;
  padding: 80px 32px;
  color: #aaa;
}
.gi-d-loading-icon { font-size: 48px; margin-bottom: 12px; }
.gi-d-loading-text { font-size: 14px; }

.gi-d-list {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.gi-d-card {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  cursor: pointer;
  transition: transform 0.15s;
}
.gi-d-card:active { transform: scale(0.98); }
.gi-d-card-imgs {
  display: flex;
  gap: 4px;
  width: 120px;
  flex-shrink: 0;
}
.gi-d-card-imgs img {
  width: 56px;
  height: 56px;
  border-radius: 6px;
  object-fit: cover;
}
.gi-d-no-img {
  width: 100%;
  height: 56px;
  background: #f5f5f5;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #aaa;
  font-size: 11px;
}
.gi-d-card-body { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; }
.gi-d-card-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  line-height: 20px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.gi-d-card-excerpt {
  font-size: 12px;
  color: #999;
  line-height: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.gi-d-card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
}
.gi-d-card-tag {
  background: #FFF3E0;
  color: #E65100;
  padding: 1px 8px;
  border-radius: 8px;
  font-size: 10px;
}
.gi-d-card-time { font-size: 10px; color: #aaa; }
.gi-d-card-del {
  width: 32px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.gi-d-card-del svg { width: 18px; height: 18px; color: #ccc; }
.gi-d-card-del:active svg { color: #E91E63; }
</style>