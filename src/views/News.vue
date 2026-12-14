<script setup>
/**
 * News.vue · 喜讯(喜事头条)
 * 2026-07-06 未央接入 /api/joy-events?is_featured=1
 * 原 mock 数据保留作为 fallback,API 失败时降级显示
 */
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import api, { unwrapData } from '../api'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
// ============================================================
// 数据源:精选喜事 → 喜事头条
// ============================================================
const articles = ref([])
const loading = ref(false)
const loadError = ref(false)

const JOY_TYPE_EMOJI = {
  engagement: '💍', wedding: '💒', proposal: '💝',
  anniversary: '🎂', pregnancy: '🤰', birth: '👶',
  full_moon: '🌕', one_year_old: '🎈', moving: '🏠',
  renovation: '🔨', graduation: '🎓', exam_pass: '✅'
}
const JOY_TYPE_TAG = {
  engagement: '订婚', wedding: '婚礼', proposal: '求婚',
  anniversary: '纪念日', pregnancy: '怀孕', birth: '新生儿',
  full_moon: '满月', one_year_old: '周岁', moving: '乔迁',
  renovation: '装修', graduation: '毕业', exam_pass: '通过'
}

const fetchNews = async () => {
  loading.value = true
  loadError.value = false
  try {
    // 取精选喜事(sort=featured)作为喜事头条
    // 后端 SQL: sort=featured 时 AND is_featured=1 ORDER BY featured_at DESC
    const data = await unwrapData(api.get('/joy-events', {
      params: { page: 1, limit: 20, sort: 'featured' }
    }))
    const list = (data?.list || []).map(j => ({
      id: j.id,
      title: j.title || '一段喜事',
      summary: j.content || '',
      cover: JOY_TYPE_EMOJI[j.joy_type] || '✨',
      tag: JOY_TYPE_TAG[j.joy_type] || '喜事',
      published_at: j.created_at?.slice(0, 10) || '',
      views: j.view_count || 0,
      hot: (j.like_count || 0) > 30,
      joy_type: j.joy_type,
      city: j.location_city
    }))
    articles.value = list
  } catch (e) {
    loadError.value = true
    // 静默降级:用 fallback mock
    articles.value = FALLBACK_ARTICLES
  } finally {
    loading.value = false
  }
}

// Fallback(API 失败时使用,保持页面不空白)
const FALLBACK_ARTICLES = [
  { id: 'f1', title: '520 世界告白日 · 南阳集体婚礼仪式圆满礼成', summary: '50 对新人在南阳府衙共结连理，三书六礼、明制汉婚全程还原。', cover: '💒', tag: '集体婚礼', published_at: '2026-05-20', views: 12893, hot: true },
  { id: 'f2', title: '「凤冠霞帔 · 三书六礼」现代传承指南', summary: '传统婚俗不是博物馆陈列,而是可以过日子的仪式。', cover: '👘', tag: '传统喜事', published_at: '2026-06-08', views: 8921 },
  { id: 'f3', title: '端午甜蜜告白夜 · 全城联动活动正式开启', summary: '端午前夕,520.baby 联合 10 城商家推出告白气球/玫瑰花束/喜糖礼包。', cover: '🎏', tag: '城市联动', published_at: '2026-06-18', views: 5621, hot: true },
  { id: 'f4', title: '甜蜜联盟商家入驻指南:3 步开店,7 天接通订单', summary: '南阳、深圳、郑州已开通入驻通道。注册 → 审核 → 上架,最快当天通过。', cover: '🏪', tag: '商家必读', published_at: '2026-06-15', views: 4302 }
]

// ============================================================
// 标签筛选
// ============================================================
const activeTag = ref('全部')

const tags = computed(() => {
  const tagSet = new Set(['全部'])
  articles.value.forEach(a => { if (a.tag) tagSet.add(a.tag) })
  return Array.from(tagSet).slice(0, 10)
})

const filtered = computed(() => {
  if (activeTag.value === '全部') return articles.value
  return articles.value.filter(a => a.tag === activeTag.value)
})

function setTag(tag) {
  activeTag.value = tag
}

function formatNum(n) {
  if (!n) return '0'
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return String(n)
}

function readArticle(a) {
  showToast({ message: `正在打开《${a.title}》`, duration: 1500 })
}

onMounted(() => {
  document.title = '喜讯 · 甜蜜联盟'
  fetchNews()
})
</script>

<template>
  <div class="news-page">
    <van-nav-bar title="喜讯 · 喜事头条" left-arrow @click-left="safeBack(router)" />

    <!-- 标签栏 -->
    <div class="tag-bar">
      <span
        v-for="t in tags" :key="t"
        class="tag-item"
        :class="{ active: activeTag === t }"
        @click="setTag(t)"
      >{{ t }}</span>
    </div>

    <!-- 加载中骨架 -->
    <div v-if="loading" class="loading-wrap">
      <van-loading size="24px" color="#e85d75" vertical>加载喜事头条...</van-loading>
    </div>

    <!-- 头条推荐 -->
    <div v-else-if="filtered.length > 0 && activeTag === '全部'" class="hero-card">
      <div class="hero-cover">{{ filtered[0].cover }}</div>
      <div class="hero-info">
        <span class="hero-badge" v-if="filtered[0].hot">🔥 头条</span>
        <div class="hero-title">{{ filtered[0].title }}</div>
        <div class="hero-meta">
          {{ filtered[0].published_at }} · {{ formatNum(filtered[0].views) }} 阅读
          <span v-if="filtered[0].city" class="city-tag">📍 {{ filtered[0].city }}</span>
        </div>
      </div>
    </div>

    <!-- 资讯列表 -->
    <div v-if="!loading" class="article-list">
      <div
        v-for="a in (activeTag === '全部' ? filtered.slice(1) : filtered)" :key="a.id"
        class="article-card"
        @click="readArticle(a)"
      >
        <div class="article-cover">{{ a.cover }}</div>
        <div class="article-info">
          <div class="article-title">
            <span v-if="a.hot" class="hot-dot">🔥</span>
            {{ a.title }}
          </div>
          <div class="article-summary">{{ a.summary }}</div>
          <div class="article-meta">
            <span class="tag-chip">{{ a.tag }}</span>
            <span>{{ a.published_at }} · {{ formatNum(a.views) }} 阅读</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && filtered.length === 0" class="empty">
      <div style="font-size: 48px; opacity: 0.4;">📰</div>
      <div>暂无相关喜讯</div>
    </div>
  </div>
</template>

<style scoped>
.news-page { background: #fafafa; min-height: 100vh; padding-bottom: 20px; }
.tag-bar {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: white;
  overflow-x: auto;
  border-bottom: 1px solid #f0f0f0;
}
.tag-item {
  padding: 6px 14px;
  border-radius: 16px;
  font-size: 13px;
  color: #888;
  background: #f5f5f5;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
}
.tag-item.active {
  background: linear-gradient(135deg, #e8477c, #c2185b);
  color: white;
}
.hero-card {
  margin: 16px;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(232,71,124,0.1);
}
.hero-cover {
  font-size: 96px;
  text-align: center;
  padding: 40px 20px 20px;
  background: linear-gradient(135deg, #fce4ec, #fff3e0);
}
.hero-info { padding: 16px; }
.hero-badge {
  display: inline-block;
  background: #ff4757;
  color: white;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  margin-bottom: 8px;
}
.hero-title {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 8px;
}
.hero-meta {
  font-size: 12px;
  color: #999;
  display: flex;
  align-items: center;
  gap: 8px;
}
.city-tag { color: #e85d75; }
.article-list { padding: 0 16px; }
.article-card {
  display: flex;
  background: white;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 10px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  cursor: pointer;
}
.article-cover {
  font-size: 56px;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: linear-gradient(135deg, #fce4ec, #fff);
  border-radius: 8px;
  margin-right: 12px;
}
.article-info { flex: 1; min-width: 0; }
.article-title {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.hot-dot { margin-right: 4px; }
.article-summary {
  font-size: 12px;
  color: #888;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin-bottom: 6px;
}
.article-meta {
  font-size: 11px;
  color: #aaa;
  display: flex;
  align-items: center;
  gap: 8px;
}
.tag-chip {
  background: #fce4ec;
  color: #c2185b;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 10px;
}
.empty { text-align: center; padding: 80px 20px; color: #aaa; }
.loading-wrap {
  padding: 60px 20px;
  text-align: center;
}
</style>