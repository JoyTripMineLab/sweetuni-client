<template>
  <div class="wedding-dress-page">
    <!-- ─────────────────────────────────────────── -->
    <!-- ① L2-固定区（初始置顶不滚动，始终可见）     -->
    <!-- ─────────────────────────────────────────── -->
    <div class="nav-hero" :class="{ below: isStuck }">
      <!-- 灰色大图区 -->
      <div class="hero-bg" :style="{ backgroundImage: `url(${heroImg})` }">
        <div class="hero-overlay"></div>

        <!-- 顶部导航：返回 + 搜索栏 -->
        <div class="hero-nav">
          <div class="hero-back" @click="router.back()">
            <van-icon name="arrow-left" />
          </div>
          <div class="hero-search">
            <van-icon name="search" size="14" />
          </div>
          <div class="hero-right"></div>
        </div>

        <!-- 喜铺爆款 + 我的喜册（直接在大图上） -->
        <div class="hero-quick-cards">
          <div class="quick-card" @click="router.push('/market/wedding')">
            <div class="card-text">
              <div class="card-title">喜铺爆款</div>
              <div class="card-sub">商家精选好物</div>
            </div>
          </div>
          <div class="quick-card" @click="router.push('/profile/album')">
            <div class="card-text">
              <div class="card-title">我的喜册</div>
              <div class="card-sub">个人相册收藏</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 功能按钮行 -->
      <div class="hero-action-bar">
        <div class="action-item" @click="showFilter = true">
          <van-icon name="filter-o" />
          <span>风格</span>
        </div>
        <div class="action-item" @click="showSort = true">
          <van-icon name="sort" />
          <span>排序</span>
        </div>
        <div class="action-item" @click="toggleCollect">
          <van-icon :name="collected ? 'star' : 'star-o'" />
          <span>收藏</span>
        </div>
        <div class="action-item" @click="startCompare">
          <van-icon name="records" />
          <span>对比</span>
        </div>
        <div class="action-item action-publish" @click="showPublish = true">
          <van-icon name="plus" />
          <span>发布</span>
        </div>
      </div>
    </div>

    <!-- ─────────────────────────────────────────── -->
    <!-- ② L1-滚动区：初始贴在 L2 下方（正常文档流） -->
    <!-- 吸顶后：固定到页面最顶端，覆盖 L2            -->
    <!-- ─────────────────────────────────────────── -->
    <div class="scroll-container" :class="{ stuck: isStuck }">
      <!-- 标签栏 -->
      <div class="tab-bar">
        <div
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-item"
          :class="{ active: currentTab === tab.key }"
          @click="switchTab(tab.key)"
        >
          {{ tab.label }}
        </div>
        <div class="tab-indicator" :style="indicatorStyle"></div>
      </div>

      <!-- 瀑布流 -->
      <div class="card-grid">
        <div
          v-for="item in filteredItems"
          :key="item.id"
          class="grid-card"
          :class="item.type"
          @click="onCardClick(item)"
        >
          <div v-if="item.type !== 'article'" class="card-badge" @click.stop="onBadgeClick(item)">
            <span v-if="item.type === 'shop'">👑</span>
            <span v-else-if="item.type === 'album'">👤</span>
          </div>
          <div class="grid-card-image">
            <img :src="item.cover" :alt="item.title" loading="lazy" />
          </div>
          <div v-if="item.type === 'article' && item.topic" class="card-article-footer" @click.stop="onTopicClick(item)">
            {{ item.topic }}
          </div>
          <div class="grid-card-title">{{ item.title }}</div>
        </div>
        <div v-if="loadingMore" class="grid-load-more">
          <van-loading type="spinner" size="20px" />
        </div>
        <div v-if="noMore && filteredItems.length" class="grid-no-more">— 没有更多了 —</div>
        <van-empty v-if="!loadingMore && !filteredItems.length && !firstLoad" description="暂无内容" />
      </div>
    </div>

    <!-- 弹窗 -->
    <van-action-sheet v-model:show="showPublish" :actions="publishActions" cancel-text="取消" @select="onPublishSelect" />
    <van-popup v-model:show="showSort" position="bottom">
      <van-picker :columns="sortColumns" @confirm="onSortConfirm" @cancel="showSort = false" />
    </van-popup>
    <van-popup v-model:show="showFilter" position="bottom">
      <van-list>
        <van-list-item clickable @click="filterStyle = ''; showFilter = false">全部风格</van-list-item>
        <van-list-item clickable @click="filterStyle = '简约清新'; showFilter = false">简约清新</van-list-item>
        <van-list-item clickable @click="filterStyle = '中式传统'; showFilter = false">中式传统</van-list-item>
        <van-list-item clickable @click="filterStyle = '欧式奢华'; showFilter = false">欧式奢华</van-list-item>
        <van-list-item clickable @click="filterStyle = '森系浪漫'; showFilter = false">森系浪漫</van-list-item>
      </van-list>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showLoadingToast, closeToast } from 'vant'

const BASE_URL = '/api'
const router = useRouter()

const heroImg = 'https://77ximeng.oss-ap-southeast-1.aliyuncs.com/IMG_20260529_102858.jpg'

// ─── Tab 配置 ───
const tabs = [
  { key: 'all',     label: '全部' },
  { key: 'shop',    label: '喜铺' },
  { key: 'album',   label: '喜册' },
  { key: 'article', label: '喜文' }
]
const currentTab = ref('all')
const firstLoad = ref(true)

// ─── 吸顶逻辑 ───
// 吸顶阈值 = L2总高度的一半
const NAV_H = () => window.innerWidth * (3/4) / 2 + 15
const isStuck = ref(false)

const handleScroll = () => {
  isStuck.value = window.scrollY >= NAV_H()
}

onMounted(() => {
  window.scrollTo(0, 0)
  window.addEventListener('scroll', handleScroll, { passive: true })
  loadItems()
  window.addEventListener('scroll', () => {
    const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 200
    if (nearBottom && !loadingMore.value && !noMore.value) loadItems()
  }, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', handleScroll))

// ─── 指示器动画 ───
const indicatorStyle = computed(() => {
  const idx = tabs.findIndex(t => t.key === currentTab.value)
  return { transform: `translateX(${idx * 100}%)`, width: `${100 / tabs.length}%` }
})

const switchTab = (key) => {
  if (currentTab.value === key) return
  currentTab.value = key
  allItems.value = []
  page.value = 1
  noMore.value = false
  firstLoad.value = true
  loadItems()
}

// ─── 数据 ───
const allItems = ref([])
const page = ref(1)
const limit = ref(60)
const loadingMore = ref(false)
const noMore = ref(false)

const filteredItems = computed(() => {
  if (currentTab.value === 'all') return allItems.value
  return allItems.value.filter(item => item.type === currentTab.value)
})

const loadItems = async () => {
  if (noMore.value || loadingMore.value) return
  loadingMore.value = true
  if (firstLoad.value) showLoadingToast({ message: '加载中...', forbidClick: true, duration: 0 })
  try {
    const typeParam = currentTab.value !== 'all' ? `&type=${currentTab.value}` : ''
    const res = await fetch(`${BASE_URL}/wedding-dress/list?page=${page.value}&limit=${limit.value}${typeParam}`)
    const json = await res.json()
    if (json.code === 0) {
      if (firstLoad.value) {
        allItems.value = json.data.list
        firstLoad.value = false
      } else {
        allItems.value = [...allItems.value, ...json.data.list]
      }
      if (json.data.list.length < limit.value) noMore.value = true
      page.value++
    } else {
      showToast(json.message || '加载失败')
    }
  } catch (e) {
    showToast('网络错误')
  } finally {
    loadingMore.value = false
    closeToast()
  }
}

// ─── 交互 ───
const onCardClick = (item) => {}
const onBadgeClick = (item) => {
  if (item.type === 'shop') router.push('/market/wedding')
  else if (item.type === 'album') router.push('/profile/album')
}
const onTopicClick = (item) => {}

const collected = ref(false)
const showPublish = ref(false)
const showSort = ref(false)
const showFilter = ref(false)

const publishActions = [
  { name: '发布到喜铺', subname: '仅商家账号可见' },
  { name: '发布到喜册', subname: '所有用户可见' },
  { name: '发布到喜文', subname: '关联话题发布' }
]

const onPublishSelect = (action) => { showPublish.value = false; showToast('发布功能待集成') }
const onSortConfirm = () => { showSort.value = false }
const toggleCollect = () => { collected.value = !collected.value }
const startCompare = () => { showToast('对比功能待集成') }

const sortColumns = [
  { text: '默认排序', value: 'default' },
  { text: '最新发布', value: 'newest' },
  { text: '最受欢迎', value: 'popular' }
]
</script>

<style scoped>
/* ─────────────────────────────────────────────── */
/* ① L2-固定区：始终固定在页面最顶端               */
/* ─────────────────────────────────────────────── */
.nav-hero {
  position: fixed; top: 0; left: 0; right: 0;
  z-index: 200;
  background: #fff;
}

.nav-hero.below {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  z-index: 50;
}

.hero-bg {
  width: 100%; aspect-ratio: 4/3;
  background-size: cover; background-position: center top;
  background-repeat: no-repeat;
  position: relative;
}
.hero-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.05) 50%, rgba(0,0,0,0.35) 100%);
}

/* 顶部导航：返回 + 搜索栏 */
.hero-nav {
  position: absolute; top: 0; left: 0; right: 0;
  height: 50px; display: flex; align-items: center;
  padding: 0 12px; z-index: 10;
}
.hero-back, .hero-right { width: 32px; font-size: 18px; color: #fff; cursor: pointer; flex-shrink: 0; }
.hero-search {
  display: flex; align-items: center; justify-content: center;
  background: transparent;
  border: 1.5px solid rgba(255,255,255,0.8);
  border-radius: 8px;
  padding: 6px 10px; margin-left: auto;
  color: rgba(255,255,255,0.9);
  width: 80px; flex-shrink: 0;
}

/* 喜铺爆款+我的喜册 */
.hero-quick-cards {
  position: absolute; bottom: 12px; left: 0; right: 0;
  display: flex; justify-content: center; gap: 32px; padding: 0 12px;
}
.hero-quick-cards .quick-card {
  display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,0.92); backdrop-filter: blur(4px);
  padding: 8px 16px; border-radius: 20px;
  cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.12);
}
.hero-quick-cards .card-text { text-align: center; }
.hero-quick-cards .card-title { font-size: 12px; color: #333; font-weight: 600; margin: 0 0 1px; }
.hero-quick-cards .card-sub { font-size: 10px; color: #999; margin: 0; }

.hero-action-bar {
  display: flex; align-items: center; justify-content: space-around;
  padding: 8px 0; background: #fff;
  border-top: 1px solid #f0e8e5;
  border-bottom: 1px solid #f0e8e5;
}
.action-item {
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  font-size: 10px; color: #666; cursor: pointer; min-width: 48px;
}
.action-publish { color: #e85d75; }

/* ─────────────────────────────────────────────── */
/* ② L1-滚动区：初始在 L2 下方                    */
/* ─────────────────────────────────────────────── */
.scroll-container {
  position: relative;
  top: calc(100vw * 3 / 4 + 40px);
  z-index: 300;
  padding-top: 0;
  background: #faf7f5;
}

/* 吸顶后：L1 固定在页面最顶端，覆盖 L2 */
.scroll-container.stuck {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 100vh;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  z-index: 300;
  padding-top: 0;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

/* ─── 标签栏 ─── */
.tab-bar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex; position: relative; background: #fff;
  border-bottom: 1px solid #f0e8e5;
}
.tab-item {
  flex: 1; text-align: center; padding: 11px 0;
  font-size: 14px; color: #999; cursor: pointer;
  transition: color 0.2s;
}
.tab-item.active { color: #e85d75; font-weight: 600; }
.tab-indicator {
  position: absolute; bottom: 0; left: 0;
  height: 2px; background: #e85d75;
  transition: transform 0.25s ease;
}

/* ─── 瀑布流 ─── */
.card-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 10px 10px 80px;
  background: #faf7f5;
}
.grid-card {
  background: #fff; border-radius: 4px; overflow: hidden;
  cursor: pointer; position: relative;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}
.card-badge {
  position: absolute; top: 5px; right: 5px;
  font-size: 13px; z-index: 2;
  filter: drop-shadow(0 1px 2px rgba(0,0,0,0.2));
}
.grid-card-image { width: 100%; aspect-ratio: 3/4; overflow: hidden; }
.grid-card-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
.card-article-footer {
  padding: 3px 5px; font-size: 9px; color: #fff;
  background: #e85d75; text-align: center;
}
.grid-card-title { padding: 5px 5px 6px; font-size: 10px; color: #333; line-height: 1.4; }
.grid-load-more { grid-column: 1 / -1; text-align: center; padding: 14px; }
.grid-no-more { grid-column: 1 / -1; text-align: center; padding: 14px; color: #ccc; font-size: 11px; }
</style>