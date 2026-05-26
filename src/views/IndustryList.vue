<template>
  <div class="industry-list">
    <!-- 顶部城市栏 -->
    <div class="city-bar" @click="$router.push('/city')">
      <van-icon name="location-o" />
      <span>{{ currentCity.name }}</span>
      <van-icon name="arrow-down" />
    </div>

    <!-- 业态标签 -->
    <div class="industry-header">
      <div class="ind-icon">{{ currentIndustry?.icon }}</div>
      <div>
        <h1>{{ currentIndustry?.name }}</h1>
        <p>{{ currentIndustry?.desc }}</p>
      </div>
    </div>

    <!-- 商家列表 -->
    <div class="merchant-list" v-if="merchants.length">
      <div
        v-for="m in merchants"
        :key="m.id"
        class="merchant-card"
        @click="$router.push(`/shop/${m.id}`)"
      >
        <div class="merchant-logo">{{ m.brand_name?.[0] || '?' }}</div>
        <div class="merchant-info">
          <h3>{{ m.brand_name }}</h3>
          <p class="address">{{ m.contact_phone }} · {{ m.city_name }}</p>
          <p class="intro">{{ m.intro || '暂无简介' }}</p>
        </div>
        <van-icon name="arrow" class="arrow" />
      </div>
    </div>

    <!-- 无商家 -->
    <van-empty v-else description="该城市暂无此类商家" />

    <!-- 加载状态 -->
    <van-loading v-if="loading" class="loading-center" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getMerchantsByIndustry } from '../api/merchants'
import { showToast } from 'vant'

const route = useRoute()
const currentCity = ref({ name: '南阳', code: 'ny' })
const merchants = ref([])
const loading = ref(false)

const industryMap = {
  wedding: { icon: '👗', name: '锦绣嫁衣', desc: '婚纱礼服 · 婚嫁服饰 · 配饰租赁' },
  hotel: { icon: '🏨', name: '福满喜宴', desc: '婚宴酒店 · 宴席承办 · 庆典场地' },
  jewelry: { icon: '💎', name: '金玉满堂', desc: '婚嫁珠宝 · 情侣首饰' },
  flower: { icon: '🌺', name: '十里红妆', desc: '嫁妆好物 · 伴手礼 · 传统婚俗' },
  photo: { icon: '📷', name: '时光顾影', desc: '婚纱写真 · 婚礼跟拍 · 影像拍摄' },
  travel: { icon: '🗺', name: '甜蜜地图', desc: '情侣出游 · 蜜月旅行 · 短途路线' },
  furniture: { icon: '🏠', name: '爱溢满屋', desc: '婚房软装 · 婚嫁家居配套' }
}

const currentIndustry = computed(() => industryMap[route.params.industry])

onMounted(async () => {
  const cached = localStorage.getItem('city')
  if (cached) currentCity.value = JSON.parse(cached)

  loading.value = true
  try {
    const res = await getMerchantsByIndustry(route.params.industry, currentCity.value.code)
    merchants.value = res.data || []
  } catch (e) {
    showToast('加载失败')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.industry-list { background: #faf7f5; min-height: 100vh; }
.city-bar {
  display: flex; align-items: center; gap: 4px;
  padding: 12px 16px; background: #fff; font-size: 14px; color: #666;
}
.industry-header {
  display: flex; align-items: center; gap: 14px;
  padding: 16px; background: #fff; margin-bottom: 10px;
}
.ind-icon { font-size: 36px; }
.industry-header h1 { font-size: 18px; margin: 0 0 4px; color: #333; }
.industry-header p { font-size: 12px; color: #999; margin: 0; }
.merchant-list { padding: 0 16px; display: flex; flex-direction: column; gap: 10px; }
.merchant-card {
  display: flex; align-items: center; gap: 12px;
  background: #fff; padding: 14px; border-radius: 12px;
  cursor: pointer;
}
.merchant-logo {
  width: 48px; height: 48px; border-radius: 8px;
  background: #e85d75; color: #fff; font-size: 20px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.merchant-info { flex: 1; }
.merchant-info h3 { font-size: 15px; color: #333; margin: 0 0 4px; }
.merchant-info p { font-size: 12px; color: #999; margin: 0 0 3px; }
.merchant-info .intro { color: #666; font-size: 13px; }
.arrow { color: #ccc; }
.loading-center { display: flex; justify-content: center; padding: 40px; }
</style>