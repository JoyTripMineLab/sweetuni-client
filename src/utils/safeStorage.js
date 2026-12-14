/**
 * localStorage 安全读写工具
 * 2026-07-12 未央主理
 *
 * 历史修复:
 *   - 顶层 JSON.parse 无 try/catch → 白屏 bug(2026-07-12 凌晨)
 *   - 旧 localStorage 数据无版本 → 业务字段升级后崩溃(2026-07-12)
 *
 * 功能:
 *   safeJsonParse(key, fallback)     读取(顶层调用,自动 lazy migration)
 *   safeJsonSet(key, data)           写入(自动包 version envelope)
 *   safeBack(router)                 智能返回(history.length>1 时 back,否则 push('/'))
 *
 * 用法(白屏关键页面必须用这套):
 *   const likedSet = ref(new Set(safeJsonParse('confession_likes', [])))
 *   watch(likedSet, v => safeJsonSet('confession_likes', [...v]), { deep: true })
 *
 * 设计:Lazy Migration
 *   旧格式(纯数据)首次读取 → 自动 wrap 写成 envelope → 返回原数据(不丢)
 *   损坏数据 → JSON.parse 失败 → fallback
 *   跨版本 → 自动重置(默认;可传 migrate 函数)
 */

// 全局 schema 版本 · 业务字段升级时递增
export const STORAGE_VERSION = '2026-07-12-r1'

/**
 * 读取 localStorage(顶层调用,自动 lazy migration 到带版本格式)
 *
 * @param {string} key          localStorage key
 * @param {*} fallback          默认值(无数据/解析失败时返)
 * @param {object} [opts]
 * @param {string} [opts.version] 当前 schema 版本,默认 STORAGE_VERSION
 * @param {(oldData) => *} [opts.migrate] 跨版本迁移函数,默认 null(直接重置返 fallback)
 * @returns {*}
 */
export function safeJsonParse(key, fallback, opts = {}) {
  const version = opts.version || STORAGE_VERSION
  const migrate = opts.migrate || null

  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback

    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch (e) {
      console.warn(`[safeJsonParse] ${key} JSON.parse 失败,fallback:`, e?.message || e)
      // 损坏数据:删掉
      try { localStorage.removeItem(key) } catch (_) {}
      return fallback
    }

    // ===== Envelope 格式(__v + data)=====
    if (parsed && typeof parsed === 'object' && '__v' in parsed && 'data' in parsed) {
      // 版本匹配
      if (parsed.__v === version) return parsed.data
      // 版本不匹配 → 迁移或重置
      console.info(`[safeJsonParse] ${key} 版本迁移: ${parsed.__v} -> ${version}`)
      const next = migrate ? migrate(parsed.data) : fallback
      safeJsonSet(key, next, version)
      return next
    }

    // ===== 旧格式(纯数据)→ Lazy Migration =====
    // 检测到旧数据:立即升级成 envelope,保留原数据(不丢用户内容)
    console.info(`[safeJsonParse] ${key} 旧格式数据 → 自动升级`)
    safeJsonSet(key, parsed, version)
    return parsed
  } catch (e) {
    console.error(`[safeJsonParse] ${key} 异常:`, e)
    return fallback
  }
}

/**
 * 写入 localStorage(自动包 version envelope)
 *
 * @param {string} key
 * @param {*} data
 * @param {string} [version] 默认 STORAGE_VERSION
 */
export function safeJsonSet(key, data, version = STORAGE_VERSION) {
  try {
    localStorage.setItem(key, JSON.stringify({ __v: version, data }))
  } catch (e) {
    console.error(`[safeJsonSet] ${key} 写入失败:`, e)
  }
}

/**
 * 直接读 raw(无版本管理,用于临时数据)
 */
export function safeRawParse(raw, fallback) {
  if (raw == null) return fallback
  try {
    return JSON.parse(raw)
  } catch (e) {
    console.warn('[safeRawParse] parse failed:', e?.message || e)
    return fallback
  }
}

/**
 * 智能返回:有历史栈时 back,否则回主页
 *
 * 2026-07-12 未央修 bug:
 *   旧逻辑依赖 document.referrer,但 SPA 内部 router.push() 时 referrer 永远是空,
 *   导致所有子页面返回都直接跳首页(沐燊反馈:"6 大场景返回按钮直接回首页")。
 *   修复: 只用 window.history.length 判断。
 *
 * 边界:
 *   - 直链进入(history.length=1) → push('/')(回主页)
 *   - SPA 内部 push 进来(history.length>1) → back(回到上一页)
 */
export function safeBack(router) {
  if (!router) return
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}