// useExtractColor · 公共取色 composable（沐燊 2026-07-02 设计）
// 用途：上传图片 → 自动提取底部主色 → 作为容器底色 / 渐变衔接色
// 沐燊原方案：底部 15% 区域采样，加深 0.7 避免过亮发白
// CORS / 加载失败 → 静默回退到 fallbackColor（静态方案）
//
// 用法：
//   const { color } = useExtractColor(() => props.imageUrl, '#583838')
//   <div :style="{ '--bg-color': color.value }">

import { ref, watch, onMounted, onBeforeUnmount } from 'vue'

export function useExtractColor(imageUrlRef, fallbackColor = '#583838', options = {}) {
  const {
    sampleRatio = 0.15, // 采样区域（底部 N%）
    darken = 0.7,       // 加深系数（避免浅色图取色发白）
    timeout = 6000      // 单次加载超时
  } = options

  const color = ref(fallbackColor)
  let timer = null
  let currentImg = null

  const getUrl = () => {
    return typeof imageUrlRef === 'function' ? imageUrlRef() : imageUrlRef.value
  }

  const getBottomAvgColor = (img) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    ctx.drawImage(img, 0, 0)
    const sampleH = Math.floor(canvas.height * sampleRatio)
    const data = ctx.getImageData(0, canvas.height - sampleH, canvas.width, sampleH).data
    let r = 0, g = 0, b = 0, n = 0
    for (let i = 0; i < data.length; i += 4) {
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n++
    }
    r = Math.floor(r / n * darken)
    g = Math.floor(g / n * darken)
    b = Math.floor(b / n * darken)
    return `rgb(${r},${g},${b})`
  }

  const extract = () => {
    if (timer) { clearTimeout(timer); timer = null }
    const url = getUrl()
    if (!url) {
      color.value = fallbackColor
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    currentImg = img
    let done = false
    img.onload = () => {
      if (done || currentImg !== img) return
      done = true
      if (timer) { clearTimeout(timer); timer = null }
      try {
        const c = getBottomAvgColor(img)
        if (c) color.value = c
      } catch (e) {
        // CORS 阻断 — 保持 fallback
      }
    }
    img.onerror = () => {
      if (done || currentImg !== img) return
      done = true
      if (timer) { clearTimeout(timer); timer = null }
    }
    timer = setTimeout(() => {
      if (done) return
      done = true
    }, timeout)
    img.src = url
  }

  onMounted(extract)
  watch(getUrl, () => {
    color.value = fallbackColor
    extract()
  })

  onBeforeUnmount(() => {
    if (timer) clearTimeout(timer)
    currentImg = null
  })

  return { color }
}