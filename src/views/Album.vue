<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
// 我的喜册（收藏夹 · localStorage 持久化）
const items = ref([])
const activeFilter = ref('全部')
const filters = ['全部', '喜帖', '婚纱', '喜事', '商家']

function load() {
  const saved = JSON.parse(localStorage.getItem('my_album') || '[]')
  // 如果空，给一些示例数据让用户看到效果
  if (saved.length === 0) {
    items.value = [
      {
        id: 'demo-1',
        type: '喜帖',
        title: '张伟 & 李娜 婚礼邀请函',
        cover: '💌',
        saved_at: '2026-06-15',
        data: { date: '2026-08-08', venue: '南阳府衙' }
      },
      {
        id: 'demo-2',
        type: '婚纱',
        title: '锦绣嫁衣·凤冠霞帔',
        cover: '👘',
        saved_at: '2026-06-12',
        data: { price: 8888, shop: '锦绣嫁衣工坊' }
      },
      {
        id: 'demo-3',
        type: '喜事',
        title: '南阳首届集体婚礼仪式',
        cover: '💒',
        saved_at: '2026-05-20',
        data: { date: '2026-05-20' }
      }
    ]
  } else {
    items.value = saved
  }
}

const filtered = ref(items.value)

function setFilter(f) {
  activeFilter.value = f
  if (f === '全部') filtered.value = items.value
  else filtered.value = items.value.filter(i => i.type === f)
}

function open(item) {
  showToast({ message: `正在打开 ${item.title}`, duration: 1500 })
}

function remove(item) {
  if (!confirm(`从喜册移除《${item.title}》？`)) return
  items.value = items.value.filter(i => i.id !== item.id)
  filtered.value = filtered.value.filter(i => i.id !== item.id)
  // 同步到 localStorage
  const real = items.value.filter(i => !i.id.startsWith('demo-'))
  localStorage.setItem('my_album', JSON.stringify(real))
  showToast({ message: '已从喜册移除', duration: 1500 })
}

function clearAll() {
  if (!confirm('清空所有喜册内容？此操作不可恢复。')) return
  items.value = []
  filtered.value = []
  localStorage.removeItem('my_album')
  showToast({ message: '喜册已清空', duration: 1500 })
}

onMounted(() => {
  document.title = '我的喜册 · 甜蜜联盟'
  load()
  filtered.value = items.value
})
</script>

<template>
  <div class="album-page">
    <van-nav-bar title="我的喜册" left-arrow @click-left="safeBack(router)">
      <template #right>
        <span v-if="items.length" @click="clearAll" style="font-size: 13px; color: #999;">清空</span>
      </template>
    </van-nav-bar>

    <!-- 头部 -->
    <div class="album-header">
      <div class="album-cover">📒</div>
      <div class="album-info">
        <div class="album-title">我的喜事收藏</div>
        <div class="album-stats">{{ items.length }} 件喜事 · {{ items.filter(i => i.type === '喜帖').length }} 张喜帖</div>
      </div>
    </div>

    <!-- 过滤栏 -->
    <div class="filter-bar">
      <span v-for="f in filters" :key="f"
        class="filter-chip"
        :class="{ active: activeFilter === f }"
        @click="setFilter(f)">{{ f }}</span>
    </div>

    <!-- 喜册网格 -->
    <div v-if="filtered.length === 0" class="empty">
      <div class="empty-icon">📭</div>
      <div class="empty-text">还没有收藏的喜事</div>
      <div class="empty-hint">在浏览喜帖、婚纱、商家时点击 ❤️ 收藏</div>
    </div>
    <div v-else class="album-grid">
      <div v-for="item in filtered" :key="item.id" class="album-card">
        <div class="album-card-cover" @click="open(item)">
          <div class="album-card-emoji">{{ item.cover }}</div>
          <span class="album-type-tag">{{ item.type }}</span>
        </div>
        <div class="album-card-info">
          <div class="album-card-title" @click="open(item)">{{ item.title }}</div>
          <div class="album-card-meta">
            <span>{{ item.saved_at }}</span>
            <span class="remove-link" @click="remove(item)">移除</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 收藏入口提示 -->
    <div class="tip-card">
      <div style="font-size: 32px;">💡</div>
      <div style="font-size: 13px; color: #666; margin-top: 8px; line-height: 1.6;">
        看到喜欢的喜帖 / 婚纱 / 喜事 / 商家，<br>
        在详情页点击 ❤️ 即可收入喜册。
      </div>
    </div>
  </div>
</template>

<style scoped>
.album-page { background: #fafafa; min-height: 100vh; padding-bottom: 20px; }

.album-header {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #fce4ec, #fff8e7);
  padding: 24px 16px;
}
.album-cover { font-size: 60px; margin-right: 16px; }
.album-title { font-size: 18px; font-weight: 700; }
.album-stats { font-size: 12px; color: #888; margin-top: 4px; }

.filter-bar {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: white;
  overflow-x: auto;
}
.filter-chip {
  padding: 5px 14px;
  border-radius: 14px;
  font-size: 12px;
  color: #888;
  background: #f5f5f5;
  white-space: nowrap;
  flex-shrink: 0;
}
.filter-chip.active { background: #c2185b; color: white; }

.album-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 16px;
}
.album-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}
.album-card-cover {
  position: relative;
  height: 110px;
  background: linear-gradient(135deg, #fce4ec, #fff8e7);
  display: flex;
  align-items: center;
  justify-content: center;
}
.album-card-emoji { font-size: 56px; }
.album-type-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  font-size: 10px;
  background: rgba(255,255,255,0.9);
  color: #c2185b;
  padding: 2px 6px;
  border-radius: 3px;
}
.album-card-info { padding: 10px; }
.album-card-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  margin-bottom: 4px;
}
.album-card-meta {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #999;
}
.remove-link { color: #f44336; }

.empty {
  text-align: center;
  padding: 80px 20px;
  color: #aaa;
}
.empty-icon { font-size: 64px; opacity: 0.4; margin-bottom: 12px; }
.empty-text { font-size: 15px; margin-bottom: 4px; }
.empty-hint { font-size: 12px; }

.tip-card {
  margin: 16px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
}
</style>