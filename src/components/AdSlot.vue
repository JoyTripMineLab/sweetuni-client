<!--
  AdSlot.vue · 广告位轮播（P3 · 2026-11-06）
  沐燊 P3 需求：Banner 支持定时上下架；同一广告位支持多图轮播

  数据来源：GET /api/ads?slot=xxx
    服务端按 start_at/end_at 时间窗过滤（不靠 cron），已过期/未生效的不返回；
    同一广告位多条按 sort_order 排，这里把「每条广告的多张图」和前后的广告拼成一条轮播带。

  用法：
    <AdSlot slot="home_banner" :height="170" />
  说明：
    - 没有投放时整块不渲染（不占位、不显示空框）
    - 图片按 16:9 之外的广告位尺寸自适应 object-fit: cover
-->
<template>
  <div v-if="slides.length" class="ad-slot" :style="{ height: heightPx }">
    <div
      class="ad-track"
      :style="{ transform: `translateX(-${index * 100}%)`, transition: animating ? 'transform .45s ease' : 'none' }"
    >
      <a
        v-for="(s, i) in slides"
        :key="i"
        class="ad-slide"
        :href="s.link || undefined"
        @click="onClick(s, $event)"
      >
        <img :src="s.image" :alt="s.title || '推广'" loading="lazy" />
        <div v-if="s.title" class="ad-title">{{ s.title }}</div>
      </a>
    </div>

    <!-- 多图时显示指示点 -->
    <div v-if="slides.length > 1" class="ad-dots">
      <span
        v-for="(s, i) in slides"
        :key="i"
        class="ad-dot"
        :class="{ 'is-active': i === index }"
        @click.stop="go(i)"
      ></span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api'

const props = defineProps({
  slot: { type: String, required: true },
  height: { type: [Number, String], default: 160 },
  interval: { type: Number, default: 4000 },
  rounded: { type: Boolean, default: true },
})

const router = useRouter()
const slides = ref([])
const index = ref(0)
const animating = ref(true)
let timer = null

const heightPx = computed(() =>
  typeof props.height === 'number' ? `${props.height}px` : props.height
)

function flatten(items) {
  // 一条广告多图 → 多张幻灯片；多条广告按 sort_order 顺次拼接，形成同一广告位的轮播带
  const out = []
  items.forEach((a) => {
    const imgs = Array.isArray(a.images) ? a.images : []
    imgs.forEach((u, i) => {
      out.push({
        image: u,
        title: i === 0 ? a.title : null,
        link: a.link_url || null,
        adId: a.id,
      })
    })
  })
  return out
}

async function load() {
  try {
    const res = await api.get('/ads', { params: { slot: props.slot } })
    const data = (res && res.data) || {}
    const items = Array.isArray(data.items) ? data.items : []
    slides.value = flatten(items)
    index.value = 0
    start()
  } catch (e) {
    slides.value = []
  }
}

function start() {
  stop()
  if (slides.value.length < 2) return
  timer = setInterval(() => {
    animating.value = true
    index.value = (index.value + 1) % slides.value.length
  }, Math.max(props.interval, 1500))
}

function stop() {
  if (timer) clearInterval(timer)
  timer = null
}

function go(i) {
  animating.value = false
  index.value = i
  // 下一帧恢复过渡，避免点回第 0 张时整条轨道倒着滑
  requestAnimationFrame(() => {
    animating.value = true
  })
  start()
}

function onClick(s, e) {
  if (!s.link) return
  // 站内路径走 router，外链走原生跳转
  if (s.link.startsWith('/')) {
    e.preventDefault()
    router.push(s.link)
  }
}

watch(() => props.slot, load)

onMounted(load)
onUnmounted(stop)
</script>

<style scoped>
.ad-slot {
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  background: #f2f3f5;
  margin: 10px 12px;
}
.ad-track { display: flex; height: 100%; width: 100%; }
.ad-slide {
  position: relative;
  flex: 0 0 100%;
  height: 100%;
  display: block;
  text-decoration: none;
}
.ad-slide img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ad-title {
  position: absolute; left: 0; right: 0; bottom: 0;
  padding: 18px 12px 8px;
  font-size: 12px; color: #fff;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.45) 100%);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ad-dots {
  position: absolute; right: 10px; bottom: 8px; display: flex; gap: 4px;
}
.ad-dot {
  width: 5px; height: 5px; border-radius: 3px; background: rgba(255, 255, 255, 0.55);
  transition: width 0.2s;
}
.ad-dot.is-active { width: 12px; background: #fff; }
</style>
