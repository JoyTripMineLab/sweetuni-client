// 甜蜜集市占位数据（沐燊 2026-07-02 18:16 设计 · 未央实施）
// 7 板块 × 3 商家 = 21 家，每家 10 商品 = 210 个
// 用途：先补齐占位预览完整瀑布流视觉效果，后期接真实 API

// 7 大业态基础数据（与 IndustryList / MarketBanner 共享字段）
export const INDUSTRIES = [
  { code: 'wedding',    name: '锦绣嫁衣', desc: '婚纱礼服·婚嫁服饰·配饰租赁', bgColor: '#c8344a', emoji: '👗' },
  { code: 'hotel',      name: '福满喜宴', desc: '婚宴酒店·宴席承办·庆典场地', bgColor: '#8b4513', emoji: '🏨' },
  { code: 'jewelry',    name: '金玉满堂', desc: '婚嫁珠宝·情侣首饰·三金饰品', bgColor: '#d4af37', emoji: '💎' },
  { code: 'flower',     name: '十里红妆', desc: '嫁妆好物·伴手礼·传统婚俗', bgColor: '#e85d75', emoji: '🌺' },
  { code: 'photo',      name: '时光顾影', desc: '婚纱写真·婚礼跟拍·影像拍摄', bgColor: '#5d4037', emoji: '📷' },
  { code: 'travel',     name: '甜蜜地图', desc: '情侣出游·蜜月旅行·短途路线', bgColor: '#1976d2', emoji: '🗺' },
  { code: 'furniture',  name: '爱溢满屋', desc: '婚房软装·婚嫁家居配套',     bgColor: '#a1887f', emoji: '🏠' }
]

// 每板块 3 个占位商家
const MERCHANT_NAMES = {
  wedding:    ['金都婚纱馆', '幸福嫁衣坊', '云裳婚纱旗舰店'],
  hotel:      ['喜来登婚宴中心', '凯悦喜宴', '半岛宴会厅'],
  jewelry:    ['周大福珠宝', '老凤祥金店', '六福珠宝'],
  flower:     ['花嫁喜铺', '红妆花艺工作室', '百年好合喜铺'],
  photo:      ['米兰婚纱摄影', '金夫人婚纱照', '巴黎婚纱摄影'],
  travel:     ['蜜月旅行定制', '甜蜜之旅', '爱旅婚游'],
  furniture:  ['爱家家居馆', '喜居婚房配套', '红双喜家居']
}

const PRODUCT_EMOJIS = ['👗', '👰', '💍', '💐', '🎀', '🌹', '💎', '🎁', '🌺', '🍰', '🏛', '🍾']
const PRODUCT_COLORS = ['#fff5f5', '#fff0e5', '#f5fff0', '#f0f5ff', '#fff5fb', '#f5fffa', '#fffaf0', '#f8f5ff', '#fff8f5', '#f5fff8']

const generateProducts = (count, brand) => {
  return Array.from({ length: count }, (_, i) => ({
    id: `${brand}-p${i + 1}`,
    name: `${brand} 款${i + 1}`,
    price: `¥${300 + i * 80} 起`,
    emoji: PRODUCT_EMOJIS[i % PRODUCT_EMOJIS.length],
    color: PRODUCT_COLORS[i % PRODUCT_COLORS.length]
  }))
}

// 21 商家 × 10 商品 = 210 占位
export const MERCHANT_BLOCKS = INDUSTRIES.flatMap(ind =>
  MERCHANT_NAMES[ind.code].map((name, idx) => ({
    merchant: {
      id: `${ind.code}-${idx + 1}`,
      code: ind.code,
      name,
      subtitle: `${ind.desc} · ${['旗舰店', '总店', '分店'][idx]}`,
      bannerUrl: '', // Phase 2 后台上传后再接真实图
      bgColor: ind.bgColor,
      industry: ind.code
    },
    products: generateProducts(10, name)
  }))
)

// 工具函数
export const getBlocksByIndustry = (code) =>
  MERCHANT_BLOCKS.filter(b => b.merchant.code === code)

// 兼容旧名（getMerchantBlocksByIndustry）
export const getMerchantBlocksByIndustry = getBlocksByIndustry

export const getIndustryByCode = (code) =>
  INDUSTRIES.find(i => i.code === code)

// 顶层 tab 分类（全部 + 7 大业态）
export const TAB_LABELS = ['全部', ...INDUSTRIES.map(i => i.name)]