<!-- MerchantBlock · 单家商家独立区块（沐燊 2026-07-02 18:16 设计） -->
<!-- 结构：商家 Banner（自动取色作卡片底色）+ 10 个商品横向卡片 -->
<!-- 视觉：每家差异化（满足筛选对比）+ 统一模板（保证规整） -->
<!-- 占位策略：商品图用 SVG 色块 + 文字，先补齐 10 个看完整视觉效果 -->
<template>
  <div class="merchant-block" :style="blockVars" @click="$emit('open', merchant)">
    <!-- 商家 Banner + 名称 -->
    <div class="merchant-banner" :style="bannerStyle">
      <div class="banner-overlay"></div>
      <div class="banner-text">
        <h3>{{ merchant.name }}</h3>
        <p v-if="merchant.subtitle">{{ merchant.subtitle }}</p>
      </div>
      <div class="count-tag" v-if="products.length">
        {{ products.length }} 款商品
      </div>
    </div>

    <!-- 横向 10 商品卡片（占位） -->
    <div class="products-scroll" v-if="products.length">
      <div
        v-for="p in products"
        :key="p.id"
        class="product-card"
        @click.stop="$emit('product', p)"
      >
        <!-- 商品图占位：SVG 色块 + 商品名首字 -->
        <div class="product-img" :style="{ background: p.color || '#fff' }">
          <span class="product-emoji">{{ p.emoji || '🎁' }}</span>
        </div>
        <div class="product-name">{{ p.name }}</div>
        <div class="product-price" v-if="p.price">{{ p.price }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useExtractColor } from '../composables/useExtractColor'

const props = defineProps({
  merchant: { type: Object, required: true }, // { id, name, subtitle, bannerUrl, bgColor }
  products: { type: Array, default: () => [] } // 10 个商品（占位）
})

defineEmits(['open', 'product'])

const { color } = useExtractColor(
  () => props.merchant.bannerUrl,
  props.merchant.bgColor || '#583838'
)

const blockVars = computed(() => ({ '--bg-color': color.value }))
const bannerStyle = computed(() => {
  const s = {}
  if (props.merchant.bannerUrl) {
    s.backgroundImage = `url(${props.merchant.bannerUrl})`
  }
  return s
})
</script>

<style scoped>
.merchant-block {
  --bg-color: #583838;
  margin: 16px 12px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(60, 40, 20, 0.06);
  transition: transform 0.2s, box-shadow 0.2s;
}
.merchant-block:active {
  transform: scale(0.99);
}

.merchant-banner {
  height: 180px;
  background: var(--bg-color);
  background-size: cover;
  background-position: center;
  position: relative;
  transition: background-color 0.4s ease;
}
.banner-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to bottom, transparent 40%, var(--bg-color) 95%);
  transition: background 0.4s ease;
}
.banner-text {
  position: absolute;
  bottom: 16px; left: 16px;
  color: #fff; z-index: 2;
  text-shadow: 0 1px 4px rgba(0,0,0,0.4);
}
.banner-text h3 {
  font-size: 20px; margin: 0 0 4px;
  font-weight: 600;
}
.banner-text p {
  font-size: 12px; margin: 0; opacity: 0.9;
}
.count-tag {
  position: absolute; top: 12px; right: 12px;
  color: #fff; background: rgba(0,0,0,0.35);
  padding: 3px 8px; border-radius: 10px;
  font-size: 11px; z-index: 2;
}

.products-scroll {
  background: var(--bg-color);
  padding: 14px 16px 18px;
  display: flex;
  gap: 12px;
  overflow-x: auto;
  scrollbar-width: none;
  transition: background 0.4s ease;
}
.products-scroll::-webkit-scrollbar { display: none; }

.product-card {
  flex: 0 0 100px;
  background: rgba(255,255,255,0.12);
  border-radius: 8px;
  padding: 8px;
  text-align: center;
  color: #fff;
  transition: transform 0.2s;
}
.product-card:active { transform: scale(0.96); }

.product-img {
  width: 60px; height: 60px;
  border-radius: 6px;
  margin: 0 auto 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.15);
}
.product-emoji {
  font-size: 28px;
}
.product-name {
  font-size: 12px;
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.product-price {
  font-size: 12px;
  color: #ffdfaa;
  font-weight: 600;
}
</style>