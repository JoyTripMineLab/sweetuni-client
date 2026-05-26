<template>
  <div class="market-index">
    <!-- 顶部城市栏 -->
    <div class="city-bar" @click="$router.push('/city')">
      <van-icon name="location-o" />
      <span>{{ currentCity.name }}</span>
      <van-icon name="arrow-down" />
    </div>

    <div class="page-header">
      <h1>🏪 甜蜜集市</h1>
      <p>线下实体商家集中展示区，按业态分区陈列</p>
    </div>

    <!-- 七大业态 -->
    <div class="industry-grid">
      <div
        v-for="ind in industries"
        :key="ind.code"
        class="industry-card"
        @click="$router.push(`/market/${ind.code}`)"
      >
        <div class="ind-icon">{{ ind.icon }}</div>
        <div class="ind-info">
          <h3>{{ ind.name }}</h3>
          <p>{{ ind.desc }}</p>
        </div>
        <van-icon name="arrow" class="arrow" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const currentCity = ref({ name: '南阳', code: 'ny' })

const industries = [
  { code: 'wedding', icon: '👗', name: '锦绣嫁衣', desc: '婚纱礼服 · 婚嫁服饰 · 配饰租赁' },
  { code: 'hotel', icon: '🏨', name: '福满喜宴', desc: '婚宴酒店 · 宴席承办 · 庆典场地' },
  { code: 'jewelry', icon: '💎', name: '金玉满堂', desc: '婚嫁珠宝 · 情侣首饰 · 三金饰品' },
  { code: 'flower', icon: '🌺', name: '十里红妆', desc: '嫁妆好物 · 伴手礼 · 传统婚俗' },
  { code: 'photo', icon: '📷', name: '时光顾影', desc: '婚纱写真 · 婚礼跟拍 · 影像拍摄' },
  { code: 'travel', icon: '🗺', name: '甜蜜地图', desc: '情侣出游 · 蜜月旅行 · 短途路线' },
  { code: 'furniture', icon: '🏠', name: '爱溢满屋', desc: '婚房软装 · 婚嫁家居配套' }
]

onMounted(() => {
  const cached = localStorage.getItem('city')
  if (cached) currentCity.value = JSON.parse(cached)
})
</script>

<style scoped>
.market-index { background: #faf7f5; min-height: 100vh; }
.city-bar {
  display: flex; align-items: center; gap: 4px;
  padding: 12px 16px; background: #fff; font-size: 14px; color: #666;
}
.page-header { padding: 20px 16px 12px; background: #fff; }
.page-header h1 { font-size: 20px; margin: 0 0 6px; color: #333; }
.page-header p { font-size: 13px; color: #999; margin: 0; }
.industry-grid { padding: 12px 16px; display: flex; flex-direction: column; gap: 10px; }
.industry-card {
  display: flex; align-items: center; gap: 14px;
  background: #fff; padding: 16px; border-radius: 12px;
  cursor: pointer;
}
.ind-icon { font-size: 32px; flex-shrink: 0; }
.ind-info { flex: 1; }
.ind-info h3 { font-size: 15px; color: #333; margin: 0 0 4px; }
.ind-info p { font-size: 12px; color: #999; margin: 0; }
.arrow { color: #ccc; }
</style>