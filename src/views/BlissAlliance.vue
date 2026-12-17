<!-- BlissAlliance.vue · 喜盟主页 (2026-12-17 沐燊：底部「喜盟」tab 进入后，主页面优先展示【喜盟·生态联动】板块) -->
<template>
  <div class="bliss-page">
    <van-nav-bar title="喜盟" left-arrow fixed placeholder @click-left="onBack" />

    <section class="bliss-hero">
      <div class="bliss-hero__title">喜盟 · 生态联动</div>
      <p class="bliss-hero__lead">跨域品牌协力，为婚约文化拓展更多浪漫可能，解锁人设、数字藏品、创意传播等特色服务。</p>
    </section>

    <div class="eco-list">
      <div
        v-for="b in ecoBrands"
        :key="b.id"
        class="eco-item"
        :style="{ '--eco-accent': b.gradient || 'linear-gradient(135deg,#f2b8cd 0%,#b96a86 100%)' }"
        @click="onEcoClick(b)"
      >
        <div class="eco-item__cover">
          <img v-if="b.cover" :src="b.cover" :alt="b.title" loading="lazy" class="eco-item__logo" />
          <span v-else class="eco-item__seal">{{ b.seal }}</span>
        </div>
        <div class="eco-item__body">
          <div class="eco-item__head">
            <div class="eco-item__title">{{ b.title }}</div>
            <span class="eco-item__badge">{{ b.badge }}</span>
          </div>
          <div class="eco-item__sub">{{ b.sub }}</div>
        </div>
        <van-icon name="arrow" class="eco-item__arrow" />
      </div>
    </div>

    <section class="quick-section">
      <div class="quick-title">更多服务</div>
      <div class="quick-grid">
        <button v-for="e in quickEntries" :key="e.id" class="quick-item" @click="$router.push(e.route)">
          <span class="quick-item__icon">{{ e.icon }}</span>
          <span class="quick-item__label">{{ e.title }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { safeBack } from '../utils/safeStorage'
import { ecoBrands as ecoBrandsStatic } from '../data/ecoBrands'
import { ecoBrandsApi } from '../api'

const router = useRouter()
const ecoBrands = ref(ecoBrandsStatic.slice())

function onBack() {
  if (window.history.length > 1) safeBack(router)
  else router.push('/')
}

async function loadEcoBrands() {
  try {
    const env = await ecoBrandsApi.list()
    if (env && Array.isArray(env.data) && env.data.length) ecoBrands.value = env.data
  } catch (e) {
    console.warn('[bliss] 生态品牌后端不可用，保持静态数据', e && e.message)
  }
}

function onEcoClick(b) {
  if (b && b.direct) {
    window.location.href = b.direct
    return
  }
  if (b && b.noDetail) {
    showToast(`${b.title} · ${b.sub}`)
    return
  }
  if (b && b.slug) {
    router.push(`/eco/${b.slug}`)
    return
  }
  showToast(`${b && b.title ? b.title : '生态伙伴'} · 敬请期待`)
}

// 原喜盟抽屉里的快捷入口（2026-12-17 起改为本页下方展示，避免功能丢失）
const quickEntries = [
  { id: 'good-item',  icon: '🌱', title: '好物发布', route: '/good-item-publish' },
  { id: 'drafts',     icon: '📭', title: '草稿箱',   route: '/good-item-drafts' },
  { id: 'my-posts',   icon: '📮', title: '我的发布', route: '/my-posts' },
  { id: 'market',     icon: '🏪', title: '甜蜜集市', route: '/market' },
  { id: 'confession', icon: '💌', title: '世界告白', route: '/confession' },
  { id: 'couple',     icon: '💑', title: '头条情侣', route: '/couple' },
  { id: 'letter',     icon: '✉️', title: '匿名情书', route: '/letter' },
  { id: 'baby',       icon: '👶', title: '宝贝计划', route: '/baby-plan' },
  { id: 'vow',        icon: '💍', title: '白首契约', route: '/vow' },
]

onMounted(loadEcoBrands)
</script>

<style scoped>
.bliss-page { min-height: 100vh; background: #fffaf5; padding-bottom: 32px; }
.bliss-hero { padding: 18px 16px 6px; }
.bliss-hero__title { font-size: 20px; font-weight: 700; color: #7a2a2a; letter-spacing: 1px; }
.bliss-hero__lead { margin: 8px 0 0; font-size: 13px; line-height: 1.7; color: #8a6e6e; }
.eco-list { padding: 10px 14px 0; display: flex; flex-direction: column; gap: 12px; }
.eco-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(160, 100, 90, 0.10);
  cursor: pointer;
  transition: transform 0.15s ease;
}
.eco-item:active { transform: scale(0.985); }
.eco-item__cover {
  flex: 0 0 72px;
  width: 72px;
  height: 72px;
  border-radius: 14px;
  overflow: hidden;
  background: var(--eco-accent);
  display: flex;
  align-items: center;
  justify-content: center;
}
.eco-item__logo { width: 100%; height: 100%; object-fit: cover; display: block; }
.eco-item__seal { font-size: 28px; font-weight: 700; color: #fff; font-family: serif; }
.eco-item__body { flex: 1; min-width: 0; }
.eco-item__head { display: flex; align-items: center; gap: 8px; }
.eco-item__title { font-size: 16px; font-weight: 600; color: #2b2b2b; }
.eco-item__badge { font-size: 10px; padding: 1px 6px; border-radius: 999px; color: #fff; background: var(--eco-accent); }
.eco-item__sub { margin-top: 6px; font-size: 12px; color: #8c8c8c; line-height: 1.5; }
.eco-item__arrow { color: #ccc; font-size: 14px; }
.quick-section { margin: 20px 14px 0; padding: 14px; background: #fff; border-radius: 16px; box-shadow: 0 2px 12px rgba(160, 100, 90, 0.08); }
.quick-title { font-size: 14px; font-weight: 600; color: #7a2a2a; margin-bottom: 10px; }
.quick-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px 6px; }
.quick-item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 2px; border: 0; background: transparent; cursor: pointer; }
.quick-item:active { opacity: 0.7; }
.quick-item__icon { font-size: 22px; line-height: 1; }
.quick-item__label { font-size: 12px; color: #444; white-space: nowrap; }
</style>
