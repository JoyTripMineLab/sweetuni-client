<!--
  WeddingDress.vue · 挑喜服页面(7/10 08:46 4 容器精确实现)

  来源:沐燊 7/10 08:46 重新发的原型 `6a4f86b4bf8c467cd32ede03_wedding-dress.html`
  (这个原型最早是 7/9 20:08 沐燊发的,我 7/9 20:08 做的 4 容器版本是粗糙实现)

  沐燊 7/10 08:31 "3D 堆叠覆盖"描述 = 8:46 原型架构
  沐燊 7/10 08:46 重发原型 = 精确实现这个架构

  4 容器精确架构:
    1. Banner (Fixed Layer, 底层, z:1, transform: translateZ(-30px))
    2. Toolbar (Fixed Layer, 底层, z:1, transform: translateZ(-15px))
    3. Tabs (Sticky inside scroll-container, z:3)
    4. Waterfall (inside scroll-container, z:2)

  关键创新:
    - scroll-container 是 fixed 浮层(自己滚,不是 body 滚)
    - scroll-container pointer-events: none,让点击穿透到下层 fixed banner+toolbar
    - spacer 高度 = banner + toolbar,pointer-events: none 透明占位
    - tabs+waterfall pointer-events: auto,接事件
    - 3D translateZ 动态变化(scroll 0→spacer 时 scroll-container Z 从 20 涨到 45)
    - banner opacity 渐变(scroll 0→spacer 时 1→0.5)

  06:39 dp 尺寸数据(banner 274.67 + toolbar 40,7/10 07:13 修正后沐燊接受)
  7/10 07:17 3 列瀑布流 + 纯图(不配文字)
  7/10 07:43 双卡片小型(80px 高,标题+副标题,色块非胶囊)
-->
<template>
  <div class="wedding-dress-page">

    <!-- ========== Fixed Layer: Banner + Toolbar (底层, z:1, 不滚动) ========== -->

    <!-- Container 1: Banner -->
    <div id="banner-container">
      <!-- 6 张中式婚礼 banner 轮播（Seedream 5.0 Pro 生成 7/10 16:18） -->
      <div id="banner-bg" ref="bannerBgRef">
        <div
          v-for="(banner, idx) in bannerImages"
          :key="idx"
          class="banner-slide"
          :class="{ active: currentBanner === idx }"
          :style="{ backgroundImage: `url(${banner})` }"
        ></div>
      </div>
      <!-- 轮播指示点 -->
      <div class="banner-dots">
        <span
          v-for="(_, idx) in bannerImages"
          :key="idx"
          class="banner-dot"
          :class="{ active: currentBanner === idx }"
        ></span>
      </div>
      <div id="banner-gradient-mask"></div>
      <div id="banner-nav">
        <button id="btn-back" type="button" @click="handleBack">
          <van-icon name="arrow-left" size="20" />
        </button>
        <div id="search-bar" @click="handleSearch">
          <van-icon name="search" size="14" />
          <span>搜索婚纱、日常、亲子、旅拍等...</span>
        </div>
      </div>
      <div id="banner-cards">
        <button class="banner-card card-hot" @click="handleCardHot">
          <div class="card-title">精选喜铺</div>
          <div class="card-desc">联盟精选喜铺</div>
          <span class="card-arrow">›</span>
        </button>
        <button class="banner-card card-album" @click="handleCardAlbum">
          <div class="card-title">头条爱人</div>
          <div class="card-desc">头条情侣竞选</div>
          <span class="card-arrow">›</span>
        </button>
      </div>
    </div>

    <!-- Container 2: Action Toolbar (Fixed Layer) -->
    <div id="toolbar-container">
      <button class="toolbar-btn" @click="openStyle">
        <van-icon name="filter-o" size="16" />
        <span>风格</span>
      </button>
      <button class="toolbar-btn" @click="openSort">
        <van-icon name="sort" size="16" />
        <span>排序</span>
      </button>
      <button
        class="toolbar-btn"
        :class="{ active: collected }"
        @click="toggleCollect"
      >
        <van-icon :name="collected ? 'star' : 'star-o'" size="16" />
        <span>收藏</span>
      </button>
      <button class="toolbar-btn" @click="startCompare">
        <van-icon name="records" size="16" />
        <span>对比</span>
      </button>
      <button class="toolbar-btn" @click="openPublish">
        <van-icon name="plus" size="16" />
        <span>发布</span>
      </button>
    </div>

    <!-- ========== Scroll Layer: 3D 覆盖层 (前景, tabs+waterfall 联动滚动) ========== -->
    <div id="scroll-container" ref="scrollContainerRef" @scroll="onScroll">
      <div id="scroll-spacer"></div>

      <!-- Container 3: Category Tabs (Sticky) -->
      <div id="tabs-container" :class="{ sticky: isSticky }">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-item"
          :class="{ active: currentTab === tab.key }"
          @click="switchTab(tab.key)"
        >{{ tab.label }}</button>
      </div>

      <!-- Container 4: Waterfall Grid (3 列 + 纯图) -->
      <div id="waterfall-grid">
        <div
          v-for="(item, idx) in filteredItems"
          :key="item.id"
          class="waterfall-card"
          @click="onCardClick(item)"
        >
          <div
            class="waterfall-img"
            :class="'img-ph-' + ((idx % 8) + 1)"
            :style="{ height: cardHeight(idx) + 'px' }"
          >
            <span class="wf-emoji">{{ typeEmoji(item.type) }}</span>
          </div>
        </div>
        <div v-if="loadingMore" class="wf-load-more">
          <van-loading type="spinner" size="20px" />
        </div>
        <div v-if="noMore && filteredItems.length" class="wf-no-more">— 没有更多了 —</div>
        <div v-if="!loadingMore && !filteredItems.length && !firstLoad" class="wf-empty">
          <EmptyState type="dress" title="暂无内容" tip="切换 Tab 或下拉刷新试试">
            <van-button round type="primary" size="small" @click="switchTab('all')">看全部</van-button>
          </EmptyState>
        </div>
      </div>
    </div>

    <!-- 风格 / 排序 / 发布 弹层 -->
    <van-action-sheet v-model:show="showFilter" title="选择风格">
      <div class="style-grid">
        <button
          v-for="(s, i) in styleOptions"
          :key="s"
          class="style-chip"
          :class="{ selected: filterStyle === s || (!filterStyle && i === 0) }"
          @click="pickStyle(s)"
        >{{ s }}</button>
      </div>
    </van-action-sheet>

    <van-action-sheet v-model:show="showSort" title="排序方式">
      <div class="style-grid">
        <button
          v-for="(s, i) in sortOptions"
          :key="s.value"
          class="style-chip"
          :class="{ selected: sortType === s.value }"
          @click="pickSort(s.value)"
        >{{ s.label }}</button>
      </div>
    </van-action-sheet>

    <van-action-sheet
      v-model:show="showPublish"
      :actions="publishActions"
      cancel-text="取消"
      @select="onPublishSelect"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import EmptyState from '../components/EmptyState.vue'

const router = useRouter()
const BASE_URL = '/api'

// ─── 4 容器尺寸常量(对齐 06:39 dp 数据) ───
const BANNER_H = 274.67
const TOOLBAR_H = 56         /* 沐燊 7/10 11:39 调整：原 40 → 56，给图标留出更多上下留白 */
const SPACER_H = BANNER_H + TOOLBAR_H  // 330.67px

// ─── Tab ───
// 沐燊 7/11 19:48 调整: 4 个标签 (喜铺/喜册/喜文) 改为 7 个 (婚纱/日常/亲子/旅拍/风景/好物)
const tabs = [
  { key: 'all',       label: '全部' },
  { key: 'wedding',   label: '婚纱' },
  { key: 'daily',     label: '日常' },
  { key: 'family',    label: '亲子' },
  { key: 'travel',    label: '旅拍' },
  { key: 'scenery',   label: '风景' },
  { key: 'goods',     label: '好物' }
]
const currentTab = ref('all')

function typeEmoji(type) {
  return { shop: '👗', album: '📸', article: '📝' }[type] || '✨'
}

// 5 种卡片高度(对齐 06:39 dp)
function cardHeight(idx) {
  const arr = [123, 157, 208, 229, 252]
  return arr[idx % arr.length]
}

// ─── Sticky 检测 ───
const isSticky = ref(false)

const scrollContainerRef = ref(null)
const bannerBgRef = ref(null)

// ─── Banner 轮播（Seedream 5.0 Pro 生成的 6 张中式婚礼 banner，7/10 16:18）───
const bannerImages = [
  '/banners/banner-1.jpg',  // 楼阁+上丬+灯笼+倒影
  '/banners/banner-2.jpg',  // 凤冠+红绸
  '/banners/banner-3.jpg',  // 灯笼+上丬特写
  '/banners/banner-4.jpg',  // 牡丹+红绸
  '/banners/banner-5.jpg',  // 双龙戏珠
  '/banners/banner-6.jpg'   // 鹊桥
]
const currentBanner = ref(0)
let bannerTimer = null

function startBannerCarousel() {
  if (bannerTimer) clearInterval(bannerTimer)
  bannerTimer = setInterval(() => {
    currentBanner.value = (currentBanner.value + 1) % bannerImages.length
  }, 5000)  // 每 5 秒切一张
}

function stopBannerCarousel() {
  if (bannerTimer) {
    clearInterval(bannerTimer)
    bannerTimer = null
  }
}

function onScroll() {
  if (!scrollContainerRef.value) return
  const st = scrollContainerRef.value.scrollTop

  // Sticky shadow 触发
  isSticky.value = st >= SPACER_H

  // 3D translateZ 深度推进
  const scrollProgress = Math.min(st / SPACER_H, 1)
  if (st >= SPACER_H) {
    // 吸顶后:重置为基础 Z,保持稳定
    scrollContainerRef.value.style.transform = 'translateZ(20px) scale(0.987)'
  } else {
    // 滚动中:translateZ 从 20 涨到 45,scale 补偿 perspective
    const zBase = 20
    const zRange = 25
    const zVal = zBase + scrollProgress * zRange
    const scaleVal = 1 - (zVal / 1500)
    scrollContainerRef.value.style.transform = `translateZ(${zVal}px) scale(${scaleVal})`
  }

  // Banner 渐变 dim:scroll 0→spacer 时 opacity 1→0.5
  if (bannerBgRef.value) {
    bannerBgRef.value.style.opacity = 1 - scrollProgress * 0.5
  }
}

onMounted(async () => {
  await nextTick()
  if (scrollContainerRef.value) {
    scrollContainerRef.value.scrollTop = 0
    // 初始 transform
    scrollContainerRef.value.style.transform = 'translateZ(20px) scale(0.987)'
  }
  startBannerCarousel()
  loadItems()
})

onUnmounted(() => {
  stopBannerCarousel()
})

// ─── 数据 ───
const allItems = ref([])
const page = ref(1)
const limit = ref(20)
const loadingMore = ref(false)
const noMore = ref(false)
const firstLoad = ref(true)

const filteredItems = computed(() => {
  if (currentTab.value === 'all') return allItems.value
  return allItems.value.filter(i => i.type === currentTab.value)
})

async function loadItems() {
  if (noMore.value || loadingMore.value) return
  loadingMore.value = true
  try {
    const typeParam = currentTab.value !== 'all' ? `&type=${currentTab.value}` : ''
    const res = await fetch(`${BASE_URL}/wedding-dress/list?page=${page.value}&limit=${limit.value}${typeParam}`)
    const json = await res.json()
    if (json.code === 0) {
      const list = json.data.list || []
      if (firstLoad.value) {
        allItems.value = list
        firstLoad.value = false
      } else {
        allItems.value = [...allItems.value, ...list]
      }
      if (list.length < limit.value) noMore.value = true
      page.value++
    } else {
      showToast(json.message || '加载失败')
    }
  } catch (e) {
    showToast('网络错误')
  } finally {
    loadingMore.value = false
  }
}

function onWaterfallScroll() {
  if (!scrollContainerRef.value) return
  const el = scrollContainerRef.value
  if (el.scrollHeight - el.scrollTop - el.clientHeight < 200) {
    if (!loadingMore.value && !noMore.value) loadItems()
  }
}

// ─── 交互 ───
function handleBack() {
  if (window.history.length > 1) router.back()
  else router.replace('/')
}
function handleSearch() {
  showToast('搜索功能开发中')
}
function handleCardHot() {
  router.push('/market/wedding')
}
function handleCardAlbum() {
  router.push('/profile/album')
}
function onCardClick(item) {
  if (item.type === 'shop') router.push(`/market/wedding/${item.id}`)
  else if (item.type === 'album') router.push(`/profile/album?item=${item.id}`)
  else if (item.type === 'article' && item.topic) router.push(`/works?topic=${encodeURIComponent(item.topic)}`)
  else showToast(item.title)
}

// ─── 风格 / 排序 ───
const filterStyle = ref('')
const sortType = ref('default')
const showFilter = ref(false)
const showSort = ref(false)
const styleOptions = ['全部', '中式秀禾', '西式婚纱', '龙凤褂', '旗袍', '敬酒服', '出门服', '汉服', '复古风', '简约现代', '法式浪漫', '田园森系']
const sortOptions = [
  { label: '综合推荐', value: 'default' },
  { label: '最新发布', value: 'newest' },
  { label: '最多收藏', value: 'popular' },
  { label: '最多点赞', value: 'liked' }
]
function pickStyle(s) {
  filterStyle.value = (s === '全部') ? '' : s
  showFilter.value = false
  showToast(filterStyle.value ? `已选风格:${filterStyle.value}` : '已选全部风格')
}
function pickSort(v) {
  sortType.value = v
  showSort.value = false
  showToast(`已排序:${sortOptions.find(o => o.value === v)?.label}`)
}

// ─── 收藏 / 对比 / 发布 ───
const collected = ref(false)
function toggleCollect() {
  collected.value = !collected.value
  showToast(collected.value ? '已收藏此页面' : '已取消收藏')
}
function startCompare() {
  showToast('对比功能开发中 · 可多选加入对比')
}

const showPublish = ref(false)
const publishActions = [
  { name: '发布到喜铺', subname: '仅商家账号可见' },
  { name: '发布到喜册', subname: '所有用户可见' },
  { name: '发布到喜文', subname: '关联话题发布' }
]
function openPublish() { showPublish.value = true }
function openStyle() { showFilter.value = true }
function openSort() { showSort.value = true }
function onPublishSelect(action) {
  showPublish.value = false
  showToast(`${action.name} · 即将开放`)
}

// ─── Tab 切换 ───
function switchTab(key) {
  if (currentTab.value === key) return
  currentTab.value = key
  allItems.value = []
  page.value = 1
  noMore.value = false
  firstLoad.value = true
  loadItems()
}
</script>

<style scoped>
/* ==========================================================
   4 容器精确架构 · 3D 堆叠覆盖 · 7/10 08:46 原型对齐
   ========================================================== */

*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", "Microsoft YaHei", sans-serif;
  background: #f5f5f5;
  color: #333;
}

/* ==========================================================
   3D Stacking Cover Architecture (对标剪映)
   整体 3D 场景:perspective 1500px
   ========================================================== */
.wedding-dress-page {
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  position: relative;
  perspective: 1500px;
  perspective-origin: 50% 0%;
}

/* ============ Fixed Layer: Banner + Toolbar (底层, 不动) ============ */

#banner-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 274.67px;            /* 06:39 dp: 274.67dp = 274.67px CSS */
  overflow: hidden;
  z-index: 1;                  /* 底层 */
  pointer-events: auto;
  transform: translateZ(-30px) scale(1.02);  /* 3D 推远 */
  transform-origin: 50% 0%;
}

#banner-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #8B0000;  /* fallback 背景色 */
  transition: opacity 0.4s ease;  /* scroll 时 opacity 渐变 */
  overflow: hidden;
}

/* 轮播 slide（沐燊 7/10 16:18 · 6 张 Seedream 5.0 Pro banner） */
.banner-slide {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0;
  transition: opacity 1.2s ease-in-out;
  /* 3D 推远 + 轻微缩放，制造纵深 */
  transform: scale(1.08) translateZ(-10px);
  transform-origin: 50% 50%;
}
.banner-slide.active {
  opacity: 1;
}

/* 轮播指示点 */
.banner-dots {
  position: absolute;
  top: 56px;  /* banner-nav(48px) 下面 8px */
  right: 14px;
  display: flex;
  gap: 5px;
  z-index: 5;
  pointer-events: none;
}
.banner-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  transition: all 0.3s ease;
}
.banner-dot.active {
  background: rgba(255, 255, 255, 0.95);
  width: 14px;
  border-radius: 2.5px;
}

#banner-bg::before {
  content: '';
  position: absolute;
  top: 15%;
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 235, 180, 0.9) 0%, rgba(255, 215, 0, 0.4) 60%, transparent 100%);
  box-shadow: 0 0 60px rgba(255, 215, 0, 0.3), 0 0 120px rgba(255, 180, 0, 0.15);
}

#banner-bg::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 90px;
  background: linear-gradient(0deg, rgba(139, 0, 0, 0.9) 0%, transparent 100%);
}

/* 全局渐变遮罩(沐燊 7/10 11:12) — 独立 stacking context，固定悬浮在 banner 底部 200px，不随 banner 切换变动 */
#banner-gradient-mask {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 200px;
  background: linear-gradient(
    180deg,
    rgba(250, 247, 245, 0) 0%,
    rgba(250, 247, 245, 0.55) 55%,
    rgba(250, 247, 245, 1) 100%
  );
  z-index: 4;              /* 在 banner-bg 之上，卡片(banner-cards z:6)之下 → 卡片永远不透明 */
  pointer-events: none;
  transform: translateZ(0); /* 独立 3D stacking context，规避 banner 父级 translateZ(-30px) scale(1.02) 抖动 */
  will-change: opacity;
}

#banner-nav {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 48.33px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  z-index: 5;
}

#btn-back {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;
  color: #fff;
  font-size: 20px;
  backdrop-filter: blur(4px);
}
#btn-back:active {
  background: rgba(0, 0, 0, 0.4);
}

#search-bar {
  width: 200px;
  height: 32px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  padding: 0 14px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: background 0.2s;
}
#search-bar:active {
  background: rgba(255, 255, 255, 0.25);
}
#search-bar span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 双卡片悬浮按钮(80px 高 · 小巧 · 色块) */
#banner-cards {
  position: absolute;
  bottom: 15px;
  left: 20px;
  right: 20px;             /* 沐燊 7/10 12:15 要求：横向宽度同步轻微收窄（16→20px 左右间距）*/
  display: flex;
  gap: 10px;               /* gap 也轻微收窄（12→10px）*/
  z-index: 6;
}

.banner-card {
  flex: 1;
  height: 58px;            /* 沐燊 7/10 12:15 要求：纵向高度再小幅收窄一点（64→58）*/
  border-radius: 16px;     /* 沐燊 7/10 12:15 要求：圆角适当放大（12→16px）*/
  padding: 8px 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.35);
  text-align: left;
  font-family: inherit;
  /* 统一毛玻璃质感（沐燊 7/10 11:39）：取消一红一暖白厚重实色，两张都采用浅白半透明 + 背景模糊 */
  background: rgba(255, 255, 255, 0.78);
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  backdrop-filter: blur(14px) saturate(160%);
  color: #5a2b1a;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.08);
}
.banner-card:active {
  transform: scale(0.96);
}
/* 取消右上角装饰色块（原一红一暖白的视觉差异源） */
.banner-card::after { display: none; }

.card-title { font-size: 15px; font-weight: 700; }
.card-desc { font-size: 11px; opacity: 0.65; }

/* 保留旧 class 避免破坏不使用的引用 */
.card-hot {
  background: rgba(255, 255, 255, 0.78);
  color: #5a2b1a;
}
.card-hot .card-title { font-size: 15px; font-weight: 700; }
.card-hot .card-desc { font-size: 11px; opacity: 0.65; }

.card-album {
  background: linear-gradient(135deg, #FFF5E6 0%, #FFE8CC 100%);
  color: #8B4513;
  box-shadow: 0 4px 16px rgba(255, 200, 100, 0.25);
}
.card-album::after { background: #8B4513; }
.card-album .card-title { font-size: 16px; font-weight: 700; }
.card-album {
  background: rgba(255, 255, 255, 0.78);
  color: #5a2b1a;
}
.card-album .card-title { font-size: 15px; font-weight: 700; }
.card-album .card-desc { font-size: 11px; opacity: 0.65; }

.card-arrow {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  opacity: 0.5;
}

/* === Container 2: Toolbar (Fixed Layer) === */
#toolbar-container {
  position: fixed;
  top: 274.67px;            /* 06:39 dp: banner 274.67 + sticky 紧贴 */
  left: 0;
  width: 100%;
  height: 56px;             /* 沐燊 7/10 11:39 要求：加高 40→56dp，给图标更多上下留白 */
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: #fff;
  border-bottom: 1px solid #f0e8e0;
  z-index: 1;               /* 底层 */
  pointer-events: auto;
  transform: translateZ(-15px) scale(1.01);
  transform-origin: 50% 0%;
}

.toolbar-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 12px;
  font-family: inherit;
  color: #666;
  font-size: 11px;
  line-height: 1;
  transition: color 0.2s, transform 0.15s;
  position: relative;
}
.toolbar-btn .van-icon {
  line-height: 1;
  display: block;
}
.toolbar-btn:active {
  transform: scale(0.92);
  color: #C41E3A;
}
.toolbar-btn.active {
  color: #C41E3A;
}

/* ============ Scroll Layer: 覆盖层 (3D 前景) ============ */

#scroll-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  bottom: 0;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  z-index: 2;               /* 覆盖层 */
  pointer-events: none;     /* 关键:让点击穿透到下层 fixed banner+toolbar */
  scrollbar-width: none;
  transform: translateZ(20px) scale(0.987);
  transform-origin: 50% 0%;
  will-change: transform;
}
#scroll-container::-webkit-scrollbar { width: 0; display: none; }

#scroll-spacer {
  height: 330.67px;         /* banner(274.67) + toolbar(56) — 透明占位让点击穿透 */
  pointer-events: none;
  flex-shrink: 0;
}

/* === Container 3: Category Tabs (Sticky) === */
#tabs-container {
  position: sticky;
  top: 0;
  z-index: 3;               /* 高于 waterfall-grid */
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: flex-start;     /* 沐燊 7/11 20:01: 左对齐 → 可左滑 */
  gap: 6px;
  padding: 0 12px;
  background: #fff;
  pointer-events: auto;     /* tabs 接事件 */
  transition: box-shadow 0.3s ease;
  overflow-x: auto;                  /* 可左右滑动 */
  -webkit-overflow-scrolling: touch; /* iOS 柔性滑动 */
  scrollbar-width: none;              /* Firefox 隐藏滚动条 */
  scroll-snap-type: x proximity;     /* 滑动器 */
}
#tabs-container::-webkit-scrollbar { display: none; }  /* Chrome 隐藏滚动条 */

#tabs-container.sticky {
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.12);
}

.tab-item {
  padding: 6px 16px;     /* 压缩 padding 让 7 个 tab 能滑动可见 */
  border-radius: 18px;
  font-size: 14px;
  font-weight: 500;
  color: #888;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.25s ease;
  font-family: inherit;
  position: relative;
  flex-shrink: 0;         /* 沐燊 7/11 20:01: 不被压缩，保证 tab 完整宽度 */
  white-space: nowrap;    /* 文本不换行 */
  scroll-snap-align: start;
}
.tab-item:active {
  transform: scale(0.95);
}
/* 沐燊 7/10 11:39 要求：选中样式柔和轻量化，不要突兀实心大红块 */
.tab-item.active {
  background: rgba(196, 30, 58, 0.08);
  color: #C41E3A;
  font-weight: 600;
  box-shadow: none;
  border: 1px solid rgba(196, 30, 58, 0.15);
}

/* === Container 4: Waterfall Grid (3 列 · 纯图) === */
#waterfall-grid {
  column-count: 3;          /* 沐燊 7/10 07:17: 3 列 */
  column-gap: 6px;
  padding: 8px 6px 30px;
  pointer-events: auto;     /* 卡片接事件 */
  position: relative;
  background: #f5f5f5;
}

.waterfall-card {
  break-inside: avoid;
  margin-bottom: 6px;
  /* 沐燊 7/10 12:15 要求：和顶部功能卡（16px）做出区分 → 极小圆角 3px */
  border-radius: 3px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: transform 0.15s ease;
  position: relative;
}
.waterfall-card:active {
  transform: scale(0.97);
}

.waterfall-img {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: rgba(255, 255, 255, 0.6);
}

.wf-emoji {
  font-size: 40px;
  opacity: 0.6;
}

/* 加载更多 / 空态 */
.wf-load-more, .wf-no-more {
  column-span: all;
  text-align: center;
  padding: 20px;
}
.wf-no-more { color: #ccc; font-size: 11px; }
.wf-empty {
  column-span: all;
  padding: 30px 16px;
}

/* 占位图渐变(8 种) */
.img-ph-1 { background: linear-gradient(135deg, #FFE4E1, #FFC0CB); }
.img-ph-2 { background: linear-gradient(135deg, #E8D5B7, #D4A574); }
.img-ph-3 { background: linear-gradient(135deg, #D4E6F1, #AED6F1); }
.img-ph-4 { background: linear-gradient(135deg, #F5CBA7, #F0B27A); }
.img-ph-5 { background: linear-gradient(135deg, #E8DAEF, #D2B4DE); }
.img-ph-6 { background: linear-gradient(135deg, #D5F5E3, #A9DFBF); }
.img-ph-7 { background: linear-gradient(135deg, #FADBD8, #F5B7B1); }
.img-ph-8 { background: linear-gradient(135deg, #D6EAF8, #AED6F1); }

/* Style chip */
.style-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 8px 0 24px;
}
.style-chip {
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 13px;
  color: #666;
  background: #f5f0eb;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}
.style-chip:active { transform: scale(0.95); }
.style-chip.selected {
  color: #C41E3A;
  background: #FFF0F0;
  border-color: #C41E3A;
}
</style>
