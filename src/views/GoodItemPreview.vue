<!-- 好物预览页（沐燊 7/12 20:20 设计稿 v1） -->
<!-- Hero轮播 + 悬浮卡 + 3 网格(全景/细节/氛围) + 正文 + 商品卡 -->
<template>
  <div class="gi-preview-page">
    <!-- 顶部导航 -->
    <div class="gi-pv-top">
      <div class="gi-pv-back" @click="safeBack(router)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </div>
      <div class="gi-pv-title">好物预览</div>
      <div class="gi-pv-edit" @click="router.back()">编辑</div>
    </div>

    <!-- Hero 轮播 -->
    <div class="gi-pv-hero">
      <div class="gi-pv-hero-track" :style="{ transform: `translateX(-${heroIdx * 100}%)` }">
        <div v-for="(img, i) in images" :key="i" class="gi-pv-hero-slide">
          <img :src="img" alt="商品图片" />
        </div>
      </div>
      <div v-if="images.length > 1" class="gi-pv-hero-dots">
        <span
          v-for="(img, i) in images"
          :key="i"
          class="gi-pv-hero-dot"
          :class="{ active: heroIdx === i }"
          @click="heroIdx = i"
        ></span>
      </div>
    </div>

    <!-- 悬浮卡(标题+价格) -->
    <div class="gi-pv-card">
      <h1 class="gi-pv-title-text">{{ draft.title || '未命名好物' }}</h1>
      <p class="gi-pv-author">@ {{ authorName }}</p>
      <div v-if="price" class="gi-pv-price-row">
        <span class="gi-pv-price">¥{{ price }}</span>
        <span v-if="originalPrice" class="gi-pv-price-orig">¥{{ originalPrice }}</span>
      </div>
      <div class="gi-pv-tags">
        <span v-for="t in draft.tags" :key="t" class="gi-pv-tag">#{{ t }}</span>
        <span class="gi-pv-cat-tag">{{ categoryName }}</span>
      </div>
    </div>

    <!-- 章节 1: 全景 -->
    <div v-if="images.length >= 3" class="gi-pv-section">
      <h3 class="gi-pv-sec-title"><span class="gi-pv-sec-bar"></span>全景</h3>
      <div class="gi-pv-grid-2">
        <!-- 沐燊 7/13 00:24 Preview 页静态锁定：DraggableImage draggable=false -->
        <div v-for="(img, i) in images.slice(0, 2)" :key="`quan-${i}`" class="gi-pv-img-wrap">
          <DraggableImage
            :src="img"
            container-height="100%"
            :initial-x="offsets[i]?.x || 0"
            :initial-y="offsets[i]?.y || 0"
            :draggable="false"
          />
        </div>
      </div>
    </div>

    <!-- 章节 2: 细节 -->
    <div v-if="images.length >= 6" class="gi-pv-section">
      <h3 class="gi-pv-sec-title"><span class="gi-pv-sec-bar"></span>细节</h3>
      <div class="gi-pv-grid-3">
        <div v-for="(img, i) in images.slice(2, 5)" :key="`xi-${i}`" class="gi-pv-img-wrap">
          <DraggableImage
            :src="img"
            container-height="100%"
            :initial-x="offsets[i + 2]?.x || 0"
            :initial-y="offsets[i + 2]?.y || 0"
            :draggable="false"
          />
          <span class="gi-pv-img-cap">细节 {{ i + 1 }}</span>
        </div>
      </div>
    </div>

    <!-- 章节 3: 氛围 -->
    <div v-if="images.length >= 8" class="gi-pv-section">
      <h3 class="gi-pv-sec-title"><span class="gi-pv-sec-bar"></span>氛围</h3>
      <div class="gi-pv-grid-2">
        <div v-for="(img, i) in images.slice(5, 7)" :key="`fen-${i}`" class="gi-pv-img-wrap gi-pv-img-wide">
          <DraggableImage
            :src="img"
            container-height="100%"
            :initial-x="offsets[i + 5]?.x || 0"
            :initial-y="offsets[i + 5]?.y || 0"
            :draggable="false"
          />
        </div>
      </div>
    </div>

    <!-- 正文区 -->
    <div v-if="draft.content" class="gi-pv-content">
      <p>{{ draft.content }}</p>
    </div>

    <!-- 商品卡(占位 - 后续绑定真实商品) -->
    <div v-if="price" class="gi-pv-section">
      <h3 class="gi-pv-sec-title"><span class="gi-pv-sec-bar"></span>推荐商品</h3>
      <div class="gi-pv-product-card">
        <div class="gi-pv-product-img">
          <img v-if="images[0]" :src="images[0]" alt="商品主图" />
        </div>
        <div class="gi-pv-product-info">
          <div class="gi-pv-product-name">{{ draft.title }}</div>
          <div class="gi-pv-product-price-row">
            <span class="gi-pv-product-price">¥{{ price }}</span>
            <button class="gi-pv-product-btn">查看详情</button>
          </div>
        </div>
      </div>
    </div>

    <div class="gi-pv-bottom-pad"></div>

    <!-- 底部固定发布按钮 -->
    <div class="gi-pv-bottom-bar">
      <button class="gi-pv-back-btn" @click="router.back()">返回编辑</button>
      <button class="gi-pv-publish-btn" @click="onPublish">发布</button>
    </div>

    <!-- 发布成功 -->
    <transition name="gi-fade">
      <div v-if="showSuccess" class="gi-success-overlay">
        <div class="gi-success-card">
          <div class="gi-success-icon">✓</div>
          <div class="gi-success-title">发布成功</div>
          <div class="gi-success-sub">+1 喜糖奖励已到账</div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import { safeBack, safeJsonParse } from '../utils/safeStorage'
import DraggableImage from '../components/DraggableImage.vue'  // 沐燊 7/13 00:24 静态锁定

const router = useRouter()
const route = useRoute()

const draft = ref({ title: '', content: '', category: 'wedding', tags: [] })
const images = ref([])
const offsets = ref({})  // 沐燊 7/13 00:24 商家拖拽偏移，用户端静态读取
const heroIdx = ref(0)

onMounted(() => {
  const id = route.query.id
  if (id) {
    const data = safeJsonParse(`zc_preview_${id}`, null)
    if (data) {
      draft.value = data
      images.value = data.images || []
      // 沐燊 7/13 00:24 读取商家端拖拽偏移
      if (data.offsets) offsets.value = data.offsets
    }
  }
})

const authorName = computed(() => {
  const u = safeJsonParse('user_info', null)
  return u?.nickname || u?.name || '我'
})

const categoryName = computed(() => {
  const map = {
    wedding: '婚庆好物',
    outfit: '穿搭',
    guide: '攻略',
    honeymoon: '蜜月',
    scene: '现场',
    other: '其他'
  }
  return map[draft.value.category] || '好物'
})

// 价格仅 demo 显示
const price = ref('999')
const originalPrice = ref('1299')

const showSuccess = ref(false)
async function onPublish() {
  if (!draft.value.title) {
    showToast('标题不能为空')
    return
  }
  // mock 发布
  safeJsonParse('zc_posts', [])
  showSuccess.value = true
  setTimeout(() => {
    showSuccess.value = false
    safeBack(router)
  }, 1500)
}
</script>

<style scoped>
.gi-preview-page {
  min-height: 100vh;
  background: #f5f5f5;
  font-family: 'Noto Sans SC', -apple-system, sans-serif;
  padding-bottom: 80px;
}

/* 顶部导航 */
.gi-pv-top {
  position: sticky;
  top: 0;
  z-index: 50;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(8px);
  border-bottom: 0.5px solid #eee;
}
.gi-pv-back {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
  cursor: pointer;
}
.gi-pv-back:active { background: #f5f5f5; }
.gi-pv-back svg { width: 22px; height: 22px; color: #333; }
.gi-pv-title { font-size: 17px; font-weight: 600; color: #333; }
.gi-pv-edit {
  font-size: 14px;
  color: #E91E63;
  cursor: pointer;
  font-weight: 500;
}

/* Hero 轮播 */
.gi-pv-hero {
  width: 100%;
  height: 380px;
  overflow: hidden;
  position: relative;
  background: #000;
}
.gi-pv-hero-track {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 0.4s ease;
}
.gi-pv-hero-slide {
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
}
.gi-pv-hero-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gi-pv-hero-dots {
  position: absolute;
  bottom: 16px;
  left: 0; right: 0;
  display: flex;
  justify-content: center;
  gap: 6px;
}
.gi-pv-hero-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: rgba(255,255,255,0.5);
  cursor: pointer;
  transition: all 0.2s;
}
.gi-pv-hero-dot.active {
  background: #fff;
  width: 20px;
  border-radius: 3px;
}

/* 悬浮卡 */
.gi-pv-card {
  background: #fff;
  border-radius: 16px;
  margin: -40px 12px 16px;
  padding: 20px 16px;
  position: relative;
  z-index: 5;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
}
.gi-pv-title-text {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  margin: 0 0 4px;
  line-height: 1.4;
}
.gi-pv-author {
  font-size: 12px;
  color: #aaa;
  margin: 0 0 12px;
}
.gi-pv-price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 10px;
}
.gi-pv-price {
  font-size: 22px;
  font-weight: 700;
  color: #E91E63;
}
.gi-pv-price-orig {
  font-size: 13px;
  color: #aaa;
  text-decoration: line-through;
}
.gi-pv-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.gi-pv-tag {
  background: #FCE4EC;
  color: #E91E63;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 11px;
}
.gi-pv-cat-tag {
  background: #FFF3E0;
  color: #E65100;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 11px;
}

/* 章节 */
.gi-pv-section {
  margin: 16px 12px;
}
.gi-pv-sec-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 700;
  color: #333;
  margin: 0 0 12px;
}
.gi-pv-sec-bar {
  width: 3px;
  height: 16px;
  background: #E91E63;
  border-radius: 2px;
}
.gi-pv-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.gi-pv-grid-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 6px;
}
.gi-pv-img-wrap {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}
.gi-pv-img-wrap.gi-pv-img-wide {
  aspect-ratio: 16/9;
}
.gi-pv-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gi-pv-img-cap {
  position: absolute;
  bottom: 6px; left: 6px;
  padding: 2px 8px;
  background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
  color: #fff;
  font-size: 10px;
  border-radius: 4px;
}

/* 正文 */
.gi-pv-content {
  background: #fff;
  margin: 16px 12px;
  padding: 20px 16px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.gi-pv-content p {
  font-size: 14px;
  line-height: 1.8;
  color: #333;
  margin: 0;
}

/* 商品卡 */
.gi-pv-product-card {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.gi-pv-product-img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #f5f5f5;
}
.gi-pv-product-img img {
  width: 100%; height: 100%; object-fit: cover;
}
.gi-pv-product-info { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
.gi-pv-product-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.gi-pv-product-price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.gi-pv-product-price {
  font-size: 16px;
  font-weight: 700;
  color: #E91E63;
}
.gi-pv-product-btn {
  background: #E91E63;
  color: #fff;
  border: none;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  font-family: inherit;
}

.gi-pv-bottom-pad { height: 80px; }

/* 底部发布栏 */
.gi-pv-bottom-bar {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  max-width: 414px;
  margin: 0 auto;
  height: 56px;
  background: #fff;
  border-top: 1px solid #eee;
  display: flex;
  padding: 8px 12px;
  gap: 8px;
  z-index: 100;
  padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px));
}
.gi-pv-back-btn {
  flex: 0 0 100px;
  background: #f5f5f5;
  color: #777;
  border: none;
  border-radius: 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}
.gi-pv-publish-btn {
  flex: 1;
  background: linear-gradient(135deg, #FF6B9D, #E91E63);
  color: #fff;
  border: none;
  border-radius: 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}

/* 发布成功 */
.gi-success-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.gi-success-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px 48px;
  text-align: center;
  animation: zcSuccessPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes zcSuccessPop {
  0% { transform: scale(0); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
.gi-success-icon {
  width: 64px;
  height: 64px;
  background: #4CAF50;
  border-radius: 50%;
  color: #fff;
  font-size: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
}
.gi-success-title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.gi-success-sub {
  font-size: 13px;
  color: #E91E63;
}
.gi-fade-enter-active, .gi-fade-leave-active {
  transition: opacity 0.3s;
}
.gi-fade-enter-from, .gi-fade-leave-to {
  opacity: 0;
}
</style>