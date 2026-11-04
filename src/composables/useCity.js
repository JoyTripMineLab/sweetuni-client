// useCity · 城市数据 + 当前城市(统一管理)
// 沐燊 2026-11-04 13:21 拍板:底层库一次性收录全国地级区划(358 条),南阳市作示范起点
// 未央 2026-11-04 · 新建
import { ref, computed } from 'vue'
import { getCities } from '../api/merchants'

// 示范起点:南阳市(全国区划码 411300,sort_order=1)
export const DEFAULT_CITY = { name: '南阳市', code: '411300' }

export function useCity() {
  const cities = ref([])
  const currentCity = ref({ ...DEFAULT_CITY })
  const loading = ref(false)

  async function loadCities() {
    if (cities.value.length) return cities.value
    loading.value = true
    try {
      const res = await getCities()
      cities.value = res.data || []
      syncCachedCity()
    } catch (e) {
      console.error('[useCity] load failed', e)
    } finally {
      loading.value = false
    }
    return cities.value
  }

  // 旧缓存迁移:2026-11-04 之前本地缓存的 code 是拼音(bj/ny/sh...),现在改成 6 位区划码
  // 未央 2026-11-04:老缓存 code 查不到 → 按名字兜底 → 仍找不到就回默认南阳
  function syncCachedCity() {
    let cached = null
    try { cached = JSON.parse(localStorage.getItem('city') || 'null') } catch (e) { /* noop */ }
    if (cached && cached.code) {
      const byCode = cities.value.find(c => c.code === cached.code)
      if (byCode) {
        currentCity.value = { name: byCode.name, code: byCode.code }
        return
      }
      const bare = String(cached.name || '').replace(/市$/, '')
      const byName = cities.value.find(c => c.name === cached.name || c.name.replace(/市$/, '') === bare)
      if (byName) {
        currentCity.value = { name: byName.name, code: byName.code }
        localStorage.setItem('city', JSON.stringify(currentCity.value))
        return
      }
    }
    currentCity.value = { ...DEFAULT_CITY }
  }

  function setCity(c) {
    if (!c) return
    currentCity.value = { name: c.name, code: c.code }
    localStorage.setItem('city', JSON.stringify(currentCity.value))
  }

  // van-picker 用的列(Home.vue 城市选择弹窗)
  const cityColumns = computed(() => cities.value.map(c => ({ text: c.name, value: c.code })))

  return { cities, currentCity, loading, loadCities, setCity, cityColumns, DEFAULT_CITY }
}
