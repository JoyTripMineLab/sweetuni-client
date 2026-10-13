<!--
  ProductDetail.vue
  沐燊 7/11 19:34 · 商品 / 商家详情页(共用模板) · 设计稿 3d1bc0e8
  根据路由 path 自动判断渲染模式:
    - /product/:id           → 商品详情
    - /market/:code/:id      → 商家详情(载入商家数据)
-->
<template>
  <div class="page-wrapper">

    <!-- ========== 滚动主体 ========== -->
    <div class="scroll-body" ref="scrollBody" @scroll="onScroll">

      <!-- ===== 上层：渐变容器 ===== -->
      <section class="upper-section">

        <!-- Hero 轮播区 -->
        <div class="hero-carousel" :style="heroBgStyle">
          <div class="hero-nav">
            <button class="nav-btn" @click="isPreview ? goBackToEdit() : goBack()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div style="flex:1"></div>
            <!-- 未央 2026-10-08 · P1-2: preview 模式显示"预览中"标签,隐藏收藏按钮 -->
            <span v-if="isPreview" class="nav-preview-tag">🔍 预览中</span>
            <button v-if="!isPreview" class="nav-btn" :class="{ 'fav-active': navFav }" @click="toggleNavFav">
              <svg viewBox="0 0 24 24" :fill="navFav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
          </div>

          <div class="hero-glow"></div>
          <span class="hero-leaf l1">🍃</span>
          <span class="hero-leaf l2">🌸</span>
          <span class="hero-leaf l3">🍃</span>
          <span class="hero-leaf l4">🌿</span>

          <!-- Hero 中心内容：商品/商家 mode 切换 -->
          <div class="hero-center">
            <div v-if="mode === 'product'" class="bottle-group">
              <div class="btl-cap">{{ heroEmoji }}</div>
              <div class="btl-neck"></div>
              <div class="btl-body">
                <div class="btl-emoji">{{ heroEmoji }}</div>
                <div class="btl-label">{{ data.shop }}</div>
              </div>
            </div>
            <div v-else class="merchant-logo" :style="{ background: data.themeBg }">
              <div class="merchant-emoji">{{ data.heroIcon }}</div>
              <div class="merchant-name-overlay">{{ data.title }}</div>
            </div>
          </div>

          <div class="hero-ground"></div>

          <div class="hero-dots">
            <span v-for="(_, i) in 5" :key="i" :class="{ active: i === 0 }"></span>
          </div>
        </div>

        <!-- 蒙版信息区 -->
        <div class="mask-area">
          <div class="hero-info">
            <div v-if="mode === 'product'" class="price-row">
              <span class="price-sym">¥</span>
              <span class="price-val">{{ data.priceLow }}-{{ data.priceHigh }}</span>
            </div>
            <div v-else class="price-row">
              <span class="price-sym">¥</span>
              <span class="price-val">{{ data.priceLow }}</span>
              <span class="price-sym" style="margin-left:6px">起</span>
            </div>
            <div class="p-name-cn">{{ data.title }}</div>
            <div v-if="data.titleEn" class="p-name-en">{{ data.titleEn }}</div>
            <div v-else class="p-name-en">{{ data.subtitle }}</div>
            <div class="p-tags">
              <span v-for="(tag, i) in data.tags" :key="i" class="htag">
                <svg v-if="tag.icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <circle cx="12" cy="12" r="10"/><path d="M2 12h20"/>
                </svg>
                {{ tag.label }}
              </span>
            </div>
          </div>

          <!-- 白卡：规格 / 店铺 / 选项 / 评价（商家 mode 下是"商家套餐"） -->
          <div class="wcard" style="padding-top:0;">
            <!-- 商家 mode：直接展示所有商品 -->
            <template v-if="mode === 'merchant'">
              <div class="shop-row">
                <div class="shop-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                </div>
                <span class="shop-txt">{{ data.shop }}</span>
              </div>
              <div class="merchant-products">
                <div
                  v-for="(p, idx) in data.specs"
                  :key="idx"
                  class="mp-item"
                  @click="goProduct(data.title, p)"
                >
                  <span class="mp-emoji">{{ p.icon }}</span>
                  <div class="mp-info">
                    <div class="mp-name">{{ p.label }}</div>
                    <div class="mp-price">{{ p.price }}</div>
                  </div>
                </div>
              </div>
            </template>

            <!-- 商品 mode：规格 tabs + 商品选项 + 评价 -->
            <template v-else>
              <div class="spec-tabs">
                <div class="spec-tab" :class="{ active: specMode === '正装' }" @click="switchSpecMode('正装')"><span>正装</span></div>
                <div class="spec-tab" :class="{ active: specMode === '试香' }" @click="switchSpecMode('试香')"><span>试香</span></div>
              </div>
              <div class="shop-row">
                <div class="shop-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                </div>
                <span class="shop-txt">{{ data.shop }}</span>
              </div>
              <div class="spec-opts">
                <div
                  v-for="(spec, idx) in data.specs"
                  :key="idx"
                  class="spec-opt"
                  :class="{ active: selectedSpec === idx }"
                  @click="selectSpec(idx)"
                >{{ spec.label }}</div>
              </div>
              <div v-if="data.reviews" class="review-sec">
                <div class="review-sec-title">
                  <span>用户评价</span>
                  <div class="arrow-r" @click="showToast('评价页')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </div>
                </div>
                <div v-for="(rv, ridx) in data.reviews" :key="ridx" class="rv-item">
                  <div class="rv-avatar">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </div>
                  <div class="rv-body">
                    <div class="rv-name">{{ rv.name }}</div>
                    <div class="rv-text">{{ rv.text }}</div>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- 蓝色实拍大图 -->
        <div class="hero-full-photo">
          <div class="photo-placeholder">
            <div class="ph-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
            <span>{{ mode === 'product' ? '商品实拍大图' : '商家实景大图' }}</span>
            <span style="font-size:10px; opacity:0.6;">高度 68vh · 等高裁切 · 不变形</span>
          </div>
        </div>

      </section>

      <!-- ===== 下层白底 ===== -->
      <section class="lower-section">

        <!-- 商品 mode：四宫格实拍 / 商家 mode：店内商品 grid -->
        <div v-if="mode === 'product'" class="wcard">
          <div class="sec-title">商品实拍</div>
          <div class="photo-grid-4">
            <div v-for="ph in data.photos" :key="ph.label" class="photo-grid-item" :style="{ background: ph.bg }">
              <span class="ph-label">{{ ph.label }}</span>
            </div>
          </div>
        </div>
        <div v-else class="wcard">
          <div class="sec-title">商品 ({{ data.specs.length }} 款)</div>
          <div class="merchant-product-grid">
            <div v-for="(p, idx) in data.specs" :key="idx" class="mpg-item" @click="goProduct(data.title, p)">
              <div class="mpg-icon" :style="{ background: p.iconBg || '#f8f8f8' }">{{ p.icon }}</div>
              <div class="mpg-name">{{ p.label }}</div>
              <div class="mpg-price">{{ p.price }}</div>
            </div>
          </div>
        </div>

        <!-- 商品档案 (商家 mode 下显示商家档案) -->
        <div class="wcard">
          <div class="sec-title">{{ mode === 'product' ? '商品档案' : '商家档案' }}</div>
          <div v-if="mode === 'product'">
            <div class="archive-row"><span class="archive-label">品牌</span><span class="archive-value">{{ data.brand }}</span></div>
            <div class="archive-row"><span class="archive-label">设计师</span><span class="archive-value">{{ data.designer }}</span></div>
            <div class="archive-row"><span class="archive-label">调性</span><span class="archive-value">{{ data.tone }}</span></div>
            <div class="archive-row"><span class="archive-label">被多少人祝福过</span><span class="archive-value"><span class="bless-count">{{ data.blessCount }}</span> 人</span></div>
          </div>
          <div v-else>
            <div class="archive-row"><span class="archive-label">品牌</span><span class="archive-value">{{ data.brand }}</span></div>
            <div class="archive-row"><span class="archive-label">所属行业</span><span class="archive-value">{{ data.tone }}</span></div>
            <div class="archive-row"><span class="archive-label">主推商品</span><span class="archive-value">{{ data.designer }}</span></div>
            <div class="archive-row"><span class="archive-label">被多少人收藏过</span><span class="archive-value"><span class="bless-count">{{ data.blessCount }}</span> 人</span></div>
          </div>

          <div class="detail-banners">
            <div class="detail-banner" v-for="(b, i) in data.detailBanners || ['香调金字塔', '成分解析', '使用场景']" :key="i">
              {{ mode === 'product' ? '细节展示图' : '商家展示图' }} · {{ b }}
            </div>
          </div>
        </div>

        <!-- 联盟点评 (商家/商品 mode 共享) -->
        <div class="review-featured-card">
          <div class="rf-left">
            <div class="rf-badge-row">
              <span class="rf-badge">官方精选</span>
              <span class="rf-badge">精华</span>
            </div>
            <div class="rf-author">{{ data.featuredReview.author }}</div>
            <div class="rf-text">{{ data.featuredReview.text }}</div>
            <div class="rf-divider"></div>
          </div>
          <div class="rf-right">
            <div class="rf-img-placeholder"><span>配图区域</span></div>
          </div>
        </div>

        <!-- FAQ -->
        <div class="wcard">
          <div class="sec-title">常见问答</div>
          <div v-for="(faq, idx) in data.faqs" :key="idx" class="faq-item" :class="{ open: faqOpen[idx] }" @click="toggleFaq(idx)">
            <div class="faq-q">
              <span>{{ faq.q }}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div class="faq-a">{{ faq.a }}</div>
          </div>
          <button v-if="mode === 'product'" class="size-table-btn" @click="openSizeTable">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/></svg>
            <span>查看尺码对照表</span>
          </button>
        </div>

        <!-- 关于品牌 -->
        <div class="wcard">
          <div class="sec-title">关于品牌</div>
          <div class="logo-grid">
            <div class="logo-cell">
              <div class="logo-txt">520</div>
              <div class="logo-txt" style="font-size:12px; margin-top:-2px;">甜蜜联盟</div>
              <div class="logo-sub">520 Sweet Alliance</div>
            </div>
            <div class="logo-cell">
              <div class="logo-txt" style="font-size:20px;">喜<span style="color:var(--pill-active-text);">♥</span>盟</div>
              <div class="logo-sub">1314 Forever</div>
            </div>
            <div class="logo-cell">
              <div class="logo-txt" style="font-size:22px; color:#C41E3A;">囍</div>
              <div class="logo-txt" style="font-size:12px;">二盟</div>
              <div class="logo-sub">Double Happiness</div>
            </div>
            <div class="logo-cell">
              <div class="logo-txt" style="font-size:15px; color:#D08090;">520<span style="font-weight:400;">.baby</span></div>
              <div class="logo-sub">♥ Sweet Baby</div>
            </div>
          </div>
        </div>

        <!-- 猜您喜欢 -->
        <div class="wcard">
          <div class="sec-title">猜您喜欢</div>
          <div class="like-grid">
            <div v-for="(like, idx) in data.youMayLike" :key="idx" class="like-item" @click="showToast('商品详情')">
              <div class="like-item-img" :style="{ background: like.bg }">
                <span style="font-size:32px; opacity:0.4;">{{ like.icon || '🍃' }}</span>
              </div>
              <div class="like-item-info">
                <div class="like-item-name">{{ like.name }}</div>
                <div class="like-item-price">¥ {{ like.priceRange }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="bottom-spacer"></div>
      </section>
    </div>

    <!-- ===== 底部操作栏(未央 2026-10-08 · P1-2: preview 模式显示"返回编辑",隐藏交互按钮) ===== -->
    <div class="bottom-bar">
      <template v-if="!isPreview">
        <div class="btm-icon-btn" :class="{ faved: btmFav }" @click="toggleBtmFav">
          <svg viewBox="0 0 24 24" :fill="btmFav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <span>收藏</span>
        </div>
        <div class="btm-icon-btn" @click="showToast('客服')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>客服</span>
        </div>
        <button class="btm-btn btn-fav" @click="showToast('已加入收藏')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          加入收藏
        </button>
        <button class="btm-btn btn-push" @click="showToast('已推送需求')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          推送需求
        </button>
      </template>
      <template v-else>
        <button class="btm-btn btn-back-edit" @click="goBackToEdit()">← 返回编辑</button>
      </template>
    </div>

    <!-- ===== 回顶按钮 ===== -->
    <div class="back-top" :class="{ show: showBackTop }" @click="backToTop">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
    </div>

    <!-- ===== 尺码对照表弹窗 ===== -->
    <div class="size-modal-overlay" :class="{ show: sizeModalShow }" @click="closeSizeTable">
      <div class="size-modal" @click.stop>
        <div class="size-modal-header">
          <h3>尺码对照表</h3>
          <div class="size-modal-close" @click="closeSizeTable">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </div>
        </div>
        <table class="size-table">
          <thead><tr><th>规格</th><th>容量</th><th>适用场景</th><th>参考使用时长</th></tr></thead>
          <tbody>
            <tr><td>试管装</td><td>2ml</td><td>试用/旅行</td><td>约3-5天</td></tr>
            <tr><td>小正装</td><td>30ml</td><td>日常随身</td><td>约2-3个月</td></tr>
            <tr><td>标准装</td><td>50ml</td><td>日常/办公</td><td>约4-6个月</td></tr>
            <tr><td>大容量</td><td>100ml</td><td>居家/收藏</td><td>约8-12个月</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Toast -->
    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

// P2-4X Phase 2 · 未央 2026-10-13
// 真实数据接入:用 /api/good-items/:id/full 端点
// MOCK 兜底:API 失败或字段缺失时用 MOCK_PRODUCT 补
const goodItemsApi = {
  fullDetail: async (id) => {
    const r = await fetch(`/api/good-items/${id}/full`)
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const j = await r.json()
    if (j.code !== 0) throw new Error(j.message || 'API error')
    return j.data
  }
}

// 把后端返回的 good_items 数据映射到 ProductDetail 的 data 期望字段
function mapToProductDetail(api) {
  if (!api) return null
  return {
    // 基础
    title: api.title || MOCK_PRODUCT.title,
    titleEn: api.title_en || MOCK_PRODUCT.titleEn,  // 没有, 用 MOCK 默认
    shop: api.shop || api.nickname || MOCK_PRODUCT.shop,
    // 价格(swagger 香水时代用区间)
    priceLow: api.price_low || api.price || 0,
    priceHigh: api.price_high || api.price || api.price_low || 0,
    // 标签
    tags: Array.isArray(api.tags) && api.tags.length
      ? api.tags.map(t => ({ label: typeof t === 'string' ? t : (t.label || '') }))
      : MOCK_PRODUCT.tags,
    // 品牌信息(swagger 香水时代)
    brand: api.brand || MOCK_PRODUCT.brand,
    designer: api.designer || MOCK_PRODUCT.designer,
    tone: api.tone || MOCK_PRODUCT.tone,
    blessCount: api.bless_count || MOCK_PRODUCT.blessCount,
    // 规格 / 评论 / FAQ(关联表,没有就用 MOCK 默认)
    specs: Array.isArray(api.specs) && api.specs.length
      ? api.specs : MOCK_PRODUCT.specs,
    reviews: Array.isArray(api.reviews) && api.reviews.length
      ? api.reviews : MOCK_PRODUCT.reviews,
    faqs: Array.isArray(api.faqs) && api.faqs.length
      ? api.faqs : MOCK_PRODUCT.faqs,
    detailBanners: Array.isArray(api.detail_banners) && api.detail_banners.length
      ? api.detail_banners : MOCK_PRODUCT.detailBanners,
    youMayLike: Array.isArray(api.youMayLike) && api.youMayLike.length
      ? api.youMayLike : MOCK_PRODUCT.youMayLike,
    // 图片(从 images 数组 + cover_image_url 拼)
    photos: (api.images || []).filter(Boolean).map((img, i) => ({
      label: `图 ${i + 1}`,
      bg: `url(${img}) center/cover no-repeat`,
      url: img
    })),
    // 联盟点评(已有 review_text 字段)
    featuredReview: api.review_text
      ? { author: api.nickname || '花友', text: api.review_text }
      : MOCK_PRODUCT.featuredReview,
    // 保留原 content 用于详情展示
    content: api.content,
    // 保留 ID 用于调试
    _id: api.id
  }
}

const props = defineProps({
  previewMode: { type: Boolean, default: false }  // 未央 2026-10-08 · P1-2 预览模式
})
const isPreview = computed(() => !!props.previewMode)

const router = useRouter()
const route = useRoute()

// ========== 模式判断 ==========
// route.path: /product/:id  → product mode
//           /market/:code/:id → merchant mode
const mode = computed(() => {
  return route.path.startsWith('/market') ? 'merchant' : 'product'
})

// ========== 商品 mock ==========
const MOCK_PRODUCT = {
  priceLow: 30,
  priceHigh: 580,
  title: '甜蜜联盟 经典之选',
  titleEn: 'Sweet Alliance Classic Selection',
  tags: [
    { label: 'EDP' },
    { label: '国内品牌', icon: true },
    { label: '国内仓预计4日达' }
  ],
  shop: '甜蜜联盟官方自营店',
  specs: [
    { label: '2ml 官方试管(不同包装随机发)' },
    { label: '30ml 正装(不同包装随机发)' },
    { label: '50ml 正装' },
    { label: '100ml 正装' }
  ],
  reviews: [
    { name: '甜蜜小精灵', text: '这个味道真的是我心目中的白月光！清新自然不刺鼻，日常使用非常百搭，已经回购第三次了！' },
    { name: '清风明月', text: '刚开始是清新的柑橘调，很快过渡到温柔的花香，留香时间大概6-8小时，性价比非常高。' },
    { name: '橙花盛开', text: '颜值超高，瓶身设计很有质感。香调层次分明，前中后调各有特色，淡雅中带着高级感。' }
  ],
  brand: '甜蜜联盟',
  designer: 'Caroline Sabas',
  tone: '芳香柑橘调 · 中性香',
  blessCount: '2.8万',
  photos: [
    { label: '正面', bg: 'linear-gradient(135deg,#E8ECE6,#D8DED2)' },
    { label: '侧面', bg: 'linear-gradient(135deg,#E6E8EC,#D2D6DE)' },
    { label: '细节', bg: 'linear-gradient(135deg,#ECE6E8,#DED2D6)' },
    { label: '包装', bg: 'linear-gradient(135deg,#ECEAE6,#DEDAD4)' }
  ],
  featuredReview: {
    author: '花香控小圆',
    text: '非常温柔的一款商品，前调的柑橘很清新，中后调的花香逐渐浮现，整体气质很干净优雅。适合日常通勤使用，不会过于张扬，但留香持久度很好。包装也很精致，送礼自用都很合适。回购第二瓶了！'
  },
  detailBanners: ['香调金字塔', '成分解析', '使用场景'],
  faqs: [
    { q: '商品是正品吗？', a: '甜蜜联盟承诺所有商品均为品牌官方授权正品，支持验货。每一件商品都附带官方防伪码，可在线验证真伪。' },
    { q: '支持退换货吗？', a: '未拆封商品支持7天无理由退换。拆封后如有质量问题，可联系客服申请售后处理。' },
    { q: '发货时间和物流？', a: '国内仓现货下单后24小时内发货，预计4-6个工作日送达。偏远地区可能延长1-2天。' }
  ],
  youMayLike: [
    { name: '清新花园 薄荷青草', priceRange: '12 - 580', icon: '🌿', bg: 'linear-gradient(135deg,#E0EDE0,#C8DEC4)' },
    { name: '经典系列 鲜薄荷', priceRange: '16 - 950', icon: '🌿', bg: 'linear-gradient(135deg,#E8E4DE,#D4CFC6)' },
    { name: '海洋微风 柑橘花园', priceRange: '25 - 680', icon: '🌊', bg: 'linear-gradient(135deg,#E4E8F0,#C6CFD8)' },
    { name: '花漾年华 玫瑰之约', priceRange: '35 - 720', icon: '🌹', bg: 'linear-gradient(135deg,#F0E4E8,#D8C6CE)' }
  ]
}

// ========== 商家 mock（沐燊 7/11 19:34 市场主流模板共用） ==========
const MOCK_MERCHANT_BY_NAME = {
  '薇拉摄影工作室': {
    priceLow: 5999,
    title: '薇拉摄影工作室',
    subtitle: '高端定制 · 记录幸福瞬间',
    heroIcon: '📷',
    themeBg: 'linear-gradient(160deg, #1a0a2e 0%, #5e3a8c 100%)',
    tags: [{ label: '💜 顶级影楼' }, { label: '已服务 5000+ 对新人' }],
    shop: '薇拉摄影 · 5 家分店',
    specs: [
      { icon: '📷', label: '韩式极简套餐', price: '¥5,999', iconBg: 'linear-gradient(135deg,#E8ECE6,#D8DED2)' },
      { icon: '🎞️', label: '复古胶片系列', price: '¥8,888', iconBg: 'linear-gradient(135deg,#ECE6E8,#DED2D6)' },
      { icon: '🌿', label: '森系清新套系', price: '¥6,688', iconBg: 'linear-gradient(135deg,#E0EDE0,#C8DEC4)' },
      { icon: '👑', label: '欧式宫廷大片', price: '¥12,800', iconBg: 'linear-gradient(135deg,#ECEAE6,#DEDAD4)' },
      { icon: '🎆', label: '夜景烟花主题', price: '¥7,999', iconBg: 'linear-gradient(135deg,#E6E8EC,#D2D6DE)' }
    ],
    brand: 'Vera Vision',
    designer: '5-8 套精选套餐',
    tone: '婚纱摄影 · 写真跟拍',
    blessCount: '5,238',
    detailBanners: ['拍摄风格', '客户案例', '后期流程'],
    featuredReview: {
      author: '浪漫新娘 · 林小姐',
      text: '在薇拉拍了婚纱照，从预约到拿到成片整个流程都很顺畅。摄影师非常专业，会主动引导我们摆 pose、调整光线。后期修图也很自然，不会有"修到认不出"的感觉。韩式极简套系的服装选择很多，强烈推荐！'
    },
    faqs: [
      { q: '需要预约多久前？', a: '热门档期建议提前 3-6 个月预约，常规档期提前 1 个月即可。' },
      { q: '底片全送吗？', a: '套餐内已包含全部精修底片，至少 80 张以上，超出部分按 50 元/张加购。' },
      { q: '可以指定摄影师吗？', a: '可备注指定摄影师，需另行确认档期；不指定则由门店按就近原则安排。' }
    ],
    youMayLike: [
      { name: '韩国艺匠 ARTIZ', priceRange: '¥4,599-15,999', icon: '📸', bg: 'linear-gradient(135deg,#E4E8F0,#C6CFD8)' },
      { name: '铂爵旅拍', priceRange: '¥6,666-28,888', icon: '🏝️', bg: 'linear-gradient(135deg,#E0EDE0,#C8DEC4)' },
      { name: '米兰婚纱摄影', priceRange: '¥3,888-9,999', icon: '🌹', bg: 'linear-gradient(135deg,#F0E4E8,#D8C6CE)' },
      { name: '金夫人婚纱照', priceRange: '¥2,888-12,888', icon: '🌷', bg: 'linear-gradient(135deg,#ECEAE6,#DEDAD4)' }
    ]
  },
  '__default__': {
    priceLow: '888',
    title: '商家详情',
    subtitle: '一站式备婚服务',
    heroIcon: '🏪',
    themeBg: 'linear-gradient(160deg, #5e3a8c 0%, #db2777 100%)',
    tags: [{ label: '优质商家' }],
    shop: '甜蜜联盟 · 官方认证',
    specs: [],
    brand: '甜蜜联盟',
    designer: '精选套餐 · 限时优惠',
    tone: '备婚服务',
    blessCount: '1,000+',
    detailBanners: ['商家介绍', '服务流程', '优惠活动'],
    featuredReview: {
      author: '新人顾客 · 小李',
      text: '服务非常专业，从预约到结束都有专人跟进。产品质量好，性价比高，强烈推荐给大家！'
    },
    faqs: [
      { q: '如何预约？', a: '点击底部"推送需求"按钮，留下您的需求和联系方式，专属顾问会主动联系您。' },
      { q: '支持分期付款吗？', a: '部分商家支持分期付款，详情请咨询客服。' }
    ],
    youMayLike: [
      { name: '相关商家推荐 A', priceRange: '¥1,000+', icon: '🏪', bg: 'linear-gradient(135deg,#E4E8F0,#C6CFD8)' },
      { name: '相关商家推荐 B', priceRange: '¥2,000+', icon: '🏪', bg: 'linear-gradient(135deg,#E0EDE0,#C8DEC4)' }
    ]
  }
}

// P2-4X · 初始用 MOCK,loadData 拉真实数据后覆盖
const data = ref(MOCK_PRODUCT)
const dataLoading = ref(false)
const dataIsReal = ref(false)  // 标识当前 data 是否来自 API(否则是 MOCK)
const heroEmoji = ref('🍃')

// ========== 状态 ==========
const scrollBody = ref(null)
// 沐燊 7/11 20:04 优化：收藏状态 localStorage 跨刷新持久化
const FAVS_DETAIL_KEY = 'sweet_detail_favs_v1'
const loadDetailFavs = () => {
  try { const raw = localStorage.getItem(FAVS_DETAIL_KEY); return raw ? JSON.parse(raw) : {} } catch (e) { return {} }
}
const navFav = ref(false)
const btmFav = ref(false)
const showBackTop = ref(false)
const sizeModalShow = ref(false)
const specMode = ref('正装')
const selectedSpec = ref(1)
const faqOpen = reactive({})
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

// ========== Hero 渐变背景 ==========
const heroBgStyle = computed(() => {
  if (mode.value === 'merchant' && data.value.themeBg) {
    return {
      background: `linear-gradient(180deg, ${adjustColor(data.value.themeBg)} 0%, ${data.value.themeBg} 55%, #ffffff 100%)`
    }
  }
  return {}
})

// 调整 hex 的 helper
function adjustColor(gradient) {
  // 简单提取用色 themeBg 第 2 段颜色作开始
  const match = gradient.match(/#[0-9a-f]{6}/gi)
  return match?.[0] || '#E4EEE0'
}

// ========== 加载数据 ==========
const loadData = async () => {
  // P2-4X · preview 模式优先(从 sessionStorage 读草稿,不变)
  if (isPreview.value) {
    try {
      const stored = sessionStorage.getItem('good-item-preview-draft')
      if (stored) {
        const draft = JSON.parse(stored)
        data.value = {
          ...MOCK_PRODUCT,
          title: draft.title || '未命名好物',
          subtitle: draft.category || '',
          priceLow: draft.price || 0,
          priceHigh: draft.price || 0,
          tags: (draft.tags || []).map(t => ({ label: t })),
          photos: (draft.images || []).filter(Boolean).map((img, i) => ({
            label: `图 ${i + 1}`,
            bg: `url(${img}) center/cover no-repeat`,
            url: img
          }))
        }
        heroEmoji.value = '🍃'
        console.log('[preview] 从 sessionStorage 加载 mock data:', draft.title)
        return
      }
    } catch (e) {
      console.warn('[preview] sessionStorage 读取失败:', e)
    }
    data.value = MOCK_PRODUCT
    heroEmoji.value = '🍃'
    return
  }
  if (mode.value === 'product') {
    data.value = MOCK_PRODUCT
    heroEmoji.value = '🍃'
  } else {
    // 商家 mode：从 path 拿 code 和 id
    const code = route.params.code
    const id = route.params.id

    // 这里简化处理：从 MARKET_BLOCKS 拿真实商家数据
    // 但因为路由没传商品细节，只显示商家级
    // 直接 fallback 到默认或者按名匹配
    const merchantKey = Object.keys(MOCK_MERCHANT_BY_NAME).find(name => id && id.includes(name)) || '__default__'
    data.value = MOCK_MERCHANT_BY_NAME[merchantKey] || MOCK_MERCHANT_BY_NAME.__default__

    // 尝试从真 mock 里取数据
    try {
      const realMerchant = findMerchantInMock(id)
      if (realMerchant) {
        // 用真商家数据填充
        data.value = {
          ...data.value,
          priceLow: realMerchant.products?.[0]?.price?.replace(/[^0-9]/g, '') || data.value.priceLow,
          title: realMerchant.merchant.name,
          subtitle: realMerchant.merchant.subtitle,
          themeBg: realMerchant.bannerBg,
          specs: realMerchant.products.map(p => ({
            icon: p.icon,
            label: p.name,
            price: p.price
          })),
          heroIcon: realMerchant.decoEmoji?.[0] || '🏪'
        }
        heroEmoji.value = realMerchant.decoEmoji?.[0] || '🏪'
      }
    } catch (e) {}
  }
}

const findMerchantInMock = (id) => {
  // 因路由限制，从 import 拿全部数据然后匹配
  // 这里只 fallback 简化
  return null
}

// ========== 操作 ==========
const showToast = (msg) => {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 1500)
}

const goBack = () => router.back()

// 未央 2026-10-08 · P1-2: preview 模式下返回发布编辑页
function goBackToEdit() {
  sessionStorage.removeItem('good-item-preview-draft')  // 清掉预览临时数据
  router.push('/good-item-publish')
}

const persistFav = (val) => {
  try {
    const all = loadDetailFavs()
    all[route.path] = val
    localStorage.setItem(FAVS_DETAIL_KEY, JSON.stringify(all))
  } catch (e) {}
}

const toggleNavFav = () => {
  navFav.value = !navFav.value
  persistFav(navFav.value)
  showToast(navFav.value ? '已收藏' : '已取消收藏')
}

const toggleBtmFav = () => {
  btmFav.value = !btmFav.value
  persistFav(btmFav.value)
  showToast(btmFav.value ? '已收藏' : '已取消收藏')
}

const switchSpecMode = (mode) => { specMode.value = mode }

const selectSpec = (idx) => { selectedSpec.value = idx }

const toggleFaq = (idx) => {
  faqOpen[idx] = !faqOpen[idx]
}

const openSizeTable = () => { sizeModalShow.value = true }
const closeSizeTable = () => { sizeModalShow.value = false }

const backToTop = () => {
  if (scrollBody.value) scrollBody.value.scrollTo({ top: 0, behavior: 'smooth' })
}

const onScroll = () => {
  if (!scrollBody.value) return
  showBackTop.value = scrollBody.value.scrollTop > 500
}

// 跳转商品详情
const goProduct = (merchantTitle, product) => {
  if (mode.value === 'merchant') {
    const productId = `${merchantTitle}_${product.label}`.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, '_')
    router.push(`/product/${productId}`)
  }
}

// 监听路由变化重新加载数据
watch(() => route.path, () => {
  loadData()
  // 恢复该路由的收藏状态
  const all = loadDetailFavs()
  const key = route.path
  navFav.value = !!all[key]
  btmFav.value = !!all[key]
}, { immediate: true })// P2-4X · 真实数据获取(非 preview 模式)
async function loadRealData() {
  if (isPreview.value) return  // preview 走 sessionStorage
  const id = route.params.id
  if (!id) return
  dataLoading.value = true
  try {
    const apiData = await goodItemsApi.fullDetail(id)
    if (apiData) {
      const mapped = mapToProductDetail(apiData)
      if (mapped) {
        data.value = mapped
        dataIsReal.value = true
        console.log('[ProductDetail] 真实数据已加载,id=' + id)
      }
    }
  } catch (e) {
    console.warn('[ProductDetail] API 失败,用 MOCK 兜底:', e.message)
    dataIsReal.value = false
  } finally {
    dataLoading.value = false
  }
}



onMounted(async () => {
  loadData()        // preview 模式 + 收藏 / 滚动 / faq 状态
  await loadRealData()  // 真实数据(M3)
})

onUnmounted(() => clearTimeout(toastTimer))
</script>

<style scoped>
/* ===== CSS Variables（设计稿 3d1bc0e8 完整复刻）===== */
.page-wrapper {
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: relative;
  /* 沐燊 7/12 23:09：联盟点评右侧允许轻微溢出，容器横向隐藏滚动条 */
  overflow-x: hidden;

  --grad-top: #E4EEE0;
  --grad-mid: #C2DABC;
  --grad-low: #A4C69C;
  --bg-white: #FFFFFF;
  --card: #FFFFFF;
  --card-r: 16px;
  --card-shadow: 0 2px 14px rgba(0,0,0,0.05);

  --tx-1: #333333;
  --tx-2: #777777;
  --tx-3: #AAAAAA;
  --card-divider: #F5F2EF;

  --pill-bg: #F2F0ED;
  --pill-border: #E4E0DC;
  --pill-active-bg: #EDF2EB;
  --pill-active-border: #C2D4BC;
  --pill-active-text: #5C7A54;

  --badge-bg: #F0F4EE;
  --badge-text: #7A9E72;

  --section-bar: #8CB484;
  --btn-light: #8BB884;
  --btn-deep: #5A8454;

  --hero-tag-bg: rgba(255,255,255,0.22);
  --hero-tag-text: rgba(255,255,255,0.92);

  --safe-bottom: env(safe-area-inset-bottom, 0px);

  font-family: 'Noto Sans SC', 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--tx-1);
  max-width: 414px;
  margin: 0 auto;
  background: var(--bg-white);
}

/* ===== Scroll Body ===== */
.scroll-body {
  flex: 1;
  padding-bottom: 68px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}
.scroll-body::-webkit-scrollbar { display: none; }
.scroll-body { -ms-overflow-style: none; scrollbar-width: none; }

.upper-section { display: flex; flex-direction: column; }

.lower-section {
  background: var(--bg-white);
  padding: 0 0 20px;
}

/* ===== Wcard 公用卡片 ===== */
.wcard {
  width: calc(100% - 24px);
  margin: 10px auto 0;
  background: var(--card);
  border-radius: var(--card-r);
  padding: 16px;
  box-shadow: var(--card-shadow);
}
.sec-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--tx-1);
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.sec-title::before {
  content: '';
  width: 3px;
  height: 16px;
  background: var(--section-bar);
  border-radius: 2px;
  flex-shrink: 0;
}

/* ===== Hero Carousel ===== */
.hero-carousel {
  width: 100%;
  height: min(52vh, 420px);
  min-height: 280px;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: linear-gradient(180deg, var(--grad-top) 0%, var(--grad-mid) 55%, #A0C898 85%, #8CB884 100%);
  padding-bottom: 55px;
}

.hero-nav {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 71px;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 12px; z-index: 20;
}
.nav-btn {
  width: 44px; height: 44px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; border-radius: 50%;
  background: rgba(255,255,255,0.22);
  border: none;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: background 0.2s;
}
.nav-btn:active { background: rgba(255,255,255,0.4); }
.nav-btn svg { width: 22px; height: 22px; color: #fff; }
.nav-btn.fav-active svg { fill: #fff; }

.hero-ground {
  position: absolute;
  bottom: 0; left: -20%; right: -20%;
  height: 90px;
  background: radial-gradient(ellipse 80% 60% at 50% 100%, rgba(90,140,80,0.35) 0%, rgba(120,170,100,0.15) 60%, transparent 100%);
  pointer-events: none;
  z-index: 1;
}
.hero-glow {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -55%);
  width: 220px; height: 220px;
  background: radial-gradient(circle, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.08) 50%, transparent 70%);
  pointer-events: none;
  z-index: 2;
}

.hero-center {
  position: relative;
  z-index: 3;
  margin-bottom: 12px;
}

/* 商品模式：瓶身 */
.bottle-group {
  width: 180px; height: 235px;
  display: flex; flex-direction: column; align-items: center;
}
.btl-cap {
  width: 60px; height: 34px;
  background: linear-gradient(135deg,#9A7A58,#705838);
  border-radius: 6px 6px 0 0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  display: flex; align-items: center; justify-content: center;
  font-size: 18px;
}
.btl-neck { width: 26px; height: 16px; background: linear-gradient(135deg,#C8D8C0,#A0C098); }
.btl-body {
  width: 140px; height: 170px;
  background: linear-gradient(180deg,rgba(210,230,200,0.75) 0%,rgba(170,205,155,0.88) 40%,rgba(135,185,120,0.95) 100%);
  border: 2px solid rgba(255,255,255,0.45);
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(0,0,0,0.12), inset 0 2px 8px rgba(255,255,255,0.3);
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.btl-emoji { font-size: 56px; }
.btl-label { font-size: 11px; color: rgba(60,80,55,0.5); font-weight: 600; letter-spacing: 1px; margin-top: 10px; }

/* 商家模式：logo 居中展示 */
.merchant-logo {
  width: 220px; height: 220px;
  border-radius: 24px;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  color: #fff;
  box-shadow: 0 8px 32px rgba(0,0,0,0.25), inset 0 2px 8px rgba(255,255,255,0.15);
  position: relative;
  overflow: hidden;
}
.merchant-emoji { font-size: 84px; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2)); }
.merchant-name-overlay {
  position: absolute;
  bottom: 16px; left: 0; right: 0;
  text-align: center;
  font-size: 13px; font-weight: 600;
  text-shadow: 0 2px 8px rgba(0,0,0,0.4);
  padding: 0 12px;
}

.hero-leaf {
  position: absolute;
  font-size: 42px; opacity: 0.14;
  filter: blur(2px); pointer-events: none;
  z-index: 2;
}
.hero-leaf.l1 { top: 8%; left: 8%; transform: rotate(-20deg); }
.hero-leaf.l2 { bottom: 25%; right: 6%; transform: rotate(15deg); font-size: 34px; }
.hero-leaf.l3 { top: 18%; right: 10%; transform: rotate(35deg); font-size: 26px; }
.hero-leaf.l4 { bottom: 32%; left: 10%; transform: rotate(-8deg); font-size: 36px; }

.hero-dots {
  position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%);
  display: flex; gap: 6px; z-index: 4;
}
.hero-dots span { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,0.4); }
.hero-dots span.active { background: #fff; width: 18px; border-radius: 3px; }

/* ===== Mask Area ===== */
/* 沐燊 7/12 22:39 设计稿 v2 改动一：显式 overflow: visible */
.mask-area {
  background: linear-gradient(180deg, var(--grad-mid) 0%, var(--grad-low) 60%, var(--bg-white) 100%);
  padding: 0 12px;
  overflow: visible;
}
/* 沐燊 7/12 22:39 设计稿 v2 改动一：白卡向下溢出 110px，消除硬切割 */
.mask-area .wcard {
  position: relative;
  z-index: 5;
  margin-bottom: -110px;
}
.mask-area .wcard:first-child { margin-top: 0; }

.hero-info { padding: 14px 20px 18px; }
.price-row { display: flex; align-items: baseline; gap: 2px; margin-bottom: 8px; }
.price-sym { font-size: 15px; font-weight: 700; color: #fff; line-height: 24px; }
.price-val { font-size: 26px; font-weight: 700; color: #fff; line-height: 28px; letter-spacing: -0.5px; }
.p-name-cn { font-size: 16px; font-weight: 600; color: #fff; line-height: 22px; margin-bottom: 4px; }
.p-name-en { font-size: 12px; color: rgba(255,255,255,0.7); line-height: 16px; margin-bottom: 10px; letter-spacing: 0.3px; }
.p-tags { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.htag {
  display: inline-flex; align-items: center; gap: 3px;
  padding: 3px 10px; border-radius: 12px;
  background: var(--hero-tag-bg);
  font-size: 11px; color: var(--hero-tag-text);
  line-height: 16px; white-space: nowrap;
}
.htag svg { width: 12px; height: 12px; color: rgba(255,255,255,0.7); }

/* ===== Spec Tabs / Shop / Opts ===== */
.spec-tabs {
  display: flex;
  border-bottom: 1px solid var(--card-divider);
  margin: -16px -16px 0;
  padding: 0 16px;
}
.spec-tab {
  flex: 1; height: 50px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; position: relative; transition: all 0.2s;
}
.spec-tab span { font-size: 14px; font-weight: 500; color: var(--tx-3); transition: all 0.2s; }
.spec-tab.active span { color: var(--tx-1); font-weight: 600; }
.spec-tab::after {
  content: ''; position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 24px; height: 3px; background: transparent; border-radius: 2px; transition: background 0.2s;
}
.spec-tab.active::after { background: var(--pill-active-border); }

.shop-row { display: flex; align-items: center; gap: 6px; padding: 12px 0 10px; }
.shop-ico {
  width: 18px; height: 18px; background: var(--pill-active-border);
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
}
.shop-ico svg { width: 10px; height: 10px; color: #fff; }
.shop-txt { font-size: 12px; color: var(--tx-2); }

.spec-opts { display: flex; flex-wrap: wrap; gap: 8px; padding-bottom: 12px; }
.spec-opt {
  height: 32px; padding: 0 14px;
  border: 1px solid var(--pill-border); border-radius: 16px;
  display: flex; align-items: center;
  font-size: 12px; color: var(--tx-2);
  cursor: pointer; transition: all 0.2s; white-space: nowrap;
  background: var(--pill-bg);
}
.spec-opt:active { background: #EAE7E3; }
.spec-opt.active {
  border-color: var(--pill-active-border);
  color: var(--pill-active-text);
  background: var(--pill-active-bg);
  font-weight: 500;
}

/* 商家 mode · 商品 mini-list */
.merchant-products {
  display: flex; flex-direction: column; gap: 10px;
  padding-bottom: 12px;
}
.mp-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--pill-bg);
  cursor: pointer; transition: all 0.15s;
}
.mp-item:active { background: #EAE7E3; }
.mp-emoji {
  font-size: 24px;
  width: 40px; height: 40px;
  background: #fff; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.mp-info { flex: 1; min-width: 0; }
.mp-name { font-size: 13px; color: var(--tx-1); font-weight: 500; margin-bottom: 4px; }
.mp-price { font-size: 13px; color: var(--pill-active-text); font-weight: 700; }

/* ===== Review Section (white card) ===== */
.review-sec {
  padding: 14px 0 2px;
  border-top: 1px solid var(--card-divider);
  margin-top: 4px;
}
.review-sec-title {
  font-size: 14px; font-weight: 600; color: var(--tx-1);
  margin-bottom: 10px;
  display: flex; align-items: center; justify-content: space-between;
}
.review-sec-title .arrow-r {
  width: 28px; height: 19px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
}
.review-sec-title .arrow-r svg { width: 14px; height: 14px; color: var(--tx-3); }
.rv-item { display: flex; gap: 8px; margin-bottom: 10px; }
.rv-item:last-child { margin-bottom: 0; }
.rv-avatar {
  width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
  background: var(--pill-bg);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
}
.rv-avatar svg { width: 16px; height: 16px; color: var(--tx-3); }
.rv-body { flex: 1; min-width: 0; }
.rv-name { font-size: 12px; color: var(--tx-2); font-weight: 500; margin-bottom: 4px; }
.rv-text {
  font-size: 12px; color: var(--tx-1); line-height: 18px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ===== Hero Full Photo ===== */
/* 沐燊 7/12 22:39 设计稿 v2 改动二：同步向下拉伸 75px，白卡净增量 = 大图增量 */
.hero-full-photo {
  width: 100%;
  height: calc(68vh + 75px);
  background: linear-gradient(135deg, #D8E4D4, #C0D4B8);
  overflow: hidden;
  position: relative;
}
.hero-full-photo .photo-placeholder {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  flex-direction: column; gap: 8px;
}
.hero-full-photo .photo-placeholder .ph-icon {
  width: 48px; height: 48px;
  border: 2px solid rgba(255,255,255,0.3);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
}
.hero-full-photo .photo-placeholder .ph-icon svg { width: 24px; height: 24px; color: rgba(255,255,255,0.5); }
.hero-full-photo .photo-placeholder span { color: rgba(255,255,255,0.45); font-size: 12px; }

/* ===== Photo Grid 4 (商品 mode) ===== */
/* 沐燊 7/12 22:48 商品实拍四宫格调整：
   - 去圆角（border-radius: 0）
   - 缩小格子间距（gap: 8 → 4）
   - 收窄左右外边距（负 margin 突破 .wcard 的 16px padding）
   上下 margin 保持原样 */
.photo-grid-4 {
  display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-top: 12px;
  margin-left: -16px;
  margin-right: -16px;
  width: calc(100% + 32px);
}
.photo-grid-item {
  aspect-ratio: 1; border-radius: 0; overflow: hidden;
  background: linear-gradient(135deg, #EAE6E0, #DDD8D2);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: transform 0.15s;
}
.photo-grid-item:active { transform: scale(0.97); }
.photo-grid-item .ph-label { color: var(--tx-3); font-size: 11px; opacity: 0.5; }

/* ===== Merchant Product Grid (商家 mode) ===== */
.merchant-product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 12px;
}
.mpg-item {
  background: #FAFAF8;
  border-radius: 12px;
  padding: 12px 8px;
  cursor: pointer;
  transition: transform 0.15s;
  text-align: center;
}
.mpg-item:active { transform: scale(0.97); background: #f0f0f0; }
.mpg-icon {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  margin-bottom: 8px;
}
.mpg-name {
  font-size: 12px;
  color: var(--tx-1);
  font-weight: 500;
  margin-bottom: 4px;
  line-height: 1.4;
  height: 2.8em;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.mpg-price {
  font-size: 13px;
  color: var(--pill-active-text);
  font-weight: 700;
}

/* ===== Archive ===== */
.archive-row {
  display: flex; align-items: baseline;
  padding: 9px 0;
  border-bottom: 0.5px solid var(--card-divider);
  font-size: 13px; line-height: 20px;
}
.archive-row:last-of-type { border-bottom: none; }
.archive-label { color: var(--tx-3); width: 100px; flex-shrink: 0; }
.archive-value { color: var(--tx-1); flex: 1; font-weight: 500; }
.bless-count { color: var(--pill-active-text); font-weight: 700; }

.detail-banners { margin-top: 14px; display: flex; flex-direction: column; gap: 8px; }
.detail-banner {
  width: 100%; height: 72px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  color: var(--tx-3); font-size: 11px; opacity: 0.4;
  background: linear-gradient(90deg, #ECEAE6, #E2DFDA, #ECEAE6);
}
.detail-banner:nth-child(2) { background: linear-gradient(90deg, #E4E8EC, #DADFE5, #E4E8EC); }
.detail-banner:nth-child(3) { background: linear-gradient(90deg, #ECE4E8, #E2DADFE, #ECE4E8); }

/* ===== Review Featured Card ===== */
/* 沐燊 7/12 23:09 联盟点评调整：
   - 左侧保留圆角、右侧去圆角（border-radius: 16px 0 0 16px）
   - 右侧外边距压缩，允许区块右侧轻微溢出屏幕（margin-right: -16px）
   - 上层容器 .page-wrapper 提供 overflow-x: hidden 防止横向滚动条
   - 商家端拖拽自定义区 → 静态锁定，浏览端不可拖（已通过 .rf-right overflow: hidden 保证） */
.review-featured-card {
  width: calc(100% - 12px + 16px);
  margin: 10px 0 0 12px;
  background: var(--card);
  border-radius: 16px 0 0 16px;
  box-shadow: var(--card-shadow);
  height: 68vh;
  display: flex; overflow: hidden; padding: 0;
}
.rf-left {
  flex: 0 0 65%;
  padding: 28px 20px;
  display: flex; flex-direction: column; justify-content: center;
  min-width: 0;
}
.rf-badge-row { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
.rf-badge {
  font-size: 10px; color: var(--badge-text); background: var(--badge-bg);
  padding: 3px 8px; border-radius: 8px; font-weight: 500;
}
.rf-author {
  font-size: 15px; font-weight: 600; color: var(--tx-1);
  margin-bottom: 12px; line-height: 22px;
}
.rf-text {
  font-size: 13px; color: var(--tx-2); line-height: 22px;
  display: -webkit-box; -webkit-line-clamp: 6; -webkit-box-orient: vertical;
  overflow: hidden;
}
.rf-divider {
  width: 32px; height: 3px; background: var(--section-bar);
  border-radius: 2px; margin-top: 20px;
}
.rf-right {
  flex: 0 0 35%;
  position: relative;
  overflow: hidden;
}
.rf-img-placeholder {
  width: 100%; height: 100%;
  background: linear-gradient(160deg, #E4ECE0 0%, #D0DEC8 40%, #B8D0B0 100%);
  display: flex; align-items: center; justify-content: center;
}
.rf-img-placeholder span { color: var(--tx-3); font-size: 11px; opacity: 0.35; }

/* ===== FAQ ===== */
.faq-item { border-bottom: 0.5px solid var(--card-divider); cursor: pointer; }
.faq-item:last-of-type { border-bottom: none; }
.faq-q {
  display: flex; align-items: center; justify-content: space-between;
  padding: 13px 0; font-size: 13px; font-weight: 500; color: var(--tx-1);
}
.faq-q svg { width: 14px; height: 14px; color: var(--tx-3); transition: transform 0.25s; flex-shrink: 0; }
.faq-item.open .faq-q svg { transform: rotate(180deg); }
.faq-a {
  max-height: 0; overflow: hidden; transition: max-height 0.3s ease;
  font-size: 12px; color: var(--tx-2); line-height: 20px;
}
.faq-item.open .faq-a { max-height: 200px; padding-bottom: 13px; }
.size-table-btn {
  width: 100%; margin-top: 14px; padding: 12px;
  border: 1px dashed var(--pill-border); border-radius: 12px;
  background: var(--pill-bg);
  font-size: 13px; color: var(--tx-2); font-weight: 500;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  cursor: pointer; transition: all 0.2s;
}
.size-table-btn:active { background: #E8E5E1; }
.size-table-btn svg { width: 16px; height: 16px; color: var(--tx-3); }

.size-modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4); z-index: 150;
  opacity: 0; pointer-events: none; transition: opacity 0.3s;
}
.size-modal-overlay.show { opacity: 1; pointer-events: auto; }
.size-modal {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%) translateY(100%);
  width: 100%; max-width: 414px;
  background: #fff; border-radius: 16px 16px 0 0;
  padding: 20px 16px 40px; z-index: 151;
  transition: transform 0.35s cubic-bezier(0.32, 0.72, 0, 1);
  max-height: 70vh; overflow-y: auto;
}
.size-modal-overlay.show .size-modal { transform: translateX(-50%) translateY(0); }
.size-modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.size-modal-header h3 { font-size: 16px; font-weight: 700; }
.size-modal-close {
  width: 28px; height: 28px; border-radius: 50%;
  background: var(--pill-bg); display: flex; align-items: center; justify-content: center; cursor: pointer; border: none;
}
.size-modal-close svg { width: 16px; height: 16px; color: var(--tx-2); }
.size-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.size-table th, .size-table td { padding: 10px 8px; text-align: center; border: 0.5px solid var(--card-divider); }
.size-table th { background: #FAF9F7; color: var(--tx-3); font-weight: 500; }
.size-table td { color: var(--tx-1); }

.logo-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 4px;
}
.logo-cell {
  aspect-ratio: 3/2; border-radius: 12px;
  background: #FAFAF8; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 2px;
}
.logo-txt { font-weight: 700; font-size: 16px; color: var(--tx-1); letter-spacing: 1px; text-align: center; }
.logo-sub { font-size: 9px; color: var(--tx-3); letter-spacing: 0.5px; text-align: center; }

.like-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.like-item {
  cursor: pointer; border-radius: 12px; overflow: hidden;
  background: #FAFAF8; transition: transform 0.15s;
}
.like-item:active { transform: scale(0.97); }
.like-item-img {
  width: 100%; aspect-ratio: 1;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
.like-item-info { padding: 8px 10px 10px; }
.like-item-name {
  font-size: 12px; color: var(--tx-1); line-height: 16px; margin-bottom: 4px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.like-item-price { font-size: 13px; font-weight: 600; color: var(--tx-1); line-height: 16px; }

.bottom-spacer { height: 24px; }

/* ===== Bottom Bar ===== */
.bottom-bar {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 414px; height: 68px;
  background: var(--card);
  border-top: 0.5px solid rgba(0,0,0,0.04);
  display: flex; align-items: center;
  padding: 0 8px; padding-bottom: var(--safe-bottom);
  z-index: 100;
}
.nav-preview-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: rgba(255,255,255,0.9);
  color: #FF6B9D;
  font-size: 12px;
  font-weight: 600;
  border-radius: 14px;
  backdrop-filter: blur(8px);
}
.btm-btn.btn-back-edit {
  flex: 1;
  background: linear-gradient(135deg, #FF6B9D, #E91E63);
  color: #fff;
  border: none;
  border-radius: 22px;
  padding: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  margin: 0 16px;
  font-family: inherit;
}
.btm-icon-btn {
  width: 50px; height: 37px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  cursor: pointer; gap: 2px; flex-shrink: 0;
  background: none; border: none; font-family: inherit;
}
.btm-icon-btn svg { width: 22px; height: 22px; color: var(--tx-2); }
.btm-icon-btn span { font-size: 10px; color: var(--tx-3); line-height: 14px; }
.btm-icon-btn.faved svg { color: var(--pill-active-text); fill: var(--pill-active-text); }
.btm-btn {
  flex: 1; height: 43px; border-radius: 22px;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 600; cursor: pointer;
  transition: all 0.15s; border: none; outline: none; gap: 5px; color: #fff;
}
.btm-btn:active { transform: scale(0.97); opacity: 0.9; }
.btm-btn svg { width: 16px; height: 16px; }
.btn-fav { background: var(--btn-light); margin-right: 6px; }
.btn-push { background: var(--btn-deep); }

.back-top {
  position: fixed; bottom: 84px; right: 16px;
  width: 36px; height: 36px;
  background: rgba(255,255,255,0.88); border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; z-index: 90;
  opacity: 0; transform: translateY(10px);
  transition: all 0.3s; pointer-events: none;
  border: none;
}
.back-top.show { opacity: 1; transform: translateY(0); pointer-events: auto; }
.back-top svg { width: 18px; height: 18px; color: var(--tx-2); }

.toast {
  position: fixed; top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(0.8);
  background: rgba(0,0,0,0.68); color: #fff;
  padding: 12px 24px; border-radius: 8px;
  font-size: 14px; z-index: 200;
  opacity: 0; transition: all 0.25s;
  pointer-events: none; white-space: nowrap;
}
.toast.show { opacity: 1; transform: translate(-50%, -50%) scale(1); }
</style>