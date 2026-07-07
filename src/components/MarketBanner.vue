<!-- MarketBanner · 板块主视觉自动取色模板（沐燊 2026-07-02 16:20 设计） -->
<!-- 静态 + JS 动态取色双模式：imageUrl 有 → canvas 自动取色；无 → 用 bgColor -->
<!-- 适用：MarketIndex 子板块 / ShopDetail / 任意需 banner + 横向卡片的场景 -->
<template>
  <div class="market-banner" :style="bannerVars">
    <!-- 顶部标签栏 -->
    <div class="tab-bar">
      <div
        v-for="t in tags"
        :key="t"
        :class="['tab', { active: activeTag === t }]"
        @click="activeTag = t"
      >{{ t }}</div>
    </div>

    <!-- 主 Banner（CSS variable 控制底色 + 渐变遮罩） -->
    <div class="banner" :style="bannerStyle">
      <div class="banner-overlay"></div>
      <div class="count-tag" v-if="countText">{{ countText }}</div>
      <div class="banner-text">
        <h2>{{ title }}</h2>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
    </div>

    <!-- 横向滚动卡片（手机触屏左右滑） -->
    <div class="goods-scroll" v-if="goods && goods.length">
      <div
        v-for="g in goods"
        :key="g.id"
        class="card"
        @click="$emit('select', g)"
      >
        <img :src="g.image || placeholderImg" :alt="g.name" @error="onImgError" />
        <div class="name">{{ g.name }}</div>
        <div class="price" v-if="g.price">{{ g.price }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const props = defineProps({
  imageUrl: { type: String, default: '' },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  tags: { type: Array, default: () => ['全部', '推荐', '热门'] },
  bgColor: { type: String, default: '#583838' },
  goods: { type: Array, default: () => [] },
  countText: { type: String, default: '' }
})

defineEmits(['select'])

// 占位图（base64 SVG，避免 404）
const placeholderImg =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80"><rect width="60" height="80" fill="rgba(255,255,255,0.15)"/><text x="30" y="45" fill="rgba(255,255,255,0.4)" font-size="10" text-anchor="middle">商品</text></svg>'

const onImgError = (e) => { e.target.src = placeholderImg }

const activeTag = ref(props.tags[0])
const color = ref(props.bgColor)

const bannerVars = computed(() => ({ '--bg-color': color.value }))
const bannerStyle = computed(() => {
  const s = {}
  if (props.imageUrl) s.backgroundImage = `url(${props.imageUrl})`
  return s
})

// 提取图片底部 15% 区域平均色 + 加深 0.7（沐燊原方案）
const getBottomAvgColor = (img) => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  ctx.drawImage(img, 0, 0)
  const sampleH = Math.floor(canvas.height * 0.15)
  const data = ctx.getImageData(0, canvas.height - sampleH, canvas.width, sampleH).data
  let r = 0, g = 0, b = 0, n = 0
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]; g += data[i + 1]; b += data[i + 2]; n++
  }
  r = Math.floor(r / n * 0.7)
  g = Math.floor(g / n * 0.7)
  b = Math.floor(b / n * 0.7)
  return `rgb(${r},${g},${b})`
}

const extractColor = () => {
  if (!props.imageUrl) return
  // 必须同源或 CORS 允许，否则 canvas getImageData 会抛错
  const img = new Image()
  img.crossOrigin = 'anonymous'
  let done = false
  const finish = (ok) => {
    if (done) return
    done = true
    if (!ok) {
      // CORS 阻断或加载失败 — 用 bgColor fallback（静态方案）
      console.warn('[MarketBanner] 取色失败，使用静态色:', props.bgColor)
    }
  }
  img.onload = () => {
    try {
      const c = getBottomAvgColor(img)
      if (c) color.value = c
      finish(true)
    } catch (e) {
      finish(false)
    }
  }
  img.onerror = () => finish(false)
  // 6s 超时
  setTimeout(() => finish(false), 6000)
  img.src = props.imageUrl
}

onMounted(extractColor)
watch(() => props.imageUrl, () => {
  color.value = props.bgColor
  extractColor()
})
</script>

<style scoped>
.market-banner {
  --bg-color: #583838;
}
.tab-bar {
  display: flex; background: #fff; padding: 14px 20px; gap: 32px;
  justify-content: center; font-size: 16px; overflow-x: auto;
  scrollbar-width: none;
}
.tab-bar::-webkit-scrollbar { display: none; }
.tab-bar .tab {
  color: #666; cursor: pointer; white-space: nowrap;
  padding-bottom: 4px; border-bottom: 2px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}
.tab-bar .tab.active {
  color: #c8344a; font-weight: bold; border-bottom-color: #c8344a;
}

.banner {
  height: 280px; background: var(--bg-color);
  background-size: cover; background-position: center;
  position: relative; transition: background-color 0.4s ease;
}
.banner-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to bottom, transparent 50%, var(--bg-color) 95%);
  transition: background 0.4s ease;
}
.count-tag {
  position: absolute; top: 16px; right: 16px; color: #fff;
  background: rgba(0,0,0,0.35); padding: 4px 10px; border-radius: 12px;
  font-size: 12px; z-index: 2;
}
.banner-text {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%);
  color: #fff; text-align: center; z-index: 2; width: 80%;
}
.banner-text h2 {
  font-size: 28px; margin: 0 0 8px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.4);
}
.banner-text p {
  font-size: 14px; margin: 0; opacity: 0.9;
  text-shadow: 0 1px 4px rgba(0,0,0,0.4);
}

.goods-scroll {
  background: var(--bg-color); padding: 16px 20px 24px;
  display: flex; gap: 14px; overflow-x: auto;
  scrollbar-width: none; transition: background 0.4s ease;
}
.goods-scroll::-webkit-scrollbar { display: none; }
.card {
  flex: 0 0 110px; background: rgba(255,255,255,0.12);
  border-radius: 10px; padding: 10px; text-align: center; color: #fff;
  cursor: pointer; transition: transform 0.2s;
}
.card:active { transform: scale(0.97); }
.card img {
  width: 60px; height: 80px; object-fit: contain; margin-bottom: 8px;
}
.card .name {
  font-size: 13px; margin-bottom: 4px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.card .price { font-size: 14px; color: #ffdfaa; font-weight: 600; }
</style>