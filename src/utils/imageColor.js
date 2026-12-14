/**
 * 图片自动取色 · 沐燊 7/12 11:40 拍板
 *
 * 核心功能:
 *   extractMainColor(imageUrl)  从图片自动提取主色(Median Cut 算法)
 *
 * 配合已有的 marketTheme.js 工具:
 *   deriveFourColorSystem(hsl)   主色 → {bannerBg, productColor, tagColor, tagBg}
 *   buildBannerGradient(hsl)     主色 → CSS linear-gradient 字符串
 *
 * 设计原则(沐燊 7/12 11:26 三条要求):
 *   1. 仅用于渐变背景/装饰标签/色块点缀
 *   2. 禁止用提取色渲染正文/价格/按钮文字(必须固定高对比色)
 *   3. 实时计算,商家上传后立刻看到效果
 *
 * 算法: Median Cut
 *   - 缩小图片到 100x100 加速(实际像素 ≈ 1万)
 *   - 把所有像素放入一个 box(R/G/B 范围)
 *   - 找出范围最大的通道(轴),沿中位数切分
 *   - 递归切分直到 N 个 box(K=8)
 *   - 选像素最多的 box 的平均色作为主色
 *   - 转 HSL 返回
 */

import { hexToHsl, deriveFourColorSystem, buildBannerGradient, safeContrastText } from './marketTheme'

/**
 * Median Cut 取主色
 * @param {string} imageUrl - 图片 URL 或 dataURL
 * @returns {Promise<{h:number, s:number, l:number, hex:string}>}
 */
export async function extractMainColor(imageUrl) {
  // 1. 加载图片到 canvas
  const img = await loadImage(imageUrl)
  const canvas = document.createElement('canvas')
  const SIZE = 100
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, SIZE, SIZE)

  // 2. 拿到像素数据
  const imgData = ctx.getImageData(0, 0, SIZE, SIZE).data
  const pixels = []
  for (let i = 0; i < imgData.length; i += 4) {
    const r = imgData[i]
    const g = imgData[i + 1]
    const b = imgData[i + 2]
    const a = imgData[i + 3]
    if (a < 125) continue // 跳过透明像素
    // 跳过极亮/极暗像素(通常是背景/阴影,不是主色)
    if (r > 240 && g > 240 && b > 240) continue
    if (r < 15 && g < 15 && b < 15) continue
    pixels.push([r, g, b])
  }

  if (pixels.length === 0) {
    // 图片全透明或全白,返回默认中性色
    return { h: 0, s: 0, l: 50, hex: '#808080' }
  }

  // 3. Median Cut 递归切分
  const boxes = [makeBox(pixels)]
  const TARGET_BOXES = 8
  while (boxes.length < TARGET_BOXES) {
    // 找最大 box(像素数最多)
    let maxIdx = -1
    let maxSize = 0
    boxes.forEach((box, idx) => {
      if (box.pixels.length > maxSize) {
        maxSize = box.pixels.length
        maxIdx = idx
      }
    })
    if (maxIdx === -1 || boxes[maxIdx].pixels.length < 2) break

    // 切分最大 box
    const box = boxes[maxIdx]
    const halves = splitBox(box)
    if (!halves) break
    boxes.splice(maxIdx, 1, ...halves)
  }

  // 4. 选像素最多的 box 的平均色作为主色
  boxes.sort((a, b) => b.pixels.length - a.pixels.length)
  const mainBox = boxes[0]
  const avgRgb = averageColor(mainBox.pixels)
  const hex = rgbToHex(avgRgb[0], avgRgb[1], avgRgb[2])
  const hsl = hexToHsl(hex)

  return { ...hsl, hex }
}

/**
 * 加载图片(支持 URL 和 dataURL)
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/**
 * 创建一个 box(R/G/B 范围 + 像素列表)
 */
function makeBox(pixels) {
  let rMin = 255, rMax = 0
  let gMin = 255, gMax = 0
  let bMin = 255, bMax = 0
  for (const [r, g, b] of pixels) {
    if (r < rMin) rMin = r
    if (r > rMax) rMax = r
    if (g < gMin) gMin = g
    if (g > gMax) gMax = g
    if (b < bMin) bMin = b
    if (b > bMax) bMax = b
  }
  return {
    rMin, rMax, gMin, gMax, bMin, bMax,
    pixels
  }
}

/**
 * 沿范围最大的通道切分 box
 */
function splitBox(box) {
  const rRange = box.rMax - box.rMin
  const gRange = box.gMax - box.gMin
  const bRange = box.bMax - box.bMin
  const maxRange = Math.max(rRange, gRange, bRange)

  let sortKey
  if (maxRange === rRange) sortKey = 0
  else if (maxRange === gRange) sortKey = 1
  else sortKey = 2

  // 沿通道排序,取中位数切分
  box.pixels.sort((a, b) => a[sortKey] - b[sortKey])
  const mid = Math.floor(box.pixels.length / 2)
  const left = box.pixels.slice(0, mid)
  const right = box.pixels.slice(mid)
  if (left.length === 0 || right.length === 0) return null
  return [makeBox(left), makeBox(right)]
}

/**
 * 计算平均色
 */
function averageColor(pixels) {
  let r = 0, g = 0, b = 0
  for (const [pr, pg, pb] of pixels) {
    r += pr; g += pg; b += pb
  }
  const n = pixels.length
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)]
}

/**
 * RGB → HEX
 */
function rgbToHex(r, g, b) {
  const toHex = (n) => n.toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

/**
 * WCAG 对比度计算(用于安全护栏)
 * @param {string} hex1 - 颜色1
 * @param {string} hex2 - 颜色2
 * @returns {number} 对比度,范围 1-21
 *   - 4.5: AA 级正文
 *   - 7:   AAA 级正文
 */
export function wcagContrast(hex1, hex2) {
  const l1 = relativeLuminance(hex1)
  const l2 = relativeLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

function relativeLuminance(hex) {
  const m = hex.replace('#', '')
  const r = parseInt(m.substr(0, 2), 16) / 255
  const g = parseInt(m.substr(2, 2), 16) / 255
  const b = parseInt(m.substr(4, 2), 16) / 255
  const [R, G, B] = [r, g, b].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  )
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

/**
 * 取色 + 派生一站式(返回完整 4 色体系 + 撞色文字)
 * @param {string} imageUrl
 * @returns {Promise<{hsl, hex, theme: {bannerBg, productColor, tagColor, tagBg, gradient, textColor, contrast}}>}
 */
export async function extractAndDerive(imageUrl) {
  const hsl = await extractMainColor(imageUrl)
  // 沐燊 7/12 12:05：撞色文字（自动满足 WCAG 4.5）
  const theme = deriveFourColorSystem(hsl.hex)
  const gradient = buildBannerGradient(hsl.hex)
  const textInfo = safeContrastText(hsl.hex)
  return {
    hsl,
    hex: hsl.hex,
    theme: {
      ...theme,
      gradient,
      textColor: textInfo.text,
      textContrast: textInfo.contrast,
      textIsAA: textInfo.isAA
    }
  }
}