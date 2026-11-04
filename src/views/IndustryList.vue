<!-- 板块详情页 · 板块 Banner + 商家 block 瀑布流（沐燊 2026-07-02 18:16 设计） -->
<!-- /market/:code 路由：板块大 Banner + 该业态所有入驻商家 block -->
<!-- 移除原"商家列表卡片"模式（沐燊 18:16 反馈：改为独立商家 block） -->
<template>
  <div class="industry-list">
    <!-- 顶部 nav-bar（沐燊 7/3 03:07 反馈：加返回首页按钮） -->
    <van-nav-bar
      :title="industry?.name || '板块详情'"
      left-arrow
      fixed
      @click-left="$router.push('/')"
    />

    <!-- 顶部城市栏 -->
    <div class="city-bar" @click="$router.push('/city')" style="margin-top: 46px">
      <van-icon name="location-o" />
      <span>{{ currentCity.name }}</span>
      <van-icon name="arrow-down" />
    </div>

    <!-- 板块大 Banner -->
    <MarketBanner
      :image-url="meta.banner_image_url"
      :title="industry?.name || ''"
      :subtitle="meta.subtitle || industry?.desc"
      :bg-color="meta.default_bg_color || industry?.bgColor || '#583838'"
      :count-text="merchantBlocks.length ? `共${merchantBlocks.length}家` : ''"
      @select="onBannerSelect"
    />

    <!-- 该板块所有商家 block 瀑布流 -->
    <div class="merchant-blocks" v-if="merchantBlocks.length">
      <MerchantBlock
        v-for="block in merchantBlocks"
        :key="block.merchant.id"
        :merchant="block.merchant"
        :products="block.products"
        @open="onMerchantOpen"
        @product="onProductSelect"
      />
    </div>

    <div v-else class="empty">
      <van-empty description="该城市暂无此类商家" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../api'
import { showToast } from 'vant'
import MarketBanner from '../components/MarketBanner.vue'
import MerchantBlock from '../components/MerchantBlock.vue'
import { INDUSTRIES, MERCHANT_BLOCKS, getBlocksByIndustry, getIndustryByCode } from '../mock/industries'
import { useCity } from '../composables/useCity'

const route = useRoute()
const router = useRouter()
// 未央 2026-11-04 · 城市统一走 useCity(全国 358 条地级区划 + 旧缓存迁移)
const { currentCity, loadCities } = useCity()

const industryCode = computed(() => route.params.code)
const industry = computed(() => getIndustryByCode(industryCode.value))
const merchantBlocks = computed(() => getBlocksByIndustry(industryCode.value))

// Phase 2 API 加载的 meta
const meta = reactive({
  banner_image_url: '',
  default_bg_color: '',
  subtitle: ''
})

const onBannerSelect = () => {
  showToast('板块大 Banner 入口（可跳搜索/筛选）')
}

const onMerchantOpen = (merchant) => {
  showToast(`进入 ${merchant.name} 主页`)
  // Phase 2.5: 跳商家主页
  // router.push(`/shop/${merchant.id}`)
}

const onProductSelect = (product) => {
  showToast(`查看商品：${product.name}`)
}

const loadMeta = async () => {
  try {
    const res = await api.get(`/industries/${industryCode.value}/meta`)
    if (res.code === 0 && res.data) {
      Object.assign(meta, res.data)
    }
  } catch (e) {
    // 静默失败 — 用硬编码默认
  }
}

onMounted(async () => {
  await loadCities()
  await loadMeta()
})
</script>

<style scoped>
.industry-list { background: #faf7f5; min-height: 100vh; padding-bottom: 40px; }
.city-bar {
  display: flex; align-items: center; gap: 4px;
  padding: 12px 16px; background: #fff; font-size: 14px; color: #666;
}
.merchant-blocks {
  display: flex; flex-direction: column;
}
.empty { padding: 60px 16px; }
</style>