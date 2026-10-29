// usePublishDraft · 草稿自动保存 (B 方案 Day 1 · 未央 2026-10-21)
// 复用 P1-1 的 30s 后端防抖 + 1s localStorage 防抖 + beforeunload 模式

import { ref, watch, onMounted, onUnmounted } from 'vue'

const DRAFT_KEY = 'gi_publish_draft_creator'
const LOCAL_DEBOUNCE_MS = 1000     // 1s localStorage 防抖
const SERVER_DEBOUNCE_MS = 30000   // 30s 后端防抖

export function usePublishDraft(options = {}) {
  const { saveToServer } = options   // TODO(沐燊): 接 drafts API

  const draft = ref(null)
  const savedAt = ref(0)
  const hasDraft = ref(false)

  let localTimer = null
  let serverTimer = null

  function load() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        draft.value = JSON.parse(raw)
        hasDraft.value = true
        savedAt.value = draft.value.savedAt || 0
      }
    } catch (e) { /* 解析失败忽略 */ }
  }

  function persistLocal(payload) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...payload, savedAt: Date.now() }))
      savedAt.value = Date.now()
      hasDraft.value = true
    } catch (e) { /* 隐私模式忽略 */ }
  }

  // 1s localStorage 防抖
  function scheduleLocal(payload) {
    if (localTimer) clearTimeout(localTimer)
    localTimer = setTimeout(() => persistLocal(payload), LOCAL_DEBOUNCE_MS)
  }

  // 30s 后端防抖
  function scheduleServer(payload) {
    if (serverTimer) clearTimeout(serverTimer)
    serverTimer = setTimeout(async () => {
      if (typeof saveToServer === 'function') {
        try { await saveToServer(payload) } catch (e) { /* 静默 */ }
      }
    }, SERVER_DEBOUNCE_MS)
  }

  function watchDraft(getter) {
    let first = true
    watch(getter, (payload) => {
      if (first) { first = false; return }
      scheduleLocal(payload)
      scheduleServer(payload)
    }, { deep: true })
  }

  // onUnmounted 最后一次保存(不防抖)
  function flush(getter) {
    if (typeof getter === 'function') {
      try { persistLocal(getter()) } catch (e) { /* noop */ }
    }
  }

  function clear() {
    try { localStorage.removeItem(DRAFT_KEY) } catch (e) { /* noop */ }
    draft.value = null
    hasDraft.value = false
    savedAt.value = 0
  }

  let beforeUnloadHandler = null

  onMounted(() => {
    load()
  })

  onUnmounted(() => {
    if (localTimer) clearTimeout(localTimer)
    if (serverTimer) clearTimeout(serverTimer)
    if (beforeUnloadHandler) window.removeEventListener('beforeunload', beforeUnloadHandler)
  })

  return { draft, hasDraft, savedAt, load, watchDraft, flush, clear, DRAFT_KEY }
}