<!--
  ThemeBlock.vue · 甜蜜集市·瀑布流主题卡片（P4 · 2026-11-06）
  沐燊需求：一张卡片 = 一个商家主题合集，版式参考香水时代 mall 的风格分类瀑布流

  单卡三层（严格对齐需求截图，上线不带任何标注）：
    Layer 1  顶部氛围大图（门头 / 婚典场景 / 主题宣传）右上角固定「共N款」
    Layer 2  大图下沿渐变毛玻璃层 —— 颜色由前端从这张大图自动取（换图即换色，库里不存色值）
             承载主标题 + 副标题两行
    Layer 3  毛玻璃层内底部横向商品卡滚动栏 —— 图 / 名称 / 价格，点进商品详情

  「共N款」= 关联商品里仍在架的数量，由后端实时统计（商品下架卡片自动消失、数字同步变小）。
-->
<template>
  <div class="theme-block" :style="blockStyle">
    <!-- Layer 1 · 氛围大图 -->
    <div class="tb-cover" @click="goDetail">
      <img v-if="theme.cover_image" :src="theme.cover_image" alt="" class="tb-cover-img" />
      <div v-else class="tb-cover-ph">主题封面</div>

      <!-- 右上角 · 共N款 -->
      <div class="tb-count">
        <span>共{{ theme.count }}款</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 5 16 12 9 19" />
        </svg>
      </div>

      <!-- 收藏（热度来源，点一下即收藏/取消） -->
      <button class="tb-fav" :class="{ liked: favorited }" @click.stop="onFav">
        <svg viewBox="0 0 24 24" :fill="favorited ? '#e85d75' : 'none'" stroke="#fff" stroke-width="1.8">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <span v-if="theme.favorite_count">{{ theme.favorite_count }}</span>
      </button>

      <!-- Layer 2 · 渐变毛玻璃文案层（颜色 = 封面主色，自动取） -->
      <div class="tb-frost" :style="{ background: frostBg }">
        <!-- 毛玻璃只糊下沿：mask 让模糊从透明渐变到实，避免顶部出现硬边 -->
        <div class="tb-frost-blur"></div>
        <div class="tb-text" @click.stop="goDetail">
          <h3 class="tb-title">{{ theme.title }}</h3>
          <p v-if="theme.subtitle" class="tb-sub">{{ theme.subtitle }}</p>
        </div>

        <!-- Layer 3 · 商品横滚 -->
        <div class="tb-products" @click.stop>
          <div
            v-for="p in theme.products"
            :key="p.id"
            class="tb-prod"
            :style="prodBg"
            @click="$emit('product-click', p)"
          >
            <div class="tb-prod-img">
              <img v-if="p.cover" :src="p.cover" alt="" />
              <span v-else class="tb-prod-ph">🛍</span>
            </div>
            <div class="tb-prod-name">{{ p.name }}</div>
            <div class="tb-prod-price">{{ p.price_text }}</div>
          </div>
          <div v-if="!theme.products.length" class="tb-prod-empty">关联商品已下架</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { extractMainColor } from '../utils/imageColor'
import { marketApi } from '../api'

const props = defineProps({
  theme: { type: Object, required: true }
})
const emit = defineEmits(['product-click'])

const router = useRouter()
const mainHex = ref('')
const favorited = ref(!!props.theme.favorited)
const favCount = ref(Number(props.theme.favorite_count) || 0)

// 取色缓存：同一张封面只算一次（瀑布流滚动不重复算 canvas）
const colorCache = new Map()

/* hex → "r,g,b" */
function hexToRgbStr(hex) {
  const m = String(hex || '').replace('#', '')
  if (m.length !== 6) return '40,40,40'
  return [0, 2, 4].map((i) => parseInt(m.substr(i, 2), 16)).join(',')
}

// 渐变毛玻璃：主色从透明 → 到 0.88 不透明度，顶边自然融入大图
const frostBg = computed(() => {
  const c = mainHex.value ? hexToRgbStr(mainHex.value) : '20,20,20'
  return `linear-gradient(180deg, rgba(${c},0) 0%, rgba(${c},0.26) 22%, rgba(${c},0.58) 52%, rgba(${c},0.82) 100%)`
})

// 商品卡底色跟着主色走一点点（避免灰底与封面割裂），但保持足够通透
const prodBg = computed(() => ({
  background: 'rgba(255,255,255,0.14)',
  boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.26)',
}))

const blockStyle = computed(() => ({}))

async function pickColor() {
  const url = props.theme.cover_image
  if (!url) return
  if (colorCache.has(url)) {
    mainHex.value = colorCache.get(url)
    return
  }
  try {
    const hsl = await extractMainColor(url)
    mainHex.value = hsl.hex
    colorCache.set(url, hsl.hex)
  } catch (e) {
    // 取色失败（跨域 / 图裂）→ 用深色蒙层兜底，不影响可读性
    mainHex.value = '#2b2b2b'
  }
}

function goDetail() {
  router.push(`/market/theme/${props.theme.id}`)
}

async function onFav() {
  try {
    const res = await marketApi.favoriteTheme(props.theme.id)
    const d = (res && res.data) || res
    favorited.value = !!d.favorited
    favCount.value = Number(d.favorite_count) || 0
  } catch (e) {
    const msg = e?.response?.data?.message || '请先登录后再收藏'
    if (window.vant?.showToast) window.vant.showToast(msg)
    else console.warn('[theme favorite]', msg)
  }
}

watch(() => props.theme.cover_image, pickColor)
onMounted(pickColor)
</script>

<style scoped>
.theme-block {
  /* 满宽出血：抵消 #waterfall-content 的左右 6px padding，卡片左右贴屏幕边（参考图版式） */
  margin: 0 -6px 8px;
  background: #fff;
  overflow: hidden;
}

/* ========== Layer 1 · 大图 ========== */
.tb-cover {
  position: relative;
  width: 100%;
  height: auto;
  aspect-ratio: 20 / 21;  /* 略高于正方形 · 参考香水时代商城卡片比例；超宽图自动裁切 */
  max-height: 520px;
  min-height: 360px;
  overflow: hidden;
  cursor: pointer;
  background: #eceff1;
}
.tb-cover-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.tb-cover-ph {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #b7bcc2;
  font-size: 13px;
}

.tb-count {
  position: absolute;
  top: 10px;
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
  /* 左侧斜切 + 右侧贴边 —— 参考图的「共N款 ›」标签形 */
  clip-path: polygon(9px 0, 100% 0, 100% 100%, 9px 100%, 0 50%);
  letter-spacing: 0.5px;
}
.tb-count svg { width: 11px; height: 11px; opacity: 0.9; }

.tb-fav {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 5px 9px;
  border: none;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(6px);
  color: #fff;
  font-size: 11px;
  cursor: pointer;
}
.tb-fav svg { width: 15px; height: 15px; }
.tb-fav.liked { background: rgba(255, 255, 255, 0.9); color: #e85d75; }

/* ========== Layer 2 · 渐变毛玻璃 ========== */
.tb-frost {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  padding: 40px 0 12px;
}

/* 只对下沿做模糊，并用遮罩让模糊区顶部自然淡出（否则会出现一条硬边） */
.tb-frost-blur {
  position: absolute;
  inset: 0;
  z-index: 0;
  backdrop-filter: blur(14px) saturate(1.08);
  -webkit-backdrop-filter: blur(14px) saturate(1.08);
  -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,0) 0%, #000 48%);
  mask-image: linear-gradient(180deg, rgba(0,0,0,0) 0%, #000 48%);
  pointer-events: none;
}

.tb-text, .tb-products { position: relative; z-index: 1; }

.tb-text {
  text-align: center;
  padding: 0 20px 12px;
  cursor: pointer;
}
.tb-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2px;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.35);
}
.tb-sub {
  margin: 6px 0 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.94);
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.3);
}

/* ========== Layer 3 · 商品横滚 ========== */
.tb-products {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 0 12px 4px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.tb-products::-webkit-scrollbar { display: none; }

.tb-prod {
  flex: 0 0 104px;
  min-width: 0;          /* 名称 nowrap 的 min-content 会把卡片撑宽，必须压住 */
  border-radius: 2px;
  padding: 10px 8px 8px;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: transform 0.15s ease;
}
.tb-prod:active { transform: scale(0.97); }

.tb-prod-img {
  height: 66px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.tb-prod-img img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 6px;
}
.tb-prod-ph { font-size: 22px; opacity: 0.75; }

.tb-prod-name {
  margin-top: 7px;
  font-size: 12px;
  line-height: 1.3;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tb-prod-price {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.86);
}
.tb-prod-empty {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.8);
  padding: 12px 4px;
}
</style>
