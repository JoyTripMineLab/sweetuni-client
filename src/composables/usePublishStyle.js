// usePublishStyle · 4 风格选择器 (B 方案 Day 1 · 未央 2026-10-21)
// 复用 P1-5 GoodItemPublish.vue 的 gi_ai_style localStorage 逻辑

import { ref, watch } from 'vue'

const STYLE_KEY = 'gi_ai_style'

export const AI_STYLES = [
  { id: 'elegant',  label: '优雅', hint: '文言意蕴 · 讲究 · 用典' },
  { id: 'literary', label: '文艺', hint: '细腻情感 · 第一人称 · 温度' },
  { id: 'simple',   label: '简洁', hint: '短句 · 口语 · 干净' },
  { id: 'playful',  label: '活泼', hint: '亲切俏皮 · 年轻化' },
]

export const DEFAULT_STYLE = 'elegant'

export function usePublishStyle() {
  // 初始化: localStorage 持久化, 默认 elegant
  const stored = (() => {
    try { return localStorage.getItem(STYLE_KEY) } catch (e) { return null }
  })()
  const style = ref(stored && AI_STYLES.some(s => s.id === stored) ? stored : DEFAULT_STYLE)

  // 持久化
  watch(style, (v) => {
    try { localStorage.setItem(STYLE_KEY, v) } catch (e) { /* 隐私模式忽略 */ }
  })

  const currentStyle = () => AI_STYLES.find(s => s.id === style.value) || AI_STYLES[0]

  // 未央 2026-10-29 · Day 3 修复: Day 1 Publish.vue 解构了 pickStyle 但这里没导出,点风格 chips 会报错
  function pickStyle(id) {
    if (AI_STYLES.some(s => s.id === id)) style.value = id
  }

  return { style, styles: AI_STYLES, currentStyle, pickStyle, STYLE_KEY }
}