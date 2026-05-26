<template>
  <div class="city-list">
    <van-nav-bar title="选择城市" left-arrow @click-left="$router.back()" />
    <van-index-bar :index-list="indexList">
      <div v-for="group in cityGroups" :key="group.letter">
        <van-index-anchor :index="group.letter" />
        <van-cell
          v-for="city in group.cities"
          :key="city.code"
          :title="city.name"
          @click="selectCity(city)"
        />
      </div>
    </van-index-bar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCities } from '../api/merchants'
import { showToast } from 'vant'

const cityGroups = ref([])
const indexList = ref([])

onMounted(async () => {
  try {
    const res = await getCities()
    const cities = res.data

    // 按拼音首字母分组
    const map = {}
    cities.forEach(c => {
      const letter = c.pinyin?.[0]?.toUpperCase() || '#'
      if (!map[letter]) map[letter] = []
      map[letter].push(c)
    })

    indexList.value = Object.keys(map).sort()
    cityGroups.value = indexList.value.map(letter => ({
      letter,
      cities: map[letter]
    }))
  } catch (e) {
    showToast('城市加载失败')
  }
})

const selectCity = (city) => {
  localStorage.setItem('city', JSON.stringify({ name: city.name, code: city.code }))
  history.back()
}
</script>

<style scoped>
.city-list { min-height: 100vh; background: #faf7f5; }
</style>