// usePublishMedia · 9 图位分区 + 压缩 + 视频帧 (B 方案 Day 2 · 未央 2026-10-21)
//
// 图位分区沿用 520.baby P1 业务规格(沐燊 7/12 23:50):
//   主视觉 1-2 = 3:4 竖版 / 多角度 3-6 = 1:1 / 细节特写 7-9 = 1:1
//   图 10 联盟点评(35:100 竖向长条) = PC 端专属, H5 创作者端留 P2
//
// 压缩策略直接复用 P1-1: >500KB 自动压到 1024px@0.8(见 utils/imageUploader.js)

import { ref, computed, watch } from 'vue'
import { processImageFile, pickFiles, pickMultipleFilesCompat } from '../utils/imageUploader'

export const SLOTS = [
  { i: 0, group: 'hero',   label: '主视觉',   ratio: '3:4' },
  { i: 1, group: 'hero',   label: '主视觉',   ratio: '3:4' },
  { i: 2, group: 'angle',  label: '多角度',   ratio: '1:1' },
  { i: 3, group: 'angle',  label: '多角度',   ratio: '1:1' },
  { i: 4, group: 'angle',  label: '多角度',   ratio: '1:1' },
  { i: 5, group: 'angle',  label: '多角度',   ratio: '1:1' },
  { i: 6, group: 'detail', label: '细节特写', ratio: '1:1' },
  { i: 7, group: 'detail', label: '细节特写', ratio: '1:1' },
  { i: 8, group: 'detail', label: '细节特写', ratio: '1:1' },
]

export const GROUP_LABEL = {
  hero: '主视觉',
  angle: '多角度',
  detail: '细节特写',
}

const MAX_SLOTS = 9
const TRIGGER_DEBOUNCE_MS = 1500   // 1.5s 防抖, 对齐 P1 AI 触发时机

export function usePublishMedia(options = {}) {
  const { onReady } = options   // 素材就绪回调(触发 AI 用)

  // 9 格: { file, dataUrl, width, height, size, originalSize, compressed, busy, error }
  const slots = ref(Array(MAX_SLOTS).fill(null).map(() => ({
    file: null, dataUrl: '', width: 0, height: 0,
    size: 0, originalSize: 0, compressed: false, busy: false, error: '',
  })))

  // 视频(可选) + 视频帧封面
  const video = ref(null)          // { file, dataUrl, duration }
  const videoCover = ref('')       // dataUrl
  const videoBusy = ref(false)

  const filledCount = computed(() => slots.value.filter(s => s.dataUrl).length)
  const heroCount = computed(() => slots.value.filter((s, i) => s.dataUrl && i < 2).length)
  const hasMedia = computed(() => filledCount.value > 0 || !!videoCover.value)

  let triggerTimer = null

  function scheduleTrigger() {
    if (triggerTimer) clearTimeout(triggerTimer)
    triggerTimer = setTimeout(() => {
      if (typeof onReady === 'function') onReady({
        imageUrls: slots.value.filter(s => s.dataUrl).map(s => s.dataUrl),
        videoCover: videoCover.value,
        filled: filledCount.value,
      })
    }, TRIGGER_DEBOUNCE_MS)
  }

  // 单格填充: 处理一个 File → 压缩 → 写入槽位
  async function fillSlot(index, file) {
    if (index < 0 || index >= MAX_SLOTS || !file) return false
    const slot = slots.value[index]
    slot.busy = true
    slot.error = ''
    try {
      const r = await processImageFile(file)
      slot.file = file
      slot.dataUrl = r.dataUrl
      slot.width = r.width
      slot.height = r.height
      slot.size = r.size
      slot.originalSize = r.originalSize
      slot.compressed = r.compressed
      scheduleTrigger()
      return true
    } catch (e) {
      slot.error = e?.message || '图片处理失败'
      return false
    } finally {
      slot.busy = false
    }
  }

  // 从指定槽位起填(单选)
  async function pickInto(index) {
    const files = await pickFiles({ multiple: false, accept: 'image/*' })
    if (!files.length) return
    await fillSlot(index, files[0])
  }

  // 相册批量选图(P1-4 兼容: 自动检测 multiple 支持)
  // 智能分配: 从第一个空格开始顺序填
  async function pickBatch() {
    const emptyIndexes = slots.value
      .map((s, i) => (s.dataUrl ? -1 : i))
      .filter(i => i !== -1)
    if (emptyIndexes.length === 0) return

    const files = await pickMultipleFilesCompat({ maxCount: emptyIndexes.length })
    if (!files.length) return

    for (let k = 0; k < files.length && k < emptyIndexes.length; k++) {
      await fillSlot(emptyIndexes[k], files[k])
    }
  }

  function removeAt(index) {
    if (index < 0 || index >= MAX_SLOTS) return
    slots.value[index] = {
      file: null, dataUrl: '', width: 0, height: 0,
      size: 0, originalSize: 0, compressed: false, busy: false, error: '',
    }
    scheduleTrigger()
  }

  // 视频帧截取(纯前端 canvas, 不依赖后端)
  function extractVideoCover(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file)
      const v = document.createElement('video')
      v.preload = 'metadata'
      v.muted = true
      v.playsInline = true

      const cleanup = () => { try { URL.revokeObjectURL(url) } catch (e) { /* noop */ } }

      v.onloadeddata = () => {
        // 跳到 10% 处(避免纯黑首帧)
        v.currentTime = Math.min(0.1, (v.duration || 1) * 0.1)
      }
      v.onseeked = () => {
        try {
          const canvas = document.createElement('canvas')
          // 封面按 1:1 裁切(对齐细节特写区比例)
          const size = Math.min(v.videoWidth || 320, v.videoHeight || 320)
          canvas.width = size
          canvas.height = size
          const ctx = canvas.getContext('2d')
          const sx = ((v.videoWidth || size) - size) / 2
          const sy = ((v.videoHeight || size) - size) / 2
          ctx.drawImage(v, sx, sy, size, size, 0, 0, size, size)
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
          cleanup()
          resolve({ dataUrl, width: size, height: size, duration: v.duration || 0 })
        } catch (e) {
          cleanup()
          reject(e)
        }
      }
      v.onerror = () => { cleanup(); reject(new Error('视频解码失败')) }
      v.src = url
    })
  }

  async function pickVideo() {
    const files = await pickFiles({ multiple: false, accept: 'video/*' })
    if (!files.length) return
    videoBusy.value = true
    try {
      const r = await extractVideoCover(files[0])
      video.value = { file: files[0], dataUrl: r.dataUrl, duration: r.duration }
      videoCover.value = r.dataUrl
      scheduleTrigger()
    } catch (e) {
      videoBusy.value = false
      throw e
    } finally {
      videoBusy.value = false
    }
  }

  function removeVideo() {
    video.value = null
    videoCover.value = ''
    scheduleTrigger()
  }

  function clearAll() {
    slots.value = Array(MAX_SLOTS).fill(null).map(() => ({
      file: null, dataUrl: '', width: 0, height: 0,
      size: 0, originalSize: 0, compressed: false, busy: false, error: '',
    }))
    removeVideo()
  }

  // 快照(草稿用)
  function snapshot() {
    return {
      slots: slots.value.map(s => ({ dataUrl: s.dataUrl, width: s.width, height: s.height })),
      videoCover: videoCover.value,
    }
  }

  function restore(snap) {
    if (!snap) return
    if (Array.isArray(snap.slots)) {
      snap.slots.forEach((s, i) => {
        if (i < MAX_SLOTS && s && s.dataUrl) {
          slots.value[i] = { ...slots.value[i], dataUrl: s.dataUrl, width: s.width, height: s.height }
        }
      })
    }
    if (snap.videoCover) videoCover.value = snap.videoCover
  }

  function dispose() {
    if (triggerTimer) clearTimeout(triggerTimer)
  }

  return {
    slots, video, videoCover, videoBusy,
    filledCount, heroCount, hasMedia,
    pickInto, pickBatch, pickVideo, removeVideo, clearAll,
    snapshot, restore, dispose,
    SLOTS, MAX_SLOTS, GROUP_LABEL, TRIGGER_DEBOUNCE_MS,
  }
}