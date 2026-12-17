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

    <section class="join-card" @click="onJoin">
      <div class="join-card__icon">🤝</div>
      <div class="join-card__body">
        <div class="join-card__title">加入联盟</div>
        <div class="join-card__sub">成为喜盟生态伙伴，一起把喜事做得更有意思</div>
      </div>
      <van-icon name="arrow" class="join-card__arrow" />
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

// 2026-12-17 18:43 沐燊：移除「更多服务」，改为「加入联盟」入口 → 入驻申请页
function onJoin() {
  router.push('/alliance/apply')
}

onMounted(loadEcoBrands)
</script>

<style scoped>
.bliss-page { min-height: 100vh; background: #fffaf5; padding-bottom: 32px; }
.bliss-hero { padding: 18px 16px 6px; }
.bliss-hero__title { font-size: 20px; font-weight: 700; color: #7a2a2a; letter-spacing: 1px; }
.bliss-hero__lead { margin: 8px 0 0; font-size: 13px; line-height: 1.7; color: #8a6e6e; }
.eco-list { padding: 10px 14px 0; display: flex; flex-direction: column; gap: 14px; }
.eco-item {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 16px 16px 14px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(160, 100, 90, 0.10);
  cursor: pointer;
  transition: transform 0.15s ease;
}
.eco-item:active { transform: scale(0.985); }
.eco-item__cover {
  flex: 0 0 108px;
  width: 108px;
  height: 76px;
  border-radius: 16px;
  overflow: hidden;
  background: #fff;
  border: 1px solid #f5e6e2;
  box-shadow: 0 2px 8px rgba(160, 100, 90, 0.10);
  display: flex;
  align-items: center;
  justify-content: center;
}
.eco-item__logo { width: 100%; height: 100%; object-fit: contain; display: block; }
.eco-item__seal { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: var(--eco-accent); font-size: 34px; font-weight: 700; color: #fff; font-family: serif; }
.eco-item__body { flex: 1; min-width: 0; padding-left: 2px; }
.eco-item__head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.eco-item__title { font-size: 17px; font-weight: 600; color: #2b2b2b; }
.eco-item__badge { font-size: 10px; padding: 1px 7px; border-radius: 999px; color: #fff; background: var(--eco-accent); }
.eco-item__sub { margin-top: 8px; font-size: 12.5px; color: #8c8c8c; line-height: 1.6; }
.eco-item__arrow { color: #ccc; font-size: 14px; }
.join-card {
  margin: 18px 14px 0;
  padding: 16px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: 16px;
  background: linear-gradient(135deg, #fff1f5 0%, #ffe4ec 100%);
  border: 1px dashed #e8a8bd;
  box-shadow: 0 2px 12px rgba(160, 100, 90, 0.08);
  cursor: pointer;
  transition: transform 0.15s ease;
}
.join-card:active { transform: scale(0.985); }
.join-card__icon { flex: 0 0 44px; width: 44px; height: 44px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 22px; }
.join-card__body { flex: 1; min-width: 0; }
.join-card__title { font-size: 16px; font-weight: 600; color: #8a2f4a; }
.join-card__sub { margin-top: 4px; font-size: 12px; color: #a87787; line-height: 1.5; }
.join-card__arrow { color: #d79cae; font-size: 14px; }
</style>
