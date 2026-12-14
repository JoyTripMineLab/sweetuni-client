<template>
  <div class="market-index" :style="{ perspective: '1500px' }">
    <!-- ========== 顶部 banner 区（fixed · 3D 透视） ========== -->
    <div id="banner-container">
      <div id="banner-bg" :style="{ opacity: bannerOpacity }">
        <div class="banner-glow"></div>
      </div>
      <div class="banner-deco">
        <div class="deco-title">甜蜜集市</div>
        <div class="deco-sub">一站式备婚好物市集</div>
        <div class="deco-badge">新上线</div>
      </div>
      <div class="banner-nav">
        <button class="nav-btn back-btn" @click="safeBack(router)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <div class="search-bar" @click="onSearch">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2" stroke-linecap="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <span>搜索影楼、酒店、花店、司仪等备婚商家</span>
        </div>
      </div>
      <div class="banner-cards">
        <button class="banner-card card-hot" @click="onCardHot">
          <div class="card-title">爆款店铺</div>
          <div class="card-desc">人气优选商家</div>
          <span class="card-arrow">›</span>
        </button>
        <button class="banner-card card-style" @click="onCardStyle">
          <div class="card-title">主流风格</div>
          <div class="card-desc">按婚礼风格筛选</div>
          <span class="card-arrow">›</span>
        </button>
      </div>
    </div>

    <!-- ========== Toolbar 区（fixed · 5 个功能按钮） ========== -->
    <div id="toolbar-container">
      <button class="toolbar-btn" @click="openStyleModal">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" opacity="0.3"/><path d="M12 2c2.76 0 5 3.58 5 8s-2.24 8-5 8"/><path d="M2 12h20"/></svg>
        <span>风格</span>
      </button>
      <button class="toolbar-btn" @click="openSortModal">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M3 12h12M3 18h6"/></svg>
        <span>排序</span>
      </button>
      <button class="toolbar-btn" :class="{ active: collectMode }" @click="toggleCollectMode">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        <span>收藏</span>
      </button>
      <button class="toolbar-btn" @click="onCompare">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="8" height="12" rx="1"/><rect x="14" y="6" width="8" height="12" rx="1"/><path d="M10 12h4"/></svg>
        <span>对比</span>
      </button>
      <button class="toolbar-btn" @click="onPublish">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
        <span>发布</span>
      </button>
    </div>

    <!-- P3 广告位：甜蜜集市顶部 -->
    <AdSlot slot="market_top" :height="120" />

    <!-- ========== 滚动层（3D 透视 · 包含 tabs + 商家 block） ========== -->
    <div id="scroll-container" ref="scrollRef" @scroll="onScroll" :style="scrollTransform">
      <div id="scroll-spacer"></div>

      <!-- 分类 tabs · sticky -->
      <div id="tabs-container" :class="{ sticky: tabsSticky }">
        <button
          v-for="tab in tabLabels"
          :key="tab"
          class="tab-item"
          :class="{ active: currentTab === tab }"
          @click="switchTab(tab)"
        >{{ tab }}</button>
      </div>

      <!-- 商家 block 瀑布流 -->
      <div id="waterfall-content">
        <!-- P4 · 2026-11-06 主题合集卡片（瀑布流首屏 · 商家主题入口） -->
        <ThemeBlock
          v-for="t in themes"
          :key="'theme-' + t.id"
          :theme="t"
          @product-click="onThemeProductClick"
        />
        <MerchantBlock
          v-for="block in currentBlocks"
          :key="block.merchant.id"
          :block="block"
          @merchant-click="onMerchantOpen"
          @product-click="onProductClick"
        />
        <div v-if="!currentBlocks.length && !themes.length" class="empty-state">
          <div class="empty-state-icon">📭</div>
          <div class="empty-state-text">该分类暂无商家</div>
        </div>
      </div>
    </div>

    <!-- ========== 底部 sheet（风格 / 排序） ========== -->
    <MarketStyleModal
      :show="showStyleModal"
      type="style"
      title="选择风格"
      :options="STYLE_OPTIONS"
      :selected="selectedStyle"
      @select="selectStyle"
      @close="showStyleModal = false"
    />
    <MarketStyleModal
      :show="showSortModal"
      type="sort"
      title="排序方式"
      :options="SORT_OPTIONS"
      :selected="selectedSort"
      @select="selectSort"
      @close="showSortModal = false"
    />

    <!-- Toast -->
    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import AdSlot from '../components/AdSlot.vue'
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
// 未央 2026-10-03 · 沐燊拍板: 甜蜜集市从 mock 切换到真实数据(merchant_products)
import { marketApi } from '../api'
import MerchantBlock from '../components/MerchantBlock.vue'
// P4 · 2026-11-06 集市主题合集卡片（毛玻璃自动取色 + 商品横滚）
import ThemeBlock from '../components/ThemeBlock.vue'
import MarketStyleModal from '../components/MarketStyleModal.vue'

import { safeBack } from '../utils/safeStorage'
import { publishHandler } from '../utils/publishHandler'
import { MARKET_BLOCKS } from '../mock/industries'
const router = useRouter()

// ========== 布局常量 ==========
const BANNER_H = 420
const TOOLBAR_H = 56
const SPACER_H = BANNER_H + TOOLBAR_H

// ========== 状态 ==========
// 未央 2026-10-03 · 甜蜜集市真实数据状态
const tabs = ref([])               // 11 业态分类(从 API 拉取)
const blocks = ref([])             // 当前业态的商家+商品(从 API 拉取)
const blocksLoading = ref(false)   // blocks 加载中
const themes = ref([])             // 主题合集（P4）
const themesLoading = ref(false)
const currentTab = ref('')         // 当前选中的业态 tab
const scrollTop = ref(0)
const bannerOpacity = ref(1)
const tabsSticky = ref(false)
const collectMode = ref(false)
const showStyleModal = ref(false)
const showSortModal = ref(false)
const selectedStyle = ref('全部')
const selectedSort = ref('综合推荐')
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

const STYLE_OPTIONS = ['全部', '中式婚礼', '西式婚礼', '户外草坪', '海岛婚礼', '复古民国', '森系清新', '韩系简约', '星空主题', '童话梦幻', '欧式宫廷', '新中式']
const SORT_OPTIONS = ['综合推荐', '最新发布', '最多收藏', '最多点赞', '价格从低到高', '价格从高到低']

// 业态分类标签（来自后端 /api/market/tabs；此前误用已删除的 mock TAB_LABELS，导致 tabs 一栏空白）
const tabLabels = computed(() => tabs.value.map(t => t.name))

// 当前 tab 对应的 industry code
const currentIndustryCode = computed(() => {
  const tab = tabs.value.find(t => t.name === currentTab.value)
  return tab ? tab.code : ''
})

// 当前 tab 的商家 block 列表(真实数据,从 API 拉取后映射为 MerchantBlock 格式)
const currentBlocks = computed(() => blocks.value)

// 滚动层 transform（视差效果）
const scrollTransform = computed(() => {
  const progress = Math.min(scrollTop.value / SPACER_H, 1)
  if (scrollTop.value >= SPACER_H) {
    return { transform: 'translateZ(20px) scale(0.987)' }
  }
  const zBase = 20
  const zRange = 25
  const zVal = zBase + progress * zRange
  const scaleVal = 1 - (zVal / 1500)
  return { transform: `translateZ(${zVal}px) scale(${scaleVal})` }
})

// ========== 滚动处理 ==========
const scrollRef = ref(null)

const onScroll = () => {
  if (!scrollRef.value) return
  const st = scrollRef.value.scrollTop
  scrollTop.value = st
  tabsSticky.value = st >= SPACER_H
  const progress = Math.min(st / SPACER_H, 1)
  bannerOpacity.value = 1 - progress * 0.5
}

// ========== 交互 ==========
const switchTab = async (tab) => {
  currentTab.value = tab
  // 重置滚动位置到分类 tabs 区线,避免被前一个分类的滚动位置干扰
  nextTick(() => {
    if (scrollRef.value) scrollRef.value.scrollTop = SPACER_H
  })
  showToast(`切换到: ${tab}`)
  await fetchBlocks(currentIndustryCode.value)
}

const openStyleModal = () => { showStyleModal.value = true }
const openSortModal = () => { showSortModal.value = true }

const selectStyle = (style) => {
  selectedStyle.value = style
  showStyleModal.value = false
  showToast(`风格: ${style}`)
}

const SORT_MAP = {
  '综合推荐': 'composite',
  '最新发布': 'newest',
  '最多收藏': 'hot',
}

const selectSort = async (sort) => {
  selectedSort.value = sort
  showSortModal.value = false
  showToast(`排序: ${sort}`)
  // 排序直接作用于主题合集（综合 = 权重 + 收藏热度）
  await fetchThemes()
}

const toggleCollectMode = () => {
  collectMode.value = !collectMode.value
  showToast(collectMode.value ? '收藏模式开启' : '收藏模式关闭')
}

const onSearch = () => showToast('搜索功能筹备中')
const onCardHot = () => showToast('爆款店铺筛选')
const onCardStyle = () => openStyleModal()
const onCompare = () => showToast('对比功能筹备中')
const onPublish = () => publishHandler(router)

const onMerchantOpen = (merchant) => {
  // 跳商家详情（沿用现有 /market/:code/:id 路由）
  router.push(`/market/${merchant.code}/${merchant.id}`)
}

// 主题卡片里的商品：带真实商品 id，直接进商品详情
const onThemeProductClick = (p) => {
  // 2026-11-07：商品卡走商家商品详情（?src=mp），与好物社区 id 空间区分
  if (p && p.id) router.push(`/product/${p.id}?src=mp`)
}

const onProductClick = (data) => {
  // 2026-11-07：带真实商品 id 时进商家商品详情；老 mock 数据才回落拼串
  if (data && data.product && data.product.id) {
    router.push(`/product/${data.product.id}?src=mp`)
    return
  }
  const productId = `${data.merchantName}_${data.productName}`.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, '_')
  router.push(`/product/${productId}`)
}

const showToast = (msg) => {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 1500)
}

// 沐燊 7/12 12:30: 自动取色 - 给所有有 bannerImage 的商家异步取色覆盖 theme
const themeOverrides = ref({})
async function applyAutoColors() {
  const codes = Object.keys(MARKET_BLOCKS)
  for (const code of codes) {
    const blocks = MARKET_BLOCKS[code] || []
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i]
      if (block.bannerImage && !block.themeOverride) {
        try {
          const r = await extractAndDerive(block.bannerImage)
          const key = `${code}_${i}`
          themeOverrides.value[key] = {
            bannerBg: r.theme.gradient,
            productColor: r.theme.productColor,
            tagColor: r.theme.tagColor,
            tagBg: r.theme.tagBg,
            textColor: r.theme.textColor
          }
        } catch (e) {
          console.warn(`[MarketIndex] 取色失败 ${code}_${i}:`, e)
        }
      }
    }
  }
}

// 未央 2026-10-03 · 甜蜜集市真实数据拉取
async function fetchTabs() {
  try {
    const res = await marketApi.tabs()
    if (res && res.data) {
      tabs.value = res.data
      // 默认选中第一个业态
      if (!currentTab.value && tabs.value.length) {
        currentTab.value = tabs.value[0].name
      }
      // 拉取当前业态的商家+商品
      await fetchBlocks(currentIndustryCode.value)
    }
  } catch (e) {
    console.error('[market tabs]', e)
  }
}

async function fetchBlocks(industryCode) {
  if (!industryCode) return
  blocksLoading.value = true
  try {
    const res = await marketApi.blocks({ industry: industryCode })
    if (res && res.data) {
      // 映射真实数据为 MerchantBlock 格式
      blocks.value = res.data.map((block) => ({
        merchant: {
          id: block.merchant.id,
          code: industryCode,
          name: block.merchant.name,
          subtitle: block.merchant.description || '',
        },
        // 主题色: 用 industries_meta 的 default_bg_color 或默认渐变
        bannerBg: block.merchant.default_bg_color
          ? `linear-gradient(160deg, ${block.merchant.default_bg_color} 0%, ${block.merchant.default_bg_color} 100%)`
          : 'linear-gradient(160deg, #1a0a2e 0%, #2d1b4e 30%, #5e3a8c 60%, #9b7bd8 100%)',
        productColor: '#f0e6ff',
        tagColor: '#7c3aed',
        tagBg: '#ede9fe',
        decoEmoji: [block.merchant.emoji || '📦'],
        products: (block.products || []).map((p) => ({
          name: p.name,
          price: p.price ? `¥${p.price}` : '',
          icon: block.merchant.emoji || '📦',
          tag: (p.tags && p.tags[0]) || '',
          description: p.description,
          images: p.images || [],
          cover_image_url: p.cover_image_url,
        })),
      }))
    }
  } catch (e) {
    console.error('[market blocks]', e)
    blocks.value = []
  } finally {
    blocksLoading.value = false
  }
}

// P4 · 2026-11-06 主题合集：只取复核通过、已上架的主题
async function fetchThemes() {
  themesLoading.value = true
  try {
    const res = await marketApi.themes({
      sort: SORT_MAP[selectedSort.value] || 'composite',
      limit: 20,
    })
    const d = (res && res.data) || {}
    themes.value = d.items || []
  } catch (e) {
    console.error('[market themes]', e)
    themes.value = []
  } finally {
    themesLoading.value = false
  }
}

onMounted(() => {
  fetchTabs()
  fetchThemes()
  applyAutoColors()
})

onUnmounted(() => clearTimeout(toastTimer))
</script>

<style scoped>
.market-index {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", "Microsoft YaHei", sans-serif;
  background: #f5f5f5;
  color: #333;
  position: relative;
}

/* ========== Banner Container ========== */
#banner-container {
  position: fixed;
  top: 0; left: 0;
  width: 100%;
  height: 420px;
  overflow: hidden;
  z-index: 1;
  pointer-events: auto;
  transform: translateZ(-30px) scale(1.02);
  transform-origin: 50% 0%;
}

#banner-bg {
  position: absolute; top: 0; left: 0;
  width: 100%; height: 100%;
  background:
    radial-gradient(ellipse at 50% 35%, rgba(255,182,193,0.35) 0%, transparent 60%),
    linear-gradient(180deg, #8B1E3F 0%, #C41E3A 25%, #E85D75 50%, #F5C6CB 70%, #FFF0F3 85%, #fff 100%);
  transition: opacity 0.4s ease;
}
.banner-glow {
  position: absolute;
  top: 10%; left: 50%;
  transform: translateX(-50%);
  width: 220px; height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,215,180,0.7) 0%, rgba(255,182,193,0.3) 60%, transparent 100%);
  box-shadow: 0 0 80px rgba(255,182,193,0.35), 0 0 140px rgba(255,150,150,0.15);
}
#banner-bg::after {
  content: '';
  position: absolute; bottom: 0; left: 0;
  width: 100%; height: 100px;
  background: linear-gradient(0deg, rgba(255,255,255,0.95) 0%, transparent 100%);
  pointer-events: none;
}

.banner-deco {
  position: absolute;
  top: 60px; left: 20px;
  z-index: 4;
  pointer-events: none;
}
.banner-deco .deco-title {
  font-size: 30px; font-weight: 800; color: #fff;
  line-height: 1.2;
  text-shadow: 0 2px 12px rgba(0,0,0,0.15);
  letter-spacing: 2px;
}
.banner-deco .deco-sub {
  font-size: 14px; color: rgba(255,255,255,0.9);
  margin-top: 6px; font-weight: 400; letter-spacing: 1px;
}
.banner-deco .deco-badge {
  display: inline-block;
  margin-top: 10px;
  padding: 4px 14px;
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.35);
  border-radius: 20px;
  font-size: 11px; color: #fff;
  backdrop-filter: blur(4px);
}

.banner-nav {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 56px;
  display: flex; align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  z-index: 5;
}
.nav-btn {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  border: none;
  background: rgba(0,0,0,0.2);
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;
  color: #fff;
  backdrop-filter: blur(4px);
}
.nav-btn:active { background: rgba(0,0,0,0.4); }

.search-bar {
  flex: 0 0 auto;
  width: 240px; height: 36px;
  display: flex; align-items: center; gap: 6px;
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 18px;
  padding: 0 14px;
  color: rgba(255,255,255,0.7);
  font-size: 13px;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: background 0.2s;
}
.search-bar:active { background: rgba(255,255,255,0.25); }

.banner-cards {
  position: absolute;
  bottom: 20px; left: 16px; right: 16px;
  display: flex; gap: 12px;
  z-index: 6;
}
.banner-card {
  flex: 1; height: 60px;
  border-radius: 10px;
  padding: 12px 16px;
  display: flex; flex-direction: column;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  position: relative; overflow: hidden;
  border: 1px solid #f0ece8;
  text-align: left;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  font-family: inherit;
}
.banner-card:active { transform: scale(0.96); }
.card-hot { color: #C41E3A; }
.card-hot .card-title { font-size: 14px; font-weight: 700; }
.card-hot .card-desc { font-size: 11px; color: #999; margin-top: 2px; }
.card-style { color: #8B4513; }
.card-style .card-title { font-size: 14px; font-weight: 700; }
.card-style .card-desc { font-size: 11px; color: #999; margin-top: 2px; }
.card-arrow {
  position: absolute;
  right: 14px; top: 50%;
  transform: translateY(-50%);
  font-size: 16px; color: #ccc;
}

/* ========== Toolbar Container ========== */
#toolbar-container {
  position: fixed;
  top: 420px; left: 0;
  width: 100%; height: 56px;
  display: flex; align-items: center;
  justify-content: space-around;
  background: #fff;
  border-bottom: 1px solid #f0ece8;
  z-index: 1;
  pointer-events: auto;
  transform: translateZ(-15px) scale(1.01);
  transform-origin: 50% 0%;
  padding: 0 8px;
}
.toolbar-btn {
  display: flex; flex-direction: column;
  align-items: center; gap: 6px;
  background: none; border: none;
  cursor: pointer;
  padding: 6px 14px;
  font-family: inherit;
  color: #666; font-size: 11px;
  transition: color 0.2s, transform 0.15s;
  position: relative;
  border-radius: 8px;
}
.toolbar-btn:active { transform: scale(0.92); color: #C41E3A; }
.toolbar-btn.active { color: #C41E3A; }
.toolbar-btn svg { width: 20px; height: 20px; }

/* ========== Scroll Container ========== */
#scroll-container {
  position: fixed;
  top: 0; left: 0;
  width: 100%; bottom: 0;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  z-index: 2;
  pointer-events: none;
  scrollbar-width: none;
  transform-origin: 50% 0%;
  will-change: transform;
}
#scroll-container::-webkit-scrollbar { width: 0; }
#scroll-spacer {
  height: 476px;
  pointer-events: none;
  flex-shrink: 0;
}

/* ========== Tabs ========== */
#tabs-container {
  position: sticky;
  top: 0;
  z-index: 3;
  height: 48px;
  display: flex; align-items: stretch;
  background: #fff;
  pointer-events: auto;
  transition: box-shadow 0.3s ease;
  padding: 0 4px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  /* 参考香水时代商城「风格分类」：底部一条极细分隔线 */
  border-bottom: 1px solid #f2f2f2;
}
#tabs-container::-webkit-scrollbar { display: none; }
#tabs-container.sticky {
  box-shadow: 0 1px 8px rgba(0,0,0,0.08);
}
.tab-item {
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 16px;
  font-size: 15px;
  font-weight: 400;
  color: #555;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: color 0.2s ease;
  font-family: inherit;
  flex-shrink: 0;
  white-space: nowrap;
}
.tab-item:active { opacity: 0.6; }
/* 选中态：加粗深色 + 文字下方短下划线（参考图版式，去掉粉色胶囊底） */
.tab-item.active {
  color: #1a1a1a;
  font-weight: 700;
}
.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 7px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  border-radius: 1px;
  background: #1a1a1a;
}

/* ========== Waterfall Content ========== */
#waterfall-content {
  padding: 12px 6px 30px;       /* 沐燊 7/11 19:23 调整: 左右 padding 12px → 6px */
  pointer-events: auto;
  position: relative;
  background: #f8f8f8;
  min-height: 100vh;
}

/* ========== Empty / Toast ========== */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}
.empty-state-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }
.empty-state-text { font-size: 14px; }

.toast {
  position: fixed;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(0.8);
  background: rgba(0,0,0,0.75);
  color: #fff;
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  z-index: 9999;
  opacity: 0;
  transition: all 0.3s ease;
  pointer-events: none;
  backdrop-filter: blur(8px);
}
.toast.show {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}
</style>