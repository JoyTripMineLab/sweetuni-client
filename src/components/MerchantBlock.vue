<!--
  MerchantBlock.vue
  沐燊 7/11 19:14 · 甜蜜集市瀑布流 · 严格按设计稿 v3 (4efa0181) 三层结构 + 四色体系

  规范要点（沐燊 7/11 设计稿 v3）:
    三层结构: Layer 1 Banner (66vh/440-600px) + Layer 2 Overlay (min 55%) + Layer 3 Cards (嵌在 overlay)
    四色体系: bannerBg / productColor / tagColor / tagBg 每商家维护
    decoEmoji: 设计稿用 Math.random() 生成位置/大小/旋转 → 视觉随机感
    商品卡: width 100px / radius 0 / bg rgba(255,255,255,0.1)
    主标题: 22px/700, 在 overlay 内居中
-->
<template>
  <div class="section-block">
    <!-- ========== Layer 1: 全屏主题 Banner ========== -->
    <div class="section-banner">
      <div class="section-banner-img" :style="{ background: effectiveTheme.bannerBg }">
        <!-- 装饰 emoji: 设计稿 Math.random() 随机分布 -->
        <span
          v-for="(d, idx) in decoPositions"
          :key="idx"
          class="banner-deco-emoji"
          :style="{
            top: d.top + '%',
            left: d.left + '%',
            fontSize: d.size + 'px',
            transform: 'rotate(' + d.rot + 'deg)'
          }"
        >{{ block.decoEmoji?.[idx] }}</span>
      </div>

      <!-- ========== Layer 2 + 3: 渐变蒙版 + 标题 + 共X款 + 商品横滚（一体内化） ========== -->
      <div class="section-overlay">
        <!-- 右上角 · 共X款标签 -->
        <div class="section-count">共{{ block.count }}款</div>

        <!-- 居中标题区（在 overlay 内，22px/700） -->
        <div class="section-title-wrap" @click="$emit('merchant-click', block.merchant)">
          <h3 class="section-title" :style="{ color: effectiveTheme.textColor || '#ffffff' }">{{ block.merchant.name }}</h3>
          <p class="section-subtitle" :style="{ color: effectiveTheme.textColor || '#ffffff' }">{{ block.merchant.subtitle }}</p>
        </div>

        <!-- Layer 3: 商品横滚 -->
        <div class="section-products">
          <div
            v-for="(p, idx) in block.products"
            :key="idx"
            class="product-card"
            @click="$emit('product-click', { merchantName: block.merchant.name, productName: p.name, product: p })"
          >
            <div class="product-card-img">
              {{ p.icon }}
              <button class="product-card-fav" :class="{ liked: isLiked(idx) }" @click.stop="toggleFav(idx)">
                <svg viewBox="0 0 24 24">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
            <div class="product-card-info">
              <div class="product-card-name">{{ p.name }}</div>
              <div class="product-card-shop">{{ block.merchant.name }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed } from 'vue'

const props = defineProps({
  block: { type: Object, required: true }
})
defineEmits(['merchant-click', 'product-click'])

// 沐燊 7/12 12:30: themeOverride 优先于原字段(自动取色结果)
const effectiveTheme = computed(() => {
  const o = props.block.themeOverride
  if (o) return { ...props.block, ...o }
  return props.block
})

// ========== Deco emoji 随机分布（设计稿公式） ==========
// 设计稿公式: top = 15 + i*25 + rand*10
//             left = 10 + i*30 + rand*15
//             size = 60 + rand*40
//             rot = rand*30 - 15
// 关键: 每次重新生成, 给用户视觉新鲜感
const decoPositions = computed(() => {
  const emojis = props.block.decoEmoji || []
  return emojis.map((_, i) => ({
    top: 15 + i * 25 + Math.random() * 10,
    left: 10 + i * 30 + Math.random() * 15,
    size: 60 + Math.random() * 40,
    rot: Math.random() * 30 - 15
  }))
})

// ========== 收藏状态（沐燊 7/11 20:04 优化：跨刷新持久化） ==========
const FAVS_KEY = 'sweet_favs_v1'

// 从 localStorage 读取（褈试容错）
const loadFavs = () => {
  try {
    const raw = localStorage.getItem(FAVS_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch (e) {
    return {}
  }
}
const saveFavs = (data) => {
  try { localStorage.setItem(FAVS_KEY, JSON.stringify(data)) } catch (e) {}
}

const favState = reactive(loadFavs())
const isLiked = (idx) => !!favState[`${props.block.merchant.id}_${idx}`]
const toggleFav = (idx) => {
  const key = `${props.block.merchant.id}_${idx}`
  favState[key] = !favState[key]
  saveFavs(favState)
}
</script>

<style scoped>
/* ========== 3.1 外层容器（规范） ========== */
.section-block {
  margin-bottom: 6px;          /* 紧凑间距 */
  border-radius: 0;            /* 零圆角 */
  overflow: hidden;
  background: #fff;
  /* box-shadow: none (规范) */
}

/* ========== 3.2 Layer 1: 全屏主题 Banner (66vh) ========== */
.section-banner {
  position: relative;
  width: 100%;
  height: 66vh;
  min-height: 440px;
  max-height: 600px;
  overflow: hidden;
}

.section-banner-img {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

/* ========== Deco emoji（设计稿 v3: 随机分布） ========== */
.banner-deco-emoji {
  font-size: 80px;
  opacity: 0.35;
  position: absolute;
  pointer-events: none;
  user-select: none;
}

/* ========== 3.3 Layer 2: 渐变蒙版 (min-height 55%, 纯黑渐变) ========== */
.section-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  min-height: 55%;
  padding: 16px 12px 14px;
  background: linear-gradient(
    to top,
    rgba(0,0,0,0.75) 0%,
    rgba(0,0,0,0.5)  40%,
    transparent      100%
  );
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  pointer-events: auto;
}

/* ========== 3.4 共X款标签 (右上角) ========== */
.section-count {
  position: absolute;
  top: 16px;
  right: 12px;
  padding: 4px 12px;
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 14px;
  font-size: 11px;
  color: #fff;
  backdrop-filter: blur(6px);
  z-index: 2;
}

/* ========== 3.4 标题区（蒙版内居中） ========== */
.section-title-wrap {
  text-align: center;
  margin-bottom: 14px;
  padding-top: 20px;
}
.section-title {
  font-size: 22px;            /* 设计稿 v3: 22px */
  font-weight: 700;            /* 设计稿 v3: 700 */
  color: #fff;
  line-height: 1.3;
  text-align: center;
  /* 沐燊 7/12 16:45 方案A：双层 text-shadow 兜底，深色字底加深阴影、浅色字底加亮边 */
  text-shadow:
    0 0 2px rgba(0,0,0,0.95),       /* 近景硬边 - 深底托 */
    0 2px 6px rgba(0,0,0,0.55),     /* 中景柔光 */
    0 0 1px rgba(255,255,255,0.4);  /* 远景亮边 - 浅底托 */
}
.section-subtitle {
  font-size: 13px;
  color: rgba(255,255,255,0.92);
  margin-top: 6px;
  text-align: center;
  text-shadow:
    0 0 2px rgba(0,0,0,0.9),
    0 1px 3px rgba(0,0,0,0.5),
    0 0 1px rgba(255,255,255,0.3);
}

/* ========== 3.5 Layer 3: 商品横滚 (设计稿 v3: 100px / 0 圆角) ========== */
.section-products {
  display: flex;
  gap: 8px;
  padding: 0 4px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.section-products::-webkit-scrollbar { display: none; }

.product-card {
  flex: 0 0 auto;
  width: 100px;
  background: rgba(255,255,255,0.1);   /* 设计稿 v3: 半透明白 */
  border-radius: 0;                     /* 设计稿 v3: 0 圆角 */
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s ease;
  position: relative;
}
.product-card:active { transform: scale(0.95); }

.product-card-img {
  width: 100%;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  position: relative;
}

.product-card-img::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 50%);
  pointer-events: none;
}

/* 收藏按钮 (规范: 22x22 / black 30% / liked fill red #ff4d6d) */
.product-card-fav {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.3);
  border: none;
  cursor: pointer;
  padding: 0;
  z-index: 2;
  opacity: 0.85;
  transition: opacity 0.2s;
  border-radius: 2px;
}
.product-card-fav:active { opacity: 1; }
.product-card-fav svg {
  width: 12px;
  height: 12px;
  stroke: #fff;
  fill: none;
  stroke-width: 2;
}
.product-card-fav.liked svg { fill: #ff4d6d; stroke: #ff4d6d; }

.product-card-info {
  padding: 5px 7px 7px;
}
.product-card-name {
  font-size: 10px;
  color: rgba(255,255,255,0.92);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}
.product-card-shop {
  font-size: 9px;
  color: rgba(255,255,255,0.55);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>