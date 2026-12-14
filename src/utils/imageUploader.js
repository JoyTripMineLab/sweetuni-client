/**
 * 图片上传工具（沐燊 7/12 21:55 优先级 C）
 * - File → base64 (FileReader)
 * - 超 1MB 自动压缩到 1080px
 * - 缩略图压缩到 200px
 */

/**
 * File → base64
 * @param {File} file
 * @returns {Promise<{dataUrl: string, width: number, height: number, size: number}>}
 */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * 压缩图片到指定最大宽度
 * @param {string} dataUrl
 * @param {number} maxWidth
 * @param {number} quality 0-1
 * @returns {Promise<{dataUrl, width, height, size}>}
 */
export async function compressImage(dataUrl, maxWidth = 1080, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      let { width, height } = img
      const ratio = width / height
      if (width > maxWidth) {
        width = maxWidth
        height = Math.round(width / ratio)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)
      const compressed = canvas.toDataURL('image/jpeg', quality)
      const size = Math.round((compressed.length * 3) / 4) // base64 → bytes
      resolve({ dataUrl: compressed, width, height, size })
    }
    img.onerror = reject
    img.src = dataUrl
  })
}

/**
 * 完整流程: File → 压缩后 base64
 * @param {File} file
 * @returns {Promise<{dataUrl, width, height, size, originalSize, compressed}>}
 */
// 沐燊 2026-09-23 17:25 · 修 413 痛点 · 更激进压缩:>500KB 就压,1024px 足够 AI 视觉,0.8 质量
export async function processImageFile(file) {
  const originalSize = file.size
  const dataUrl = await fileToDataUrl(file)
  const shouldCompress = originalSize > 500 * 1024
  const result = shouldCompress
    ? await compressImage(dataUrl, 1024, 0.8)
    : { dataUrl, width: 0, height: 0, size: originalSize }
  return {
    ...result,
    originalSize,
    compressed: shouldCompress
  }
}

/**
 * 触发文件选择器,返回 File[] (Promise 形式)
 * @param {Object} options
 * @param {boolean} options.multiple
 * @param {string} options.accept
 * @returns {Promise<File[]>}
 */
export function pickFiles({ multiple = false, accept = 'image/*' } = {}) {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.multiple = multiple
    input.style.display = 'none'
    input.onchange = (e) => {
      const files = Array.from(e.target.files || [])
      resolve(files)
      document.body.removeChild(input)
    }
    input.oncancel = () => {
      resolve([])
      if (input.parentNode) document.body.removeChild(input)
    }
    document.body.appendChild(input)
    input.click()
  })
}

/**
 * 未央 2026-10-08 · P1-4 相册批量选图浏览器兼容
 * 普通浏览器（iOS Safari/安卓原生）只支持单选,微信(X5)支持 multiple
 * 自动检测 + 顺序选择 + 累计,最多 maxCount 张
 * @param {Object} options
 * @param {number} options.maxCount - 最多选几张(默认 10)
 * @param {string} options.accept - accept 类型(默认 'image/*')
 * @returns {Promise<File[]>} 累积的 File[]
 */
export async function pickMultipleFilesCompat({ maxCount = 10, accept = 'image/*' } = {}) {
  const allFiles = []
  let remaining = maxCount
  // 检测:用 multiple input 试一次,如果能拿到 2+ 张图说明支持;否则走顺序选择
  const detectSupport = () => new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.multiple = true
    input.style.display = 'none'
    let resolved = false
    const finish = (supported) => {
      if (resolved) return
      resolved = true
      if (input.parentNode) document.body.removeChild(input)
      resolve(supported)
    }
    input.onchange = (e) => {
      const count = (e.target.files || []).length
      finish(count >= 2 || count >= maxCount)
    }
    // 5s 超时:用户取消或超时,fallback 到顺序模式
    setTimeout(() => finish(false), 5000)
    document.body.appendChild(input)
    input.click()
  })

  const supported = await detectSupport()
  if (supported) {
    // 微信/X5/Chrome 53+: 一次性选多张
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.multiple = true
    input.style.display = 'none'
    return new Promise((resolve) => {
      input.onchange = (e) => {
        const files = Array.from(e.target.files || []).slice(0, maxCount)
        resolve(files)
        document.body.removeChild(input)
      }
      input.oncancel = () => {
        resolve([])
        if (input.parentNode) document.body.removeChild(input)
      }
      document.body.appendChild(input)
      input.click()
    })
  }

  // 普通浏览器: 顺序单选 + 累计,最多 maxCount 张
  // 用户体验:每次选完,弹"继续添加"按钮;点"完成"提前结束
  while (remaining > 0) {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.multiple = false
    input.style.display = 'none'
    const files = await new Promise((resolve) => {
      input.onchange = (e) => {
        const list = Array.from(e.target.files || [])
        resolve(list)
        document.body.removeChild(input)
      }
      input.oncancel = () => {
        resolve([])
        if (input.parentNode) document.body.removeChild(input)
      }
      document.body.appendChild(input)
      input.click()
    })

    if (files.length === 0) break  // 用户取消,终止
    allFiles.push(...files)
    remaining = maxCount - allFiles.length

    if (remaining <= 0) break  // 已达上限

    // 弹窗询问是否继续添加
    const continueAdding = window.confirm(
      `已选择 ${allFiles.length} 张,还能继续添加 ${remaining} 张。\n点"确定"继续添加,点"取消"完成选图。`
    )
    if (!continueAdding) break
  }

  return allFiles.slice(0, maxCount)
}

/**
 * 把 dataUrl 列表打包成单条草稿/发布载荷
 * @param {string[]} dataUrls
 * @returns {{count, totalSize, images}}
 */
export function summarizeImages(dataUrls) {
  const totalSize = dataUrls.reduce((sum, url) => sum + Math.round((url.length * 3) / 4), 0)
  return {
    count: dataUrls.length,
    totalSize,
    totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
    images: dataUrls
  }
}

/**
 * 未央 2026-10-03 · 图片自动裁切适配模板比例
 * 中心裁切:太宽裁左右,太高裁上下,居中取目标比例
 * @param {string} dataUrl - base64 图片
 * @param {number} targetRatio - 目标宽高比 (width/height, 如 3/4=0.75, 1/1=1.0)
 * @param {number} [quality=0.9] - JPEG 质量
 * @returns {Promise<{dataUrl, width, height}>}
 */
export function cropToAspect(dataUrl, targetRatio, quality = 0.9) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const { width: w, height: h } = img
      const currentRatio = w / h
      let cropW, cropH, cropX, cropY

      if (Math.abs(currentRatio - targetRatio) < 0.01) {
        // 比例已匹配,直接返回
        resolve({ dataUrl, width: w, height: h })
        return
      }

      if (currentRatio > targetRatio) {
        // 太宽,裁左右
        cropH = h
        cropW = Math.round(h * targetRatio)
        cropX = Math.round((w - cropW) / 2)
        cropY = 0
      } else {
        // 太高,裁上下
        cropW = w
        cropH = Math.round(w / targetRatio)
        cropX = 0
        cropY = Math.round((h - cropH) / 2)
      }

      const canvas = document.createElement('canvas')
      canvas.width = cropW
      canvas.height = cropH
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH)
      const cropped = canvas.toDataURL('image/jpeg', quality)
      resolve({ dataUrl: cropped, width: cropW, height: cropH })
    }
    img.onerror = reject
    img.src = dataUrl
  })
}

/**
 * 槽位比例映射(9 图分区,跟 GoodItemPublish.vue uploadZones 对应)
 * 主视觉 1-2: 3:4 | 多角度 3-6: 1:1 | 细节 7-9: 3:4(模板1) 或 1:1(模板3) | 图10: 35:100
 */
export const SLOT_ASPECTS = {
  1: 3 / 4, 2: 3 / 4,              // 主视觉 3:4 竖版
  3: 1 / 1, 4: 1 / 1, 5: 1 / 1, 6: 1 / 1,  // 多角度 1:1 正方形
  7: 100 / 35, 8: 100 / 35, 9: 100 / 35,    // 细节特写 100:35 横版(沐燊 20:45 拍板)
  10: 35 / 100,                     // 联盟点评 35:100 竖向长条
}

/**
 * 按槽位索引获取目标比例
 * @param {number} slotIdx - 槽位索引(1-10)
 * @param {number} [detailTemplate=1] - 细节模板(1=3:4, 3=1:1)
 * @returns {number} 目标宽高比
 */
export function getSlotAspect(slotIdx, detailTemplate = 1) {
  if (slotIdx >= 7 && slotIdx <= 9 && detailTemplate === 3) return 1 / 1
  return SLOT_ASPECTS[slotIdx] || 1 / 1
}
