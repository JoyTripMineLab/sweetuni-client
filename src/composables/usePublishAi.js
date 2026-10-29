// usePublishAi · AI 任务状态机 + 熔断 (B 方案 Day 1 · 未央 2026-10-21)
// Day 3(未央 2026-10-29): trigger() 接真后端 POST /api/good-items/ai-smart-fill
// 复用 P1-5 的 aiTaskState idle/running/done/failed + 熔断规则(沐燊 10/17 23:16)

import { ref, computed } from 'vue'
import { goodItemsApi } from '../api'

export const AI_TASK_STATE = {
  IDLE: 'idle',
  RUNNING: 'running',
  DONE: 'done',
  FAILED: 'failed',
}

export function usePublishAi(options = {}) {
  const { onCircuitBreak } = options

  const aiTaskState = ref(AI_TASK_STATE.IDLE)
  const aiError = ref('')
  const aiProgress = ref(0)        // 0-100
  const aiFallback = ref(false)   // true = 兜底(识别不出)
  const fallbackMessage = ref('')

  // 熔断计数(沐燊 10/17: 1 次结构化异常 / 1 次工具调用错误即熔断)
  let circuitBroken = false
  let controller = null             // AbortController (取消用)

  const isRunning = computed(() => aiTaskState.value === AI_TASK_STATE.RUNNING)
  const canTrigger = computed(() => !isRunning.value && !circuitBroken)

  function reset() {
    aiTaskState.value = AI_TASK_STATE.IDLE
    aiError.value = ''
    aiProgress.value = 0
    aiFallback.value = false
    fallbackMessage.value = ''
    circuitBroken = false
  }

  // 触发 AI(视觉识别 + 4 类内容生成)
  // payload: { imageUrls: dataURL[], style, city: {name} }
  // 返回: { ok, data: {title, description, tags, category} }
  async function trigger(payload) {
    if (!canTrigger.value) return { skipped: true, reason: circuitBroken ? 'circuit_broken' : 'busy' }

    aiTaskState.value = AI_TASK_STATE.RUNNING
    aiError.value = ''
    aiProgress.value = 10
    controller = typeof AbortController !== 'undefined' ? new AbortController() : null

    // 视觉生成耗时长(实测 20~50s),进度条做假进度但卡在 90% 等真结果
    const progressTimer = setInterval(() => {
      if (aiProgress.value < 90) aiProgress.value += Math.random() * 6
    }, 1500)

    try {
      aiProgress.value = 20
      // Day 3: 真后端(dataURL 由后端 resolveImages 转存,与 PC 端 /ai-copy 同链路)
      const env = await goodItemsApi.aiSmartFill({
        image_urls: (payload.imageUrls || []).slice(0, 3),  // 只发前 3 张,对齐 PC AI_MAX_IMAGES
        style: payload.style || 'elegant',
        city_name: payload.city?.name || '',
      }, { signal: controller?.signal })
      aiProgress.value = 100
      aiTaskState.value = AI_TASK_STATE.DONE
      return { ok: true, data: env?.data || null }
    } catch (err) {
      // 用户主动取消 — 静默回到 IDLE(由 cancel() 处理),不算失败
      if (controller?._aborted || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
        aiTaskState.value = AI_TASK_STATE.IDLE
        return { ok: false, canceled: true }
      }
      // 熔断判断: 1 次结构化输出异常即停(保留 Day 1 规则)
      if (err && (err.name === 'StructuredOutputError' || err.name === 'ToolCallFormatError')) {
        circuitBroken = true
        aiTaskState.value = AI_TASK_STATE.FAILED
        aiError.value = err.message || 'AI 输出异常,已熔断切回 M3'
        if (typeof onCircuitBreak === 'function') onCircuitBreak(err)
        return { circuitBroken: true, err }
      }
      // 普通失败(超时/500/429)→ 可重试;429 提示语更明确
      aiTaskState.value = AI_TASK_STATE.FAILED
      const status = err?.response?.status
      aiError.value = status === 429
        ? 'AI 正在生成或当前排队中,请稍候再试'
        : (err?.message || 'AI 生成失败,可重试')
      return { ok: false, err }
    } finally {
      clearInterval(progressTimer)
      controller = null
    }
  }

  // 兜底(识别不出内容)
  function setFallback(message = '未能识别画面内容,请手动填写作品信息') {
    aiFallback.value = true
    fallbackMessage.value = message
    aiTaskState.value = AI_TASK_STATE.DONE
  }

  // 用户取消 (AbortController)
  function cancel() {
    if (controller) {
      controller._aborted = true
      try { controller.abort() } catch (e) { /* noop */ }
    }
    aiTaskState.value = AI_TASK_STATE.IDLE
    aiProgress.value = 0
    controller = null
  }

  return {
    aiTaskState, aiError, aiProgress, aiFallback, fallbackMessage,
    isRunning, canTrigger,
    trigger, setFallback, cancel, reset,
  }
}