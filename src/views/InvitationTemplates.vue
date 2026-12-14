<!--
  InvitationTemplates.vue · 发喜帖 · 模板瀑布流
  未央 2026-12-04 23:41 沐燊改版：沿用挑喜服 4 容器布局
    1. 横向标签：全部｜婚礼｜生日｜聚会｜商务｜乔迁｜满月｜百日｜寿宴
    2. 工具栏：风格 / 排序 / 收藏 / 分享（移除了【发布】）
    3. Banner 双卡：共建联盟（创作者共创入口）/ 我的喜帖（我发出的 + 我创建的模板）
    4. 瀑布流：GET /api/invitations/templates 按 category_code 过滤
  数据结构：invitation_templates.category_code ↔ invitation_categories.code
-->
<template>
  <div class="tpl-page">

    <!-- ===== Banner（固定底层）===== -->
    <div id="banner-container">
      <div id="banner-bg" ref="bannerBgRef">
        <div
          v-for="(b, i) in banners"
          :key="i"
          class="banner-slide"
          :class="{ active: currentBanner === i }"
          :style="{ backgroundImage: `url(${b})` }"
        ></div>
      </div>
      <div class="banner-dots">
        <span
          v-for="(_, i) in banners"
          :key="i"
          class="banner-dot"
          :class="{ active: currentBanner === i }"
        ></span>
      </div>
      <div id="banner-gradient-mask"></div>

      <div id="banner-nav">
        <button id="btn-back" type="button" @click="onBack">
          <van-icon name="arrow-left" size="20" />
        </button>
        <div id="search-bar" @click="onSearch">
          <van-icon name="search" size="14" />
          <span>搜索婚礼、生日、聚会喜帖...</span>
        </div>
      </div>

      <div id="banner-cards">
        <button class="banner-card" @click="showCoCreate = true">
          <div class="card-title">共建联盟</div>
          <div class="card-desc">共创模板 · 过审得积分</div>
          <span class="card-arrow">›</span>
        </button>
        <button class="banner-card" @click="goMine">
          <div class="card-title">我的喜帖</div>
          <div class="card-desc">我发出的 · 我创建的</div>
          <span class="card-arrow">›</span>
        </button>
      </div>
    </div>

    <!-- ===== 工具栏（固定，无【发布】）===== -->
    <div id="toolbar-container">
      <button class="toolbar-btn" :class="{ active: !!filterStyle }" @click="showFilter = true">
        <van-icon name="filter-o" size="16" />
        <span>风格</span>
      </button>
      <button class="toolbar-btn" @click="showSort = true">
        <van-icon name="sort" size="16" />
        <span>排序</span>
      </button>
      <button class="toolbar-btn" :class="{ active: collected }" @click="toggleCollect">
        <van-icon :name="collected ? 'star' : 'star-o'" size="16" />
        <span>收藏</span>
      </button>
      <button class="toolbar-btn" @click="showShare = true">
        <van-icon name="share-o" size="16" />
        <span>分享</span>
      </button>
    </div>

    <!-- ===== 滚动层：标签 + 瀑布流 ===== -->
    <div id="scroll-container" ref="scrollRef" @scroll="onScroll">
      <div id="scroll-spacer"></div>

      <div id="tabs-container" :class="{ sticky: isSticky }">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-item"
          :class="{ active: currentTab === tab.key }"
          @click="switchTab(tab.key)"
        >{{ tab.label }}</button>
      </div>

      <div id="waterfall-grid">
        <div
          v-for="(t, idx) in shownItems"
          :key="t.id"
          class="waterfall-card"
          @click="onPick(t)"
        >
          <div class="cover-wrap">
            <img
              v-if="t.cover_url || t.mobile_thumb"
              class="cover-img"
              :src="t.cover_url || t.mobile_thumb"
              :alt="t.title"
              loading="lazy"
              @error="onImgError($event, idx)"
            />
            <div v-else class="cover-ph" :class="'img-ph-' + ((idx % 6) + 1)">
              <span class="ph-text">喜帖</span>
            </div>
            <span v-if="t.is_co_created" class="badge badge-co">共创</span>
            <span v-else-if="t.is_vip" class="badge badge-vip">会员</span>
            <span v-else-if="Number(t.price) === 0" class="badge badge-free">免费</span>
          </div>
          <div class="card-info">
            <div class="card-name van-ellipsis">{{ t.title }}</div>
            <div class="card-meta">{{ useText(t) }}</div>
          </div>
        </div>

        <div v-if="loading" class="wf-load-more"><van-loading type="spinner" size="20px" /></div>
        <div v-else-if="noMore && shownItems.length" class="wf-no-more">— 没有更多了 —</div>
        <div v-else-if="!shownItems.length" class="wf-empty">
          <van-empty :description="emptyText" image-size="80">
            <van-button round size="small" color="#C41E3A" @click="switchTab('all')">看全部</van-button>
          </van-empty>
        </div>
      </div>
    </div>

    <!-- ===== 风格 ===== -->
    <van-action-sheet v-model:show="showFilter" title="选择风格">
      <div class="style-grid">
        <button
          v-for="(s, i) in styleOptions"
          :key="s"
          class="style-chip"
          :class="{ selected: (i === 0 && !filterStyle) || filterStyle === s }"
          @click="pickStyle(s)"
        >{{ s }}</button>
      </div>
    </van-action-sheet>

    <!-- ===== 排序 ===== -->
    <van-action-sheet v-model:show="showSort" title="排序方式">
      <div class="style-grid">
        <button
          v-for="s in sortOptions"
          :key="s.value"
          class="style-chip"
          :class="{ selected: sortType === s.value }"
          @click="pickSort(s.value)"
        >{{ s.label }}</button>
      </div>
    </van-action-sheet>

    <!-- ===== 共建联盟说明 ===== -->
    <van-action-sheet v-model:show="showCoCreate" title="共建联盟">
      <div class="co-panel">
        <div class="co-step" v-for="(s, i) in coSteps" :key="i">
          <span class="co-idx">{{ i + 1 }}</span>
          <div>
            <div class="co-t">{{ s.t }}</div>
            <div class="co-d">{{ s.d }}</div>
          </div>
        </div>
        <van-button block round type="primary" color="#C41E3A" @click="startCreate">
          开始创作
        </van-button>
        <p class="co-note">创作器开发中 · 模板支持拖拽调位置与大小，文字/照片/音乐可替换</p>
      </div>
    </van-action-sheet>

    <InvitationShareSheet
      v-model:show="showShare"
      title="发喜帖 · 精选模板"
      :payload="{ page: 'invitation_templates' }"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import api from '../api/index.js'
import { safeBack } from '../utils/safeStorage'
import InvitationShareSheet from '../components/InvitationShareSheet.vue'

const router = useRouter()

/* 尺寸与挑喜服一致 */
const BANNER_H = 274.67
const TOOLBAR_H = 56
const SPACER_H = BANNER_H + TOOLBAR_H

/* 沐燊 23:41 新标签：全部｜婚礼｜生日｜聚会｜商务｜乔迁｜满月｜百日｜寿宴 */
const tabs = [
  { key: 'all',       label: '全部', codes: '' },
  { key: 'wedding',   label: '婚礼', codes: 'hunbei-44' },
  { key: 'birthday',  label: '生日', codes: 'hunbei-77' },
  { key: 'party',     label: '聚会', codes: 'hunbei-79,veteran' },
  { key: 'business',  label: '商务', codes: 'biz' },
  { key: 'moving',    label: '乔迁', codes: 'hunbei-80' },
  { key: 'fullmoon',  label: '满月', codes: 'hunbei-76' },
  { key: 'hundred',   label: '百日', codes: 'hunbei-74' },
  { key: 'longevity', label: '寿宴', codes: 'hunbei-82' }
]
const currentTab = ref('all')
const currentCodes = computed(() => tabs.find(t => t.key === currentTab.value)?.codes || '')

/* banner */
const banners = ref([
  '/banners/banner-1.jpg',
  '/banners/banner-2.jpg',
  '/banners/banner-4.jpg'
])
const currentBanner = ref(0)
let bannerTimer = null
const bannerBgRef = ref(null)

/* 滚动 / sticky */
const scrollRef = ref(null)
const isSticky = ref(false)

function onScroll() {
  const el = scrollRef.value
  if (!el) return
  const st = el.scrollTop
  isSticky.value = st >= SPACER_H
  const progress = Math.min(st / SPACER_H, 1)
  if (st >= SPACER_H) {
    el.style.transform = 'translateZ(20px) scale(0.987)'
  } else {
    const z = 20 + progress * 25
    el.style.transform = `translateZ(${z}px) scale(${1 - z / 1500})`
  }
  if (bannerBgRef.value) bannerBgRef.value.style.opacity = 1 - progress * 0.5
  if (el.scrollHeight - el.scrollTop - el.clientHeight < 320) loadMore()
}

/* 列表 */
const items = ref([])
const page = ref(1)
const limit = 20
const total = ref(0)
const loading = ref(false)
const firstLoad = ref(true)
const noMore = ref(false)

const filterStyle = ref('')
const sortType = ref('default')
const showFilter = ref(false)
const showSort = ref(false)
const showShare = ref(false)
const showCoCreate = ref(false)
const collected = ref(false)

const styleOptions = ['全部', '中式', '西式', '国潮', '简约', '复古', '手绘', '森系', '商务']
const sortOptions = [
  { label: '综合推荐', value: 'default' },
  { label: '最新上架', value: 'new' },
  { label: '最多使用', value: 'hot' }
]
const coSteps = [
  { t: '选基础模板', d: '从官方模板起手，自带文字、照片、音乐位' },
  { t: '拖拽改成自己的', d: '位置和大小自由拖，文字照片音乐都能换' },
  { t: '提交上架', d: '过审后进公共瀑布流，按使用量拿积分' }
]

/* 风格在前端按 tags 过滤 */
const shownItems = computed(() => {
  if (!filterStyle.value) return items.value
  const k = filterStyle.value
  return items.value.filter(t => {
    const tags = Array.isArray(t.tags) ? t.tags : []
    return tags.some(x => String(x).includes(k)) || String(t.title || '').includes(k)
  })
})

const emptyText = computed(() => {
  if (filterStyle.value) return `「${filterStyle.value}」风格暂无模板`
  const tab = tabs.find(t => t.key === currentTab.value)
  return tab && tab.key !== 'all' ? `${tab.label}模板筹备中` : '暂无模板'
})

function useText(t) {
  if (t.make_num_display) return `${t.make_num_display}人用`
  if (t.sales_num) return `${t.sales_num}人用`
  return '新上架'
}

async function loadMore() {
  if (loading.value || noMore.value) return
  loading.value = true
  try {
    const params = { page: page.value, limit }
    if (currentCodes.value) params.category = currentCodes.value
    if (sortType.value === 'hot') params.sort = 'hot'
    const res = await api.get('/invitations/templates', { params })
    if (res.code === 0) {
      const list = res.data.list || []
      items.value = page.value === 1 ? list : [...items.value, ...list]
      total.value = res.data.total || 0
      if (items.value.length >= total.value || !list.length) noMore.value = true
      page.value += 1
    }
  } catch {
    if (page.value === 1) items.value = []
  } finally {
    loading.value = false
    firstLoad.value = false
  }
}

function switchTab(key) {
  if (currentTab.value === key) return
  currentTab.value = key
  reset()
}

function reset() {
  items.value = []
  page.value = 1
  noMore.value = false
  firstLoad.value = true
  loadMore()
}

function pickStyle(s) {
  filterStyle.value = s === '全部' ? '' : s
  showFilter.value = false
  if (filterStyle.value) showToast(`风格：${filterStyle.value}`)
}

function pickSort(v) {
  sortType.value = v
  showSort.value = false
  reset()
}

function toggleCollect() {
  collected.value = !collected.value
  showToast(collected.value ? '已收藏此页' : '已取消收藏')
}

function onImgError(e, idx) {
  const el = e.target
  el.style.display = 'none'
  const ph = document.createElement('div')
  ph.className = `cover-ph img-ph-${(idx % 6) + 1}`
  ph.innerHTML = '<span class="ph-text">喜帖</span>'
  el.parentNode.insertBefore(ph, el)
}

async function onPick(t) {
  try { await api.post(`/invitations/templates/${t.id}/use`) } catch { /* 埋点失败不阻塞 */ }
  router.push({ path: '/invitation/wedding', query: { template_id: t.id } })
}

function goMine() { router.push('/invitation/mine') }
function onSearch() { showToast('搜索功能开发中') }
function startCreate() { showToast('创作器开发中 · 稍后开放') }
function onBack() { safeBack(router) }

onMounted(async () => {
  await nextTick()
  if (scrollRef.value) {
    scrollRef.value.scrollTop = 0
    scrollRef.value.style.transform = 'translateZ(20px) scale(0.987)'
  }
  bannerTimer = setInterval(() => {
    currentBanner.value = (currentBanner.value + 1) % banners.value.length
  }, 5000)
  /* banner 用后台配置的图，拿不到就用本地默认 */
  try {
    const res = await api.get('/invitations/recommend')
    if (res.code === 0 && res.data.banner?.length) {
      const urls = res.data.banner.map(b => b.img_url).filter(Boolean)
      if (urls.length) banners.value = urls
    }
  } catch { /* 用默认 banner */ }
  loadMore()
})

onUnmounted(() => {
  if (bannerTimer) clearInterval(bannerTimer)
})
</script>

<style scoped>
.tpl-page {
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  position: relative;
  perspective: 1500px;
  perspective-origin: 50% 0%;
  background: #f5f5f5;
}

/* ===== Banner ===== */
#banner-container {
  position: fixed;
  top: 0; left: 0;
  width: 100%;
  height: 274.67px;
  overflow: hidden;
  z-index: 1;
  transform: translateZ(-30px) scale(1.02);
  transform-origin: 50% 0%;
}
#banner-bg {
  position: absolute; inset: 0;
  background: #8B0000;
  transition: opacity 0.4s ease;
  overflow: hidden;
}
.banner-slide {
  position: absolute; inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0;
  transition: opacity 1.2s ease-in-out;
  transform: scale(1.08);
}
.banner-slide.active { opacity: 1; }

.banner-dots {
  position: absolute; top: 56px; right: 14px;
  display: flex; gap: 5px; z-index: 5; pointer-events: none;
}
.banner-dot {
  width: 5px; height: 5px; border-radius: 50%;
  background: rgba(255,255,255,0.4); transition: all 0.3s ease;
}
.banner-dot.active { width: 14px; border-radius: 2.5px; background: rgba(255,255,255,0.95); }

#banner-bg::after {
  content: '';
  position: absolute; bottom: 0; left: 0; width: 100%; height: 90px;
  background: linear-gradient(0deg, rgba(139,0,0,0.9) 0%, transparent 100%);
}

#banner-gradient-mask {
  position: absolute; bottom: 0; left: 0; width: 100%; height: 200px;
  background: linear-gradient(180deg, rgba(250,247,245,0) 0%, rgba(250,247,245,0.55) 55%, rgba(250,247,245,1) 100%);
  z-index: 4; pointer-events: none; will-change: opacity;
}

#banner-nav {
  position: absolute; top: 0; left: 0; width: 100%; height: 48.33px;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 12px; z-index: 5;
}
#btn-back {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  border: none; background: rgba(0,0,0,0.2); border-radius: 50%;
  color: #fff; font-size: 20px; backdrop-filter: blur(4px);
}
#btn-back:active { background: rgba(0,0,0,0.4); }

#search-bar {
  width: 200px; height: 32px;
  display: flex; align-items: center; gap: 6px;
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 16px; padding: 0 14px;
  color: rgba(255,255,255,0.75); font-size: 12px;
  backdrop-filter: blur(4px);
}
#search-bar span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

#banner-cards {
  position: absolute; bottom: 15px; left: 20px; right: 20px;
  display: flex; gap: 10px; z-index: 6;
}
.banner-card {
  flex: 1; height: 58px; border-radius: 16px; padding: 8px 14px;
  display: flex; flex-direction: column; justify-content: space-between;
  border: 1px solid rgba(255,255,255,0.35);
  background: rgba(255,255,255,0.78);
  backdrop-filter: blur(14px) saturate(160%);
  color: #5a2b1a; text-align: left; font-family: inherit;
  box-shadow: 0 4px 18px rgba(0,0,0,0.08);
  position: relative; cursor: pointer;
}
.banner-card:active { transform: scale(0.96); }
.card-title { font-size: 15px; font-weight: 700; }
.card-desc { font-size: 11px; opacity: 0.65; }
.card-arrow {
  position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
  font-size: 14px; opacity: 0.5;
}

/* ===== Toolbar ===== */
#toolbar-container {
  position: fixed; top: 274.67px; left: 0; width: 100%; height: 56px;
  display: flex; align-items: center; justify-content: space-around;
  background: #fff; border-bottom: 1px solid #f0e8e0;
  z-index: 1;
  transform: translateZ(-15px) scale(1.01);
  transform-origin: 50% 0%;
}
.toolbar-btn {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 2px; background: none; border: none; padding: 4px 18px;
  color: #666; font-size: 11px; line-height: 1; font-family: inherit;
}
.toolbar-btn:active { transform: scale(0.92); color: #C41E3A; }
.toolbar-btn.active { color: #C41E3A; }

/* ===== Scroll layer ===== */
#scroll-container {
  position: fixed; top: 0; left: 0; width: 100%; bottom: 0;
  overflow-y: auto; overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  z-index: 2; pointer-events: none;
  scrollbar-width: none;
  transform: translateZ(20px) scale(0.987);
  transform-origin: 50% 0%;
  will-change: transform;
}
#scroll-container::-webkit-scrollbar { width: 0; display: none; }
#scroll-spacer { height: 330.67px; pointer-events: none; }

#tabs-container {
  position: sticky; top: 0; z-index: 3;
  height: 46px; display: flex; align-items: center; gap: 4px;
  padding: 0 10px; background: #fff; pointer-events: auto;
  overflow-x: auto; scrollbar-width: none;
  transition: box-shadow 0.3s ease;
}
#tabs-container::-webkit-scrollbar { display: none; }
#tabs-container.sticky { box-shadow: 0 2px 16px rgba(0,0,0,0.12); }

.tab-item {
  flex-shrink: 0; white-space: nowrap;
  padding: 6px 12px; border-radius: 18px;
  font-size: 14px; font-weight: 500; color: #888;
  background: transparent; border: 1px solid transparent;
  font-family: inherit; transition: all 0.25s ease;
}
.tab-item.active {
  background: rgba(196,30,58,0.08); color: #C41E3A;
  font-weight: 600; border-color: rgba(196,30,58,0.15);
}

/* ===== 瀑布流（2 列，带标题）===== */
#waterfall-grid {
  column-count: 2;
  column-gap: 8px;
  padding: 8px 8px 40px;
  pointer-events: auto;
  background: #f5f5f5;
}
.waterfall-card {
  break-inside: avoid;
  margin-bottom: 8px;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  cursor: pointer;
}
.waterfall-card:active { transform: scale(0.97); }
.cover-wrap { position: relative; width: 100%; }
.cover-img { width: 100%; display: block; }
.cover-ph {
  width: 100%; aspect-ratio: 3 / 4;
  display: flex; align-items: center; justify-content: center;
}
.ph-text { font-size: 26px; color: rgba(255,255,255,0.75); letter-spacing: 4px; }
.card-info { padding: 7px 8px 9px; }
.card-name { font-size: 12.5px; color: #333; font-weight: 500; }
.card-meta { margin-top: 3px; font-size: 10px; color: #b0b0b0; }

.badge {
  position: absolute; top: 6px; left: 6px;
  font-size: 9px; padding: 2px 6px; border-radius: 8px; color: #fff; line-height: 1.4;
}
.badge-free { background: linear-gradient(135deg, #f5a623, #e8477c); }
.badge-vip { background: rgba(0,0,0,0.55); }
.badge-co { background: linear-gradient(135deg, #7b5cff, #e8477c); }

.wf-load-more, .wf-no-more { column-span: all; text-align: center; padding: 18px; }
.wf-no-more { color: #ccc; font-size: 11px; }
.wf-empty { column-span: all; padding: 26px 8px; }

.img-ph-1 { background: linear-gradient(135deg, #FFE4E1, #FFC0CB); }
.img-ph-2 { background: linear-gradient(135deg, #E8D5B7, #D4A574); }
.img-ph-3 { background: linear-gradient(135deg, #D4E6F1, #AED6F1); }
.img-ph-4 { background: linear-gradient(135deg, #F5CBA7, #F0B27A); }
.img-ph-5 { background: linear-gradient(135deg, #E8DAEF, #D2B4DE); }
.img-ph-6 { background: linear-gradient(135deg, #D5F5E3, #A9DFBF); }

/* ===== chips ===== */
.style-grid { display: flex; flex-wrap: wrap; gap: 10px; padding: 8px 16px 24px; }
.style-chip {
  padding: 8px 18px; border-radius: 20px; font-size: 13px; color: #666;
  background: #f5f0eb; border: 1px solid transparent; font-family: inherit;
}
.style-chip.selected { color: #C41E3A; background: #FFF0F0; border-color: #C41E3A; }

/* ===== 共建联盟 ===== */
.co-panel { padding: 4px 16px 20px; }
.co-step { display: flex; gap: 12px; padding: 10px 0; }
.co-idx {
  flex: 0 0 22px; height: 22px; border-radius: 50%;
  background: #FFF0F0; color: #C41E3A; font-size: 12px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}
.co-t { font-size: 14px; color: #2b2b2b; font-weight: 600; }
.co-d { margin-top: 2px; font-size: 12px; color: #999; line-height: 1.5; }
.co-note { margin: 10px 0 0; font-size: 11px; color: #bbb; text-align: center; }
</style>
