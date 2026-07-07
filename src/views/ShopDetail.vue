<template>
  <div class="shop-detail" v-if="merchant">
    <!-- 顶部 nav-bar（沐燊 19:12 反馈：商品详情页退回上页即可） -->
    <van-nav-bar
      :title="merchant.brand_name || '商家详情'"
      left-arrow
      fixed
      @click-left="$router.back()"
    />

    <!-- 顶部城市栏 -->
    <div class="city-bar" @click="$router.push('/market')" style="margin-top: 46px">
      <van-icon name="location-o" />
      <span>{{ currentCity.name }}</span>
      <van-icon name="arrow-down" />
    </div>

    <!-- 商家信息 -->
    <div class="shop-header">
      <div class="shop-logo">{{ merchant.brand_name?.[0] }}</div>
      <div class="shop-info">
        <h1>{{ merchant.brand_name }}</h1>
        <p>{{ merchant.contact_phone }}</p>
        <p>{{ merchant.contact_name }}</p>
      </div>
    </div>

    <!-- 行业标签 -->
    <van-tag type="primary" size="large" class="industry-tag">
      {{ industryMap[merchant.industry]?.name }}
    </van-tag>

    <!-- 简介 -->
    <div class="section" v-if="merchant.intro">
      <h3>商家简介</h3>
      <p>{{ merchant.intro }}</p>
    </div>

    <!-- 产品/套餐 -->
    <div class="section" v-if="products.length">
      <h3>精选套餐</h3>
      <div class="product-list">
        <div v-for="p in products" :key="p.id" class="product-card">
          <div class="product-name">{{ p.name }}</div>
          <div class="product-price">¥{{ p.price }}</div>
          <div class="product-desc">{{ p.description }}</div>
        </div>
      </div>
    </div>

    <!-- 案例展示 -->
    <div class="section" v-if="cases.length">
      <h3>案例展示</h3>
      <div class="case-grid">
        <van-image
          v-for="c in cases" :key="c.id"
          :src="c.image_url"
          fit="cover"
          width="105" height="105" radius="8"
        />
      </div>
    </div>

    <!-- 底部预约按钮 -->
    <div class="bottom-bar">
      <van-button type="primary" block round @click="$router.push(`/book/${merchantId}`)">
        立即预约
      </van-button>
    </div>
  </div>

  <van-loading v-else-if="loading" class="loading-center" />
  <van-empty v-else description="商家不存在" />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getMerchantDetail, getMerchantProducts, getMerchantCases } from '../api/merchants'
import { showToast } from 'vant'

const route = useRoute()
const merchantId = route.params.merchantId
const currentCity = ref({ name: '南阳', code: 'ny' })
const merchant = ref(null)
const products = ref([])
const cases = ref([])
const loading = ref(false)

const industryMap = {
  wedding: { name: '锦绣嫁衣' }, hotel: { name: '福满喜宴' },
  jewelry: { name: '金玉满堂' }, flower: { name: '十里红妆' },
  photo: { name: '时光顾影' }, travel: { name: '甜蜜地图' },
  furniture: { name: '爱溢满屋' }
}

onMounted(async () => {
  const cached = localStorage.getItem('city')
  if (cached) currentCity.value = JSON.parse(cached)

  loading.value = true
  try {
    const [m, p, c] = await Promise.all([
      getMerchantDetail(merchantId),
      getMerchantProducts(merchantId),
      getMerchantCases(merchantId)
    ])
    merchant.value = m.data
    products.value = p.data || []
    cases.value = c.data || []
  } catch (e) {
    showToast('加载失败')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.shop-detail { background: #faf7f5; min-height: 100vh; padding-bottom: 80px; }
.city-bar {
  display: flex; align-items: center; gap: 4px;
  padding: 12px 16px; background: #fff; font-size: 14px; color: #666;
}
.shop-header {
  display: flex; align-items: center; gap: 16px;
  background: #fff; padding: 20px 16px;
}
.shop-logo {
  width: 64px; height: 64px; border-radius: 12px;
  background: #e85d75; color: #fff; font-size: 28px;
  display: flex; align-items: center; justify-content: center;
}
.shop-info h1 { font-size: 18px; margin: 0 0 6px; color: #333; }
.shop-info p { font-size: 13px; color: #666; margin: 0 0 3px; }
.industry-tag { margin: 0 16px 12px; }
.section { padding: 16px; background: #fff; margin-top: 10px; }
.section h3 { font-size: 15px; margin: 0 0 10px; color: #333; }
.section p { font-size: 14px; color: #666; margin: 0; }
.product-list { display: flex; flex-direction: column; gap: 10px; }
.product-card {
  padding: 12px; background: #faf7f5; border-radius: 8px;
}
.product-name { font-size: 14px; color: #333; font-weight: 600; }
.product-price { font-size: 16px; color: #e85d75; font-weight: bold; margin: 4px 0; }
.product-desc { font-size: 12px; color: #999; }
.case-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.bottom-bar {
  position: fixed; bottom: 0; left: 0; right: 0;
  padding: 12px 16px; background: #fff;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.08);
}
.loading-center { display: flex; justify-content: center; padding: 60px; }
</style>