/**
 * 图片主色提取 + 毛玻璃渐变（未央 2026-12-30）
 * 从 ProductDetail.vue 抽出的公共实现，发布页实时预览与详情页共用，保证「预览=上线」。
 */

// 'r,g,b' → 往白色方向提亮 k（0-1）→ 'r,g,b'
export function lightenRgb(rgb, k) {
  return String(rgb)
    .split(',')
    .map((v) => Math.round(Number(v) + (255 - Number(v)) * k))
    .join(',')
}

// RGB → HSL → RGB：只提饱和度，不动色相（毛玻璃底色要「像主图」而不是「像水泥」）
export function boostSaturation({ r, g, b }, factor = 1.7) {
  const R = r / 255, G = g / 255, B = b / 255
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B)
  const l = (mx + mn) / 2
  let h = 0, s = 0
  if (mx !== mn) {
    const d = mx - mn
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
    if (mx === R) h = ((G - B) / d + (G < B ? 6 : 0)) / 6
    else if (mx === G) h = ((B - R) / d + 2) / 6
    else h = ((R - G) / d + 4) / 6
  }
  s = Math.min(0.55, Math.max(0.2, s * factor))   // 太低发灰，太高发荧光
  const hue2rgb = (p0, q0, t) => {
    let t2 = t
    if (t2 < 0) t2 += 1
    if (t2 > 1) t2 -= 1
    if (t2 < 1 / 6) return p0 + (q0 - p0) * 6 * t2
    if (t2 < 1 / 2) return q0
    if (t2 < 2 / 3) return p0 + (q0 - p0) * (2 / 3 - t2) * 6
    return p0
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p0 = 2 * l - q
  return {
    r: hue2rgb(p0, q, h + 1 / 3) * 255,
    g: hue2rgb(p0, q, h) * 255,
    b: hue2rgb(p0, q, h - 1 / 3) * 255,
  }
}

// 从图片动态取主色（同源图片走 canvas；跨域/失败一律回落空串）
export function extractTint(url) {
  return new Promise((resolve) => {
    if (!url) return resolve('')
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const size = 24
        const cv = document.createElement('canvas')
        cv.width = size
        cv.height = size
        const ctx = cv.getContext('2d')
        ctx.drawImage(img, 0, 0, size, size)
        const d = ctx.getImageData(0, 0, size, size).data
        // 主色提取：按色相分桶 + 饱和度加权，避免主图偏白时取到「死白」而回落写死色
        const bins = new Map()
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) continue
          const r0 = d[i], g0 = d[i + 1], b0 = d[i + 2]
          const mx = Math.max(r0, g0, b0), mn = Math.min(r0, g0, b0)
          if (mx < 60) continue                              // 过暗区域（夜景/阴影）会把主色拉成灰黑
          const sat = mx === 0 ? 0 : (mx - mn) / mx
          if (sat < 0.12) continue                           // 近灰/近白，不参与主色
          let hue = 0
          const dl = mx - mn
          if (mx === r0) hue = ((g0 - b0) / dl + (g0 < b0 ? 6 : 0)) * 60
          else if (mx === g0) hue = ((b0 - r0) / dl + 2) * 60
          else hue = ((r0 - g0) / dl + 4) * 60
          const key = Math.floor(hue / 30) % 12                  // 12 个色相桶
          const cur = bins.get(key) || { r: 0, g: 0, b: 0, w: 0 }
          const w = sat * (0.4 + mx / 255)                   // 饱和度 + 亮度共同加权，越鲜明越代表主色
          cur.r += r0 * w; cur.g += g0 * w; cur.b += b0 * w; cur.w += w
          bins.set(key, cur)
        }
        let best = null
        for (const v of bins.values()) if (!best || v.w > best.w) best = v
        if (!best || !best.w) return resolve('')
        const avg = { r: best.r / best.w, g: best.g / best.w, b: best.b / best.w }
        const boosted = boostSaturation(avg, 1.75)
        resolve(`${Math.round(boosted.r)},${Math.round(boosted.g)},${Math.round(boosted.b)}`)
      } catch (e) {
        resolve('')
      }
    }
    img.onerror = () => resolve('')
    img.src = url
  })
}

// '#RRGGBB' → 'r,g,b'；非法返回 ''
export function hexToRgbString(hex) {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(String(hex || '').trim())
  if (!m) return ''
  const n = parseInt(m[1], 16)
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`
}

// 'r,g,b' → '#rrggbb'
export function rgbStringToHex(rgb) {
  const parts = String(rgb || '').split(',').map((v) => Number(v))
  if (parts.length !== 3 || parts.some((v) => !Number.isFinite(v))) return ''
  return '#' + parts.map((v) => Math.min(255, Math.max(0, Math.round(v))).toString(16).padStart(2, '0')).join('')
}

// 毛玻璃渐变（与详情页 .pd-frost 同一套公式）
export const DEFAULT_FROST_TINT = '214,226,206'
export function frostGradient(tint) {
  const base = tint || DEFAULT_FROST_TINT
  const c1 = lightenRgb(base, 0.46)
  const c2 = lightenRgb(base, 0.78)
  return `linear-gradient(180deg, rgba(${c1},0.60) 0%, rgba(${c2},0.78) 52%, rgba(255,252,249,0.97) 100%)`
}
