<!-- 甜蜜集市首页 · 板块 + 商家 block 瀑布流（沐燊 2026-07-02 18:16 设计 · 未央实施） -->
<!-- 架构：顶部 tab 分类 → 每个板块 MarketBanner → 板块下商家独立 block 瀑布流 -->
<!-- 每家 block = 商家 Banner（自动取色）+ 10 商品横向卡片 -->
<template>
  <div class="market-index">
    <!-- 顶部 nav-bar（沐燊 7/3 03:07 反馈：加返回首页按钮） -->
    <van-nav-bar title="甜蜜集市" left-arrow fixed @click-left="$router.push('/')" />

    <!-- 顶部城市栏 -->
    <div class="city-bar" @click="$router.push('/city')" style="margin-top: 46px">
      <van-icon name="location-o" />
      <span>{{ currentCity.name }}</span>
      <van-icon name="arrow-down" />
    </div>

    <!-- 顶部 tab 分类（全部 + 7 大业态） -->
    <div class="tab-bar">
      <div
        v-for="t in TAB_LABELS"
        :key="t"
        :class="['tab', { active: activeTab === t }]"
        @click="activeTab = t"
      >{{ t }}</div>
    </div>

    <!-- 板块循环：板块 Banner + 商家 block 瀑布流 -->
    <template v-for="ind in displayedIndustries" :key="ind.code">
      <!-- 板块大 Banner（点击跳板块详情） -->
      <MarketBanner
        :image-url="getMeta(ind.code).banner_image_url"
        :title="ind.name"
        :subtitle="getMeta(ind.code).subtitle || ind.desc"
        :bg-color="getMeta(ind.code).default_bg_color || ind.bgColor"
        :count-text="getIndustryCount(ind.code)"
        @select="onBannerSelect(ind.code)"
      />

      <!-- 该板块下商家 block 瀑布流 -->
      <div class="merchant-blocks">
        <MerchantBlock
          v-for="block in getBlocksByIndustry(ind.code)"
          :key="block.merchant.id"
          :merchant="block.merchant"
          :products="block.products"
          @open="onMerchantOpen"
          @product="onProductSelect"
        />
      </div>
    </template>

    <div v-if="!displayedIndustries.length" class="empty">
      <van-empty description="该分类暂无内容" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api'
import { showToast } from 'vant'
import MarketBanner from '../components/MarketBanner.vue'
import MerchantBlock from '../components/MerchantBlock.vue'
import { INDUSTRIES, MERCHANT_BLOCKS, TAB_LABELS, getBlocksByIndustry } from '../mock/industries'

const router = useRouter()
const currentCity = ref({ name: '南阳', code: 'ny' })
const activeTab = ref('全部')

// Phase 2 API 加载的 meta（板块 banner_image_url / default_bg_color / subtitle）
const metaMap = reactive({})

const displayedIndustries = computed(() => {
  if (activeTab.value === '全部') return INDUSTRIES
  return INDUSTRIES.filter(i => i.name === activeTab.value)
})

const getMeta = (code) => metaMap[code] || {}

const getIndustryCount = (code) => {
  const n = getBlocksByIndustry(code).length
  return n ? `共${n}家` : ''
}

const onBannerSelect = (industryCode) => {
  router.push(`/market/${industryCode}`)
}

const onMerchantOpen = (merchant) => {
  showToast(`进入 ${merchant.name} 主页`)
  // Phase 2.5: 跳商家主页（沿用 WeddingDress 布局）
  // router.push(`/shop/${merchant.id}`)
}

const onProductSelect = (product) => {
  showToast(`查看商品：${product.name}`)
}

// Phase 2 后端接口（失败用硬编码默认）
const loadMeta = async () => {
  try {
    const res = await api.get('/industries/meta/all')
    if (res.code === 0 && Array.isArray(res.data)) {
      res.data.forEach(m => {
        if (m.industry_code) metaMap[m.industry_code] = m
      })
    }
  } catch (e) {
    // 静默失败 — 用硬编码默认
  }
}

onMounted(async () => {
  const cached = localStorage.getItem('city')
  if (cached) currentCity.value = JSON.parse(cached)
  await loadMeta()
})
</script>

<style scoped>
.market-index { background: #faf7f5; min-height: 100vh; padding-bottom: 40px; }
.city-bar {
  display: flex; align-items: center; gap: 4px;
  padding: 12px 16px; background: #fff; font-size: 14px; color: #666;
}
.tab-bar {
  display: flex; background: #fff;
  padding: 14px 20px; gap: 28px;
  overflow-x: auto; scrollbar-width: none;
  font-size: 16px; justify-content: flex-start;
  border-bottom: 1px solid #f0ece9;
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
.merchant-blocks {
  display: flex; flex-direction: column;
}
.empty { padding: 60px 16px; }
</style>