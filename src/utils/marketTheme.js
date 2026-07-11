/**
 * 甜蜜集市瀑布流设计规范 v1.0 · 取色公式工具库
 * 沐燊 7/11 19:10 发布
 *
 * 核心公式:
 *   四色体系 = 主色 + HSL 派生 3 色 (productColor, tagColor, tagBg)
 *              + banner 四色 (deep/mid/light/pale)
 *   Banner = linear-gradient(160deg, 4 色按 0%/30%/60%/100%)
 *
 * 用途:
 *   1. 后台新增商家时, 只需指定一个主色, 自动派生完整色彩体系
 *   2. 保持不同商家视觉差异化但单家内氛围统一
 *   3. 未来商品详情页 / 价格标签展开时, 直接复用现有 productColor/tagColor/tagBg
 */

// ========== HSL ↔ HEX 转换（核心数学运算） ==========
/**
 * HEX → HSL
 * @param {string} hex - 形如 '#5e3a8c'
 * @returns {{h: number, s: number, l: number}} h: 0-360, s/l: 0-100
 */
export function hexToHsl(hex) {
  const m = hex.replace('#', '')
  const r = parseInt(m.substr(0, 2), 16) / 255
  const g = parseInt(m.substr(2, 2), 16) / 255
  const b = parseInt(m.substr(4, 2), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  let l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0))
        break
      case g:
        h = ((b - r) / d + 2)
        break
      default:
        h = ((r - g) / d + 4)
    }
    h *= 60
  }
  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  }
}

/**
 * HSL → HEX
 * @param {number} h - 0-360
 * @param {number} s - 0-100
 * @param {number} l - 0-100
 */
export function hslToHex(h, s, l) {
  l = l / 100
  const a = (s * Math.min(l, 1 - l)) / 100
  const f = (n) => {
    const k = (n + h / 30) % 12
    const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(c * 255).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

// ========== 4.1 四色体系派生（核心公式） ==========
/**
 * 输入主色, 派生完整四色体系
 * H 保持不变（色相统一 → 氛围统一）
 * S/L 在指定档位变化（视觉差异化）
 *
 * 两种实现模式 (按 mode 参数):
 *   'spec'  (默认) - 严格按《规范 v1.0》第 4.4 节 HSL 固定档位派生
 *                    S=15,L=92  →  适用于饱和度足够高的主色 (S>60%)，输出接近规范案例
 *                    饱和度低于 60% 的主色会变成灰调（这是规范未说但发现的现象）
 *   'adaptive'     - 按主色饱和度自适应（主色 s × 0.5 区间 30-60%），
 *                    生成结果视觉效果更接近《规范 v1.0》第 4.3 案例
 *
 * @param {string} themeHex - 形如 '#5e3a8c'
 * @param {string} mode - 'spec' | 'adaptive'
 * @returns {FourColorSystem}
 */
export function deriveFourColorSystem(themeHex, mode = 'spec') {
  const { h, s } = hexToHsl(themeHex)

  if (mode === 'adaptive') {
    // 视觉优化模式：让低饱和的主色也能产生鲜明的浅色
    const adaptiveS = Math.max(30, Math.min(s * 0.6, 60))
    return {
      productColor: hslToHex(h, adaptiveS, 95),
      tagColor:     hslToHex(h, Math.min(85, s * 1.2), 45),
      tagBg:        hslToHex(h, adaptiveS * 0.7, 97),
      bannerDeep:   hslToHex(h, Math.min(60, s * 1.2), 8),
      bannerMid:    hslToHex(h, Math.min(85, s), 35),
      bannerLight:  hslToHex(h, Math.min(85, s * 0.7), 65),
      bannerPale:   hslToHex(h, Math.min(60, s * 0.5), 90)
    }
  }

  // 严格按《规范 v1.0》字面派生
  return {
    productColor: hslToHex(h, 15, 92),       // 卡片图底色（极浅）
    tagColor:     hslToHex(h, 70, 45),       // 标签文字色（饱和深）
    tagBg:        hslToHex(h, 20, 95),       // 标签背景色（极浅）
    bannerDeep:   hslToHex(h, Math.min(60, s), 8),   // 0%  · 近乎黑同色相
    bannerMid:    hslToHex(h, 60, 35),                // 30% · 饱和主色
    bannerLight:  hslToHex(h, 50, 65),                // 60% · 明度提升
    bannerPale:   hslToHex(h, 30, 90)                 // 100% · 接近白
  }
}

/**
 * 输入主色, 生成完整 banner 渐变
 * 直接返回可设置给 background 的字符串
 *
 * @param {string} themeHex 主色
 * @param {string} mode 'spec' | 'adaptive'
 */
export function buildBannerGradient(themeHex, mode = 'spec') {
  const c = deriveFourColorSystem(themeHex, mode)
  return `linear-gradient(160deg, ${c.bannerDeep} 0%, ${c.bannerMid} 30%, ${c.bannerLight} 60%, ${c.bannerPale} 100%)`
}

// ========== 一站式 merchant 主题生成 ==========
/**
 * 给定基础数据 + 主色, 自动派生出带完整色系的 merchant 主题
 * 用于: 后台新增商家时, 运营只需指定主色, 系统自动计算其余所有色值
 *
 * @param {object} base - { id, title, subtitle, count, decoEmoji, products, themeColor }
 * @returns {object} 完整 merchant 主题对象
 */
export function generateMerchantTheme(base) {
  const themeHex = base.themeColor || base.themeHex || '#5e3a8c'
  const sys = deriveFourColorSystem(themeHex)
  return {
    ...base,
    themeColor: themeHex,
    bannerBg: buildBannerGradient(themeHex),
    theme: sys  // 四色体系子对象,供商品卡/详情页复用
  }
}

/**
 * 批量处理一组 merchants
 */
export function batchGenerateThemes(merchants) {
  return merchants.map(generateMerchantTheme)
}

// ========== 11 分类·主色常量（沐燊 7/11 18:21 立） ==========
/**
 * 11 大品类的主色表
 * 切换 Tab 时, 按 code 查询主色, 然后派生对应区块的四色体系
 */
export const CATEGORY_THEME_HEX = {
  photo:     '#5e3a8c',  // 影楼   · 紫 (光影神秘)
  hotel:     '#b45353',  // 酒店   · 酒红 (典雅)
  flower:    '#db2777',  // 花店   · 玫红 (浪漫)
  master:    '#795548',  // 司仪   · 棕 (麦金质朴)
  wedding:   '#7c3aed',  // 礼服   · 紫 (优雅)
  gifts:     '#ea580c',  // 喜品   · 橙 (温暖)
  jewelry:   '#d4af37',  // 珠宝   · 金 (典藏)
  furniture: '#16a34a',  // 家居   · 绿 (生活感)
  honeymoon: '#0284c7',  // 蜜月   · 蓝 (海景)
  travel:    '#9333ea',  // 旅行   · 紫 (梦幻)
  companion: '#dc2626'   // 伴手礼 · 红 (喜庆)
}

/**
 * 根据 industry code 查询主色
 */
export function getCategoryThemeHex(code) {
  return CATEGORY_THEME_HEX[code] || '#5e3a8c'
}

/**
 * 一站式: 按 industry code 生成完整商户主题
 */
export function generateCategoryTheme(code, base = {}) {
  return generateMerchantTheme({
    code,
    themeColor: getCategoryThemeHex(code),
    ...base
  })
}

// ========== 缓存（性能优化） ==========
// 派生计算是昂贵的（HEX↔HSL 转换 + 4 色计算）
// 在前端每帧可能调用, 加缓存可避免重复运算
const _colorCache = new Map()
const _gradientCache = new Map()

/**
 * 带缓存的四色派生（推荐在组件渲染时使用）
 */
export function deriveFourColorSystemCached(themeHex) {
  if (_colorCache.has(themeHex)) return _colorCache.get(themeHex)
  const result = deriveFourColorSystem(themeHex)
  _colorCache.set(themeHex, result)
  return result
}

/**
 * 带缓存的 banner 渐变生成
 */
export function buildBannerGradientCached(themeHex) {
  if (_gradientCache.has(themeHex)) return _gradientCache.get(themeHex)
  const result = buildBannerGradient(themeHex)
  _gradientCache.set(themeHex, result)
  return result
}

/**
 * 清空缓存（开发环境热重载时使用）
 */
export function clearThemeCache() {
  _colorCache.clear()
  _gradientCache.clear()
}

// ========== 调试工具 ==========
/**
 * 打印四色体系到控制台, 方便调色时验证
 */
export function debugLogFourColorSystem(themeHex, label = '') {
  const sys = deriveFourColorSystem(themeHex)
  // eslint-disable-next-line no-console
  console.log(`[marketTheme] ${label || themeHex}:`, {
    theme: themeHex,
    ...sys,
    banner: `linear-gradient(160deg, ${sys.bannerDeep} 0%, ${sys.bannerMid} 30%, ${sys.bannerLight} 60%, ${sys.bannerPale} 100%)`
  })
  return sys
}
