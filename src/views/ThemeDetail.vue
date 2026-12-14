<!--
  ThemeDetail.vue · 甜蜜集市·主题合集详情（P4 · 2026-11-06）
  沐燊需求：瀑布流卡片点进去看这个主题下的全套商品/套餐，可收藏

  三层延续卡片版式：
    Hero   封面大图 + 自动取色的渐变毛玻璃层（主标题 / 副标题 / 商家）
    商品   「共N款」实时数量（后端按在架商品统计，下架自动消失）
    底部   收藏按钮（热度来源，参与「综合 = 权重 + 收藏热度」排序）
-->
<template>
  <div class="td-page">
    <div v-if="loading" class="td-loading">加载中…</div>

    <div v-else-if="!theme" class="td-empty">
      <div class="td-empty-icon">🕊</div>
      <div>主题不存在或已下架</div>
      <button class="td-back-btn" @click="goBack">返回集市</button>
    </div>

    <template v-else>
      <!-- Hero -->
      <div class="td-hero">
        <img v-if="theme.cover_image" :src="theme.cover_image" class="td-hero-img" alt="" />
        <button class="td-nav-back" @click="goBack">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <div class="td-count">
          <span>共{{ theme.count }}款</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 5 16 12 9 19" />
          </svg>
        </div>

        <div class="td-frost" :style="{ background: frostBg }">
          <h1 class="td-title">{{ theme.title }}</h1>
          <p v-if="theme.subtitle" class="td-sub">{{ theme.subtitle }}</p>
          <div class="td-merchant">
            <img v-if="theme.merchant_logo" :src="theme.merchant_logo" class="td-merchant-logo" alt="" />
            <span>{{ theme.merchant_name }}</span>
          </div>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="td-body">
        <div class="td-sec-head">
          <span class="td-sec-title">本主题全部 {{ theme.count }} 款</span>
          <span class="td-sec-tip">商品下架后自动隐藏</span>
        </div>

        <div v-if="!theme.products.length" class="td-none">该主题关联的商品都已下架</div>

        <div class="td-grid">
          <div v-for="p in theme.products" :key="p.id" class="td-prod" @click="openProduct(p)">
            <div class="td-prod-img">
              <img v-if="p.cover" :src="p.cover" alt="" />
              <span v-else class="td-prod-ph">🛍</span>
            </div>
            <div class="td-prod-name">{{ p.name }}</div>
            <div class="td-prod-price">{{ p.price_text }}</div>
          </div>
        </div>
      </div>

      <!-- 底部收藏 -->
      <div class="td-bar">
        <button class="td-fav-btn" :class="{ liked: favorited }" @click="onFav">
          <svg viewBox="0 0 24 24" :fill="favorited ? '#e85d75' : 'none'" stroke="currentColor" stroke-width="1.8">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          <span>{{ favorited ? '已收藏' : '收藏主题' }}</span>
          <em v-if="favCount">{{ favCount }}</em>
        </button>
        <button class="td-shop-btn" @click="openMerchant">进店看看</button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marketApi } from '../api'
import { extractMainColor } from '../utils/imageColor'
import { safeBack } from '../utils/safeStorage'

const route = useRoute()
const router = useRouter()
const theme = ref(null)
const loading = ref(true)
const mainHex = ref('')
const favorited = ref(false)
const favCount = ref(0)

function hexToRgbStr(hex) {
  const m = String(hex || '').replace('#', '')
  if (m.length !== 6) return '20,20,20'
  return [0, 2, 4].map((i) => parseInt(m.substr(i, 2), 16)).join(',')
}

const frostBg = computed(() => {
  const c = mainHex.value ? hexToRgbStr(mainHex.value) : '20,20,20'
  return `linear-gradient(180deg, rgba(${c},0) 0%, rgba(${c},0.30) 22%, rgba(${c},0.66) 55%, rgba(${c},0.92) 100%)`
})

async function load() {
  loading.value = true
  try {
    const res = await marketApi.theme(route.params.id)
    const d = (res && res.data) || res
    theme.value = d
    favorited.value = !!d.favorited
    favCount.value = Number(d.favorite_count) || 0
    if (d.cover_image) {
      try {
        const hsl = await extractMainColor(d.cover_image)
        mainHex.value = hsl.hex
      } catch (e) {
        mainHex.value = '#2b2b2b'
      }
    }
  } catch (e) {
    theme.value = null
  } finally {
    loading.value = false
  }
}

async function onFav() {
  try {
    const res = await marketApi.favoriteTheme(theme.value.id)
    const d = (res && res.data) || res
    favorited.value = !!d.favorited
    favCount.value = Number(d.favorite_count) || 0
  } catch (e) {
    alert(e?.response?.data?.message || '请先登录后再收藏')
  }
}

function openProduct(p) {
  router.push(`/product/${p.id}?src=mp`)
}

function openMerchant() {
  // 主题属于商家：直接进商家详情（沿用现有 /market/:code/:id）
  const code = theme.value.merchant_industry || 'photo'
  router.push(`/market/${code}/${theme.value.merchant_id}`)
}

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/market')
}

onMounted(load)
</script>

<style scoped>
.td-page {
  min-height: 100vh;
  background: #f5f5f7;
  padding-bottom: 76px;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", "Microsoft YaHei", sans-serif;
}
.td-loading, .td-empty {
  padding: 80px 20px;
  text-align: center;
  color: #999;
  font-size: 14px;
}
.td-empty-icon { font-size: 34px; margin-bottom: 10px; }
.td-back-btn {
  margin-top: 16px;
  border: none;
  border-radius: 999px;
  padding: 9px 20px;
  background: #fff;
  color: #666;
  font-size: 13px;
}

/* Hero */
.td-hero {
  position: relative;
  width: 100%;
  height: 340px;
  overflow: hidden;
  background: #dfe3e8;
}
.td-hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.td-nav-back {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 3;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.32);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.td-count {
  position: absolute;
  top: 14px;
  right: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 5px 10px 5px 16px;
  font-size: 12px;
  color: #fff;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(6px);
  /* 与瀑布流卡片同款标签形：左侧斜切、右侧贴边 */
  clip-path: polygon(9px 0, 100% 0, 100% 100%, 9px 100%, 0 50%);
}
.td-count svg { width: 11px; height: 11px; opacity: 0.9; }
.td-frost {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  padding: 40px 20px 16px;
  backdrop-filter: blur(10px) saturate(1.05);
  -webkit-backdrop-filter: blur(10px) saturate(1.05);
}
.td-title {
  margin: 0;
  font-size: 23px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.35);
}
.td-sub {
  margin: 7px 0 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.94);
}
.td-merchant {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.86);
}
.td-merchant-logo {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.3);
}

/* 商品 */
.td-body { padding: 14px 12px 0; }
.td-sec-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
}
.td-sec-title { font-size: 15px; font-weight: 600; color: #333; }
.td-sec-tip { font-size: 11px; color: #b0b0b0; }
.td-none {
  font-size: 13px;
  color: #999;
  text-align: center;
  padding: 30px 0;
}
.td-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.td-prod {
  min-width: 0;
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  padding-bottom: 10px;
  cursor: pointer;
}
.td-prod-img {
  width: 100%;
  height: 120px;
  background: #f7f7f9;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.td-prod-img img { width: 100%; height: 100%; object-fit: cover; }
.td-prod-ph { font-size: 26px; opacity: 0.5; }
.td-prod-name {
  padding: 8px 10px 0;
  font-size: 13px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.td-prod-price {
  padding: 6px 10px 0;
  font-size: 14px;
  font-weight: 600;
  color: #e85d75;
}

/* 底部操作 */
.td-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  background: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
}
.td-fav-btn {
  flex: 0 0 44%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid #f0d3d9;
  border-radius: 999px;
  background: #fff;
  color: #e85d75;
  font-size: 14px;
  padding: 11px 0;
  cursor: pointer;
}
.td-fav-btn svg { width: 17px; height: 17px; }
.td-fav-btn em { font-style: normal; font-size: 12px; opacity: 0.8; }
.td-fav-btn.liked { background: #fff0f3; border-color: #f5c0cb; }
.td-shop-btn {
  flex: 1;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #b08bd4, #8f6fb8);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
</style>
