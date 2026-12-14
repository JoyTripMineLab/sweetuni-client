// 甜蜜集市数据 · 沐燊 2026-07-11 19:14 最终设计稿 v3 (4efa0181)
// 11 分类 × 23 家 × 175+ 商品 · 严格照设计稿 productColor/tagColor/tagBg/bannerBg 四色体系
// 行业 code：photo/hotel/flower/master/wedding/gifts/jewelry/furniture/honeymoon/travel/companion

// ========== 11 大分类（Tab 用） ==========
export const TAB_LABELS = ['影楼', '酒店', '花店', '司仪', '礼服', '喜品', '珠宝', '婚房布景', '蜜月旅行', '踏青', '伴手礼']

// ========== INDUSTRIES · 行业 code 与分类映射 ==========
export const INDUSTRIES = [
  { code: 'photo',     tabName: '影楼',   name: '时光顾影', desc: '婚纱写真·婚礼跟拍',           bgColor: '#5e3a8c', emoji: '📷' },
  { code: 'hotel',     tabName: '酒店',   name: '福满喜宴', desc: '婚宴酒店·宴席承办',           bgColor: '#b45353', emoji: '🏨' },
  { code: 'flower',    tabName: '花店',   name: '十里红妆', desc: '新娘手捧·婚礼花艺',           bgColor: '#db2777', emoji: '🌹' },
  { code: 'master',    tabName: '司仪',   name: '声动主持', desc: '婚礼司仪·主持人',             bgColor: '#795548', emoji: '🎤' },
  { code: 'wedding',   tabName: '礼服',   name: '锦绣嫁衣', desc: '婚纱礼服·秀禾服·西装定制',     bgColor: '#7c3aed', emoji: '👗' },
  { code: 'gifts',     tabName: '喜品',   name: '喜糖喜饼', desc: '喜糖礼盒·喜饼套装',           bgColor: '#ea580c', emoji: '🍬' },
  { code: 'jewelry',   tabName: '珠宝',   name: '金玉满堂', desc: '婚嫁珠宝·钻戒·三金饰品',       bgColor: '#d4af37', emoji: '💍' },
  { code: 'furniture', tabName: '婚房布景', name: '爱溢满屋', desc: '婚房床品·喜事软装·配套',     bgColor: '#16a34a', emoji: '🏠' },
  { code: 'honeymoon', tabName: '蜜月旅行', name: '蜜月度假', desc: '海岛蜜月·海外婚礼·仪式延续', bgColor: '#0284c7', emoji: '🏝️' },
  { code: 'travel',    tabName: '踏青',    name: '甜蜜地图', desc: '情侣出游·短途路线',           bgColor: '#9333ea', emoji: '🌸' },
  { code: 'companion', tabName: '伴手礼', name: '伴手定制', desc: '定制喜糖·礼盒·心意传递',       bgColor: '#dc2626', emoji: '🎁' }
]

// ========== 商品生成助手 ==========
// 设计稿 v3 商品字段：name, price, icon, tag
// 注意：当前卡片不显示价格/标签（规范 1.1 内容好物优先），但 mock 保留以备未来详情页

// ========== MARKET_BLOCKS · 23 家 × ~175 商品 ==========
// 严格采用设计稿 v3 数据（沐燊 7/11 19:14 发稿）
export const MARKET_BLOCKS = {
  // ========== 影楼 · 3 家 ==========
  photo: [
    {
      merchant: { id: 'photo-1', code: 'photo', name: '薇拉摄影工作室', subtitle: '高端定制 · 记录幸福瞬间' },
      bannerBg: 'linear-gradient(160deg, #1a0a2e 0%, #2d1b4e 30%, #5e3a8c 60%, #9b7bd8 100%)',
      productColor: '#f0e6ff',
      tagColor: '#7c3aed',
      tagBg: '#ede9fe',
      bannerImage: '/test-images/purple.png',
      themeOverride: {
      bannerBg: 'linear-gradient(160deg, #1a0a2e 0%, #2d1b4e 25%, #4F357C 50%, #9b7bd8 80%, #e0d4ff 100%)',
      productColor: '#f0e6ff',
      tagColor: '#7c3aed',
      tagBg: '#ede9fe',
      textColor: '#b3b3b3'
    },
      decoEmoji: ['📷', '🎞️', '✨'],
      products: [
        { name: '韩式极简套餐', price: '¥5,999', icon: '📷', tag: '热销' },
        { name: '复古胶片系列', price: '¥8,888', icon: '🎞️', tag: '推荐' },
        { name: '森系清新套系', price: '¥6,688', icon: '🌿', tag: '' },
        { name: '欧式宫廷大片', price: '¥12,800', icon: '👑', tag: '高端' },
        { name: '夜景烟花主题', price: '¥7,999', icon: '🎆', tag: '' }
      ]
    },
    {
      merchant: { id: 'photo-2', code: 'photo', name: '韩国艺匠 ARTIZ', subtitle: '明星同款 · 韩式美学' },
      bannerBg: 'linear-gradient(160deg, #0f172a 0%, #1e3a5f 35%, #3b82f6 70%, #93c5fd 100%)',
      productColor: '#e0f2fe',
      tagColor: '#0284c7',
      tagBg: '#e0f2fe',
      decoEmoji: ['💍', '📸', '💎'],
      products: [
        { name: '经典韩式主纱', price: '¥9,999', icon: '💍', tag: '爆款' },
        { name: '光影艺术照', price: '¥4,599', icon: '📸', tag: '' },
        { name: '明星同款套餐', price: '¥15,999', icon: '⭐', tag: '限定' },
        { name: '纪实风跟拍', price: '¥3,999', icon: '🎥', tag: '' },
        { name: '微电影拍摄', price: '¥6,888', icon: '🎬', tag: '推荐' },
        { name: '全家福纪念', price: '¥2,999', icon: '👨‍👩‍👧', tag: '' }
      ]
    },
    {
      merchant: { id: 'photo-3', code: 'photo', name: '铂爵旅拍', subtitle: '旅拍专家 · 边走边爱' },
      bannerBg: 'linear-gradient(160deg, #064e3b 0%, #065f46 30%, #10b981 65%, #6ee7b7 100%)',
      productColor: '#d1fae5',
      tagColor: '#059669',
      tagBg: '#d1fae5',
      bannerImage: '/test-images/green.png',
      themeOverride: {
      bannerBg: 'linear-gradient(160deg, #14532D 0%, #166534 25%, #22c55e 50%, #86efac 80%, #dcfce7 100%)',
      productColor: '#dcfce7',
      tagColor: '#16a34a',
      tagBg: '#dcfce7',
      textColor: '#ffffff'
    },
      decoEmoji: ['🏝️', '✈️', '🌅'],
      products: [
        { name: '三亚海景套餐', price: '¥8,888', icon: '🏝️', tag: '热门' },
        { name: '大理古城旅拍', price: '¥6,666', icon: '🏯', tag: '' },
        { name: '丽江雪山之旅', price: '¥7,999', icon: '🏔️', tag: '' },
        { name: '厦门鼓浪屿', price: '¥5,888', icon: '🌊', tag: '' },
        { name: '巴厘岛蜜月', price: '¥18,888', icon: '✈️', tag: '奢华' },
        { name: '普吉岛度假', price: '¥12,999', icon: '🌴', tag: '' },
        { name: '马尔代夫', price: '¥28,888', icon: '🐠', tag: '顶级' }
      ]
    }
  ],
  // ========== 酒店 · 2 家 ==========
  hotel: [
    {
      merchant: { id: 'hotel-1', code: 'hotel', name: '香格里拉大酒店', subtitle: '五星盛宴 · 尊贵之选' },
      bannerBg: 'linear-gradient(160deg, #3f1818 0%, #7c2d2d 30%, #b45353 60%, #f4a4a4 100%)',
      productColor: '#fee2e2',
      tagColor: '#dc2626',
      tagBg: '#fee2e2',
      bannerImage: '/test-images/gold.png',
      themeOverride: {
      bannerBg: 'linear-gradient(160deg, #3f1818 0%, #6b2424 25%, #B45353 50%, #e07a7a 80%, #f4a4a4 100%)',
      productColor: '#fee2e2',
      tagColor: '#dc2626',
      tagBg: '#fee2e2',
      textColor: '#ffffff'
    },
      decoEmoji: ['🏨', '🍷', '🕯️'],
      products: [
        { name: '豪华宴会厅', price: '¥3,888/桌', icon: '🏨', tag: '五星' },
        { name: '草坪婚礼场地', price: '¥18,888', icon: '🌿', tag: '' },
        { name: '空中花园厅', price: '¥4,588/桌', icon: '🌸', tag: '景观' },
        { name: '贵宾套房婚房', price: '¥2,888', icon: '🛏️', tag: '' },
        { name: '一站式婚礼包', price: '¥58,888', icon: '📋', tag: '全包' },
        { name: '烛光晚宴', price: '¥5,888/桌', icon: '🕯️', tag: '' }
      ]
    },
    {
      merchant: { id: 'hotel-2', code: 'hotel', name: '万豪国际酒店', subtitle: '国际品牌 · 非凡体验' },
      bannerBg: 'linear-gradient(160deg, #1e1b4b 0%, #312e81 30%, #6366f1 60%, #a5b4fc 100%)',
      productColor: '#e0e7ff',
      tagColor: '#4f46e5',
      tagBg: '#e0e7ff',
      decoEmoji: ['🥂', '🏛️', '💎'],
      products: [
        { name: '水晶宴会厅', price: '¥4,288/桌', icon: '💎', tag: '热门' },
        { name: '户外露台婚礼', price: '¥25,888', icon: '🌅', tag: '' },
        { name: '总统套房婚房', price: '¥5,888', icon: '👑', tag: '豪华' },
        { name: '中西式婚宴', price: '¥3,999/桌', icon: '🍽️', tag: '' },
        { name: '婚礼策划服务', price: '¥8,888', icon: '📐', tag: '' },
        { name: '香槟欢迎派对', price: '¥6,888', icon: '🥂', tag: '' },
        { name: '新人SPA套餐', price: '¥1,888', icon: '💆', tag: '' },
        { name: '蜜月房升级', price: '¥888', icon: '🔑', tag: '' }
      ]
    }
  ],
  // ========== 花店 · 2 家 ==========
  flower: [
    {
      merchant: { id: 'flower-1', code: 'flower', name: '野兽派 BEAST', subtitle: '艺术花艺 · 定格浪漫' },
      bannerBg: 'linear-gradient(160deg, #3f1628 0%, #7c1d4a 30%, #db2777 60%, #f9a8d4 100%)',
      productColor: '#fce7f3',
      tagColor: '#db2777',
      tagBg: '#fce7f3',
      decoEmoji: ['🌹', '🌸', '🦋'],
      products: [
        { name: '新娘手捧花', price: '¥688', icon: '💐', tag: '必买' },
        { name: '婚礼花艺布置', price: '¥3,888', icon: '🌺', tag: '' },
        { name: '车头花装饰', price: '¥388', icon: '🚗', tag: '' },
        { name: '迎宾花拱门', price: '¥1,888', icon: '🌷', tag: '' },
        { name: '餐桌花艺', price: '¥188/桌', icon: '🌹', tag: '' },
        { name: '永生花礼盒', price: '¥520', icon: '🎁', tag: '网红' },
        { name: '玫瑰熊摆件', price: '¥999', icon: '🐻', tag: '' },
        { name: '香薰蜡烛花', price: '¥299', icon: '🕯️', tag: '' },
        { name: '伴手礼花束', price: '¥128', icon: '🌼', tag: '' },
        { name: '婚礼胸花', price: '¥68', icon: '🌻', tag: '' }
      ]
    },
    {
      merchant: { id: 'flower-2', code: 'flower', name: 'Roseonly 诺誓', subtitle: '一生只爱一人' },
      bannerBg: 'linear-gradient(160deg, #450a0a 0%, #991b1b 35%, #ef4444 65%, #fca5a5 100%)',
      productColor: '#fee2e2',
      tagColor: '#dc2626',
      tagBg: '#fee2e2',
      decoEmoji: ['🌹', '❤️', '💌'],
      products: [
        { name: '朱砂玫瑰礼盒', price: '¥1,999', icon: '🌹', tag: '经典' },
        { name: '永生玫瑰熊', price: '¥2,999', icon: '🧸', tag: '' },
        { name: '婚礼玫瑰墙', price: '¥8,888', icon: '🌹', tag: '定制' },
        { name: '星座玫瑰礼盒', price: '¥1,520', icon: '⭐', tag: '' },
        { name: '求婚玫瑰捧花', price: '¥999', icon: '💍', tag: '' }
      ]
    }
  ],
  // ========== 司仪 · 2 家 ==========
  master: [
    {
      merchant: { id: 'master-1', code: 'master', name: '金牌主持人团队', subtitle: '专业控场 · 温暖走心' },
      bannerBg: 'linear-gradient(160deg, #271c19 0%, #5d4037 30%, #a1887f 60%, #d7ccc8 100%)',
      productColor: '#efebe9',
      tagColor: '#795548',
      tagBg: '#efebe9',
      decoEmoji: ['🎤', '🎩', '🎭'],
      products: [
        { name: '资深司仪主持', price: '¥3,888', icon: '🎤', tag: '推荐' },
        { name: '双语主持人', price: '¥5,888', icon: '🌐', tag: '' },
        { name: '互动游戏策划', price: '¥1,888', icon: '🎮', tag: '' },
        { name: '婚礼彩排指导', price: '¥888', icon: '🎬', tag: '' },
        { name: 'DJ灯光音响', price: '¥2,888', icon: '🎧', tag: '' },
        { name: '现场乐队演出', price: '¥4,888', icon: '🎸', tag: '' },
        { name: '相声小品表演', price: '¥2,588', icon: '🎭', tag: '' },
        { name: '魔术互动秀', price: '¥1,688', icon: '🎩', tag: '' }
      ]
    },
    {
      merchant: { id: 'master-2', code: 'master', name: '声动主持工作室', subtitle: '声入人心 · 感动全场' },
      bannerBg: 'linear-gradient(160deg, #1c1917 0%, #44403c 30%, #78716c 60%, #d6d3d1 100%)',
      productColor: '#f5f5f4',
      tagColor: '#57534e',
      tagBg: '#f5f5f4',
      decoEmoji: ['🎙️', '⭐', '🎊'],
      products: [
        { name: '情感叙事主持', price: '¥4,288', icon: '📖', tag: '热销' },
        { name: '幽默风趣主持', price: '¥3,288', icon: '😄', tag: '' },
        { name: '中式传统主持', price: '¥3,688', icon: '🏮', tag: '' },
        { name: '户外草坪主持', price: '¥2,888', icon: '🌿', tag: '' },
        { name: '晚宴派对主持', price: '¥2,588', icon: '🍾', tag: '' },
        { name: '婚礼督导服务', price: '¥1,288', icon: '📋', tag: '' }
      ]
    }
  ],
  // ========== 礼服 · 2 家 ==========
  wedding: [
    {
      merchant: { id: 'wedding-1', code: 'wedding', name: 'Grace Kelly 婚纱', subtitle: '国际名品 · 梦幻嫁衣' },
      bannerBg: 'linear-gradient(160deg, #2e1065 0%, #5b21b6 30%, #a78bfa 60%, #ddd6fe 100%)',
      productColor: '#ede9fe',
      tagColor: '#7c3aed',
      tagBg: '#ede9fe',
      decoEmoji: ['👗', '💎', '👑'],
      products: [
        { name: 'Vera Wang联名款', price: '¥18,888', icon: '👗', tag: '镇店' },
        { name: '韩式缎面主纱', price: '¥6,888', icon: '🤍', tag: '' },
        { name: '复古蕾丝婚纱', price: '¥8,888', icon: '✨', tag: '' },
        { name: '简约轻婚纱', price: '¥3,888', icon: '🌸', tag: '' },
        { name: '中式秀禾服', price: '¥2,888', icon: '❤️', tag: '' },
        { name: '敬酒服晚礼', price: '¥1,888', icon: '🍷', tag: '' },
        { name: '伴娘服套装', price: '¥888/套', icon: '👯', tag: '' },
        { name: '男士西装定制', price: '¥2,588', icon: '🤵', tag: '' },
        { name: '妈妈装礼服', price: '¥1,288', icon: '👩', tag: '' },
        { name: '头纱配饰', price: '¥388', icon: '👰', tag: '' },
        { name: '婚鞋定制', price: '¥1,688', icon: '👠', tag: '' }
      ]
    },
    {
      merchant: { id: 'wedding-2', code: 'wedding', name: 'WeCouture 高级定制', subtitle: '量身定制 · 独一无二' },
      bannerBg: 'linear-gradient(160deg, #134e4a 0%, #0f766e 30%, #14b8a6 60%, #5eead4 100%)',
      productColor: '#ccfbf1',
      tagColor: '#0d9488',
      tagBg: '#ccfbf1',
      decoEmoji: ['🧵', '✂️', '🪡'],
      products: [
        { name: '高定主纱全套', price: '¥28,888', icon: '💎', tag: '顶级' },
        { name: '设计师款礼服', price: '¥12,888', icon: '🎨', tag: '' },
        { name: '量体定制服务', price: '¥1,888', icon: '📏', tag: '' },
        { name: '进口面料升级', price: '¥3,888', icon: '🧵', tag: '' },
        { name: '珠宝配饰搭配', price: '¥2,588', icon: '💍', tag: '' },
        { name: '妆容造型一体', price: '¥1,588', icon: '💄', tag: '' },
        { name: '婚纱保管服务', price: '¥388/年', icon: '📦', tag: '' }
      ]
    }
  ],
  // ========== 喜品 · 2 家 ==========
  gifts: [
    {
      merchant: { id: 'gifts-1', code: 'gifts', name: '喜糖喜饼旗舰店', subtitle: '甜蜜分享 · 幸福传递' },
      bannerBg: 'linear-gradient(160deg, #7c2d12 0%, #c2410c 30%, #f97316 60%, #fdba74 100%)',
      productColor: '#ffedd5',
      tagColor: '#ea580c',
      tagBg: '#ffedd5',
      decoEmoji: ['🍬', '🎁', '🧧'],
      products: [
        { name: '欧式喜糖礼盒', price: '¥28/盒', icon: '🍬', tag: '爆款' },
        { name: '中式喜饼套装', price: '¥88/盒', icon: '🥮', tag: '' },
        { name: '定制巧克力', price: '¥58/盒', icon: '🍫', tag: '' },
        { name: '蜂蜜伴手礼', price: '¥38/瓶', icon: '🍯', tag: '' },
        { name: '茶叶礼盒', price: '¥68/盒', icon: '🍵', tag: '' },
        { name: '香薰伴手礼', price: '¥48/个', icon: '🕯️', tag: '' },
        { name: '红酒双支装', price: '¥128/盒', icon: '🍷', tag: '' },
        { name: '定制马克杯', price: '¥35/个', icon: '☕', tag: '' },
        { name: '喜字红包套装', price: '¥18/套', icon: '🧧', tag: '' }
      ]
    },
    {
      merchant: { id: 'gifts-2', code: 'gifts', name: '婚礼装饰一站购', subtitle: '精心布置 · 完美现场' },
      bannerBg: 'linear-gradient(160deg, #365314 0%, #65a30d 35%, #a3e635 65%, #d9f99d 100%)',
      productColor: '#ecfccb',
      tagColor: '#65a30d',
      tagBg: '#ecfccb',
      decoEmoji: ['🎈', '🎀', '🏮'],
      products: [
        { name: '气球拱门套装', price: '¥188', icon: '🎈', tag: '' },
        { name: '拉花彩带组合', price: '¥58', icon: '🎀', tag: '' },
        { name: '红色灯笼串', price: '¥38', icon: '🏮', tag: '' },
        { name: '喜字贴纸套装', price: '¥28', icon: '囍', tag: '' },
        { name: 'LED灯串装饰', price: '¥48', icon: '✨', tag: '' },
        { name: '迎宾牌定制', price: '¥88', icon: '🪧', tag: '' },
        { name: '签到台布置', price: '¥128', icon: '📖', tag: '' },
        { name: '花瓣雨道具', price: '¥68', icon: '🌸', tag: '' },
        { name: '礼炮彩带筒', price: '¥15/个', icon: '🎉', tag: '' },
        { name: '婚房布景套装', price: '¥168', icon: '🛏️', tag: '全套' }
      ]
    }
  ],
  // ========== 珠宝 · 2 家 ==========
  jewelry: [
    {
      merchant: { id: 'jewelry-1', code: 'jewelry', name: '周大福珠宝', subtitle: '百年传承 · 至臻品质' },
      bannerBg: 'linear-gradient(160deg, #1c1917 0%, #78716c 30%, #fbbf24 60%, #fef3c7 100%)',
      productColor: '#fef9c3',
      tagColor: '#ca8a04',
      tagBg: '#fef9c3',
      decoEmoji: ['💍', '💎', '👑'],
      products: [
        { name: '铂金对戒', price: '¥5,888', icon: '💍', tag: '热销' },
        { name: '钻戒定制', price: '¥18,888', icon: '💎', tag: '' },
        { name: '足金龙凤镯', price: '¥12,888', icon: '⭕', tag: '' },
        { name: '珍珠项链套装', price: '¥3,688', icon: '📿', tag: '' },
        { name: '翡翠玉镯', price: '¥8,888', icon: '💚', tag: '' },
        { name: '黄金吊坠', price: '¥2,588', icon: '✨', tag: '' },
        { name: '钻石耳钉', price: '¥1,888', icon: '💎', tag: '' },
        { name: '结婚三金套', price: '¥28,888', icon: '👑', tag: '全套' }
      ]
    },
    {
      merchant: { id: 'jewelry-2', code: 'jewelry', name: 'I Do 婚戒定制', subtitle: '一生只送一人' },
      bannerBg: 'linear-gradient(160deg, #0c0a09 0%, #44403c 30%, #a8a29e 60%, #e7e5e4 100%)',
      productColor: '#f5f5f4',
      tagColor: '#78716c',
      tagBg: '#f5f5f4',
      decoEmoji: ['💍', '❤️', '💍'],
      products: [
        { name: 'LOVE系列对戒', price: '¥6,999', icon: '💍', tag: '经典' },
        { name: '克拉钻戒', price: '¥38,888', icon: '💎', tag: '' },
        { name: '粉色蓝宝石', price: '¥12,888', icon: '💠', tag: '' },
        { name: '莫桑钻戒指', price: '¥2,888', icon: '✨', tag: '高性价比' },
        { name: '婚戒刻字定制', price: '¥200', icon: '✏️', tag: '' },
        { name: '戒指保养套装', price: '¥168', icon: '🧴', tag: '' }
      ]
    }
  ],
  // ========== 家居 · 2 家 ==========
  furniture: [
    {
      merchant: { id: 'furniture-1', code: 'furniture', name: '宜家婚庆家居馆', subtitle: '温馨小窝 · 从此开始' },
      bannerBg: 'linear-gradient(160deg, #14532d 0%, #166534 30%, #4ade80 60%, #bbf7d0 100%)',
      productColor: '#dcfce7',
      tagColor: '#16a34a',
      tagBg: '#dcfce7',
      decoEmoji: ['🏠', '🛋️', '🛏️'],
      products: [
        { name: '四件套床品套装', price: '¥388', icon: '🛏️', tag: '爆款' },
        { name: '婚房窗帘定制', price: '¥688', icon: '🪟', tag: '' },
        { name: '喜字抱枕一对', price: '¥68', icon: '❤️', tag: '' },
        { name: '红色家居收纳', price: '¥128', icon: '📦', tag: '' },
        { name: '婚房灯饰套装', price: '¥488', icon: '💡', tag: '' },
        { name: '客厅装饰摆件', price: '¥198', icon: '🏺', tag: '' },
        { name: '浴室三件套', price: '¥158', icon: '🛁', tag: '' },
        { name: '厨房用品套装', price: '¥299', icon: '🍳', tag: '' },
        { name: '情侣拖鞋', price: '¥58/双', icon: '🩴', tag: '' }
      ]
    },
    {
      merchant: { id: 'furniture-2', code: 'furniture', name: '网易严选婚品', subtitle: '品质生活 · 精致之选' },
      bannerBg: 'linear-gradient(160deg, #172554 0%, #1e40af 30%, #60a5fa 60%, #bfdbfe 100%)',
      productColor: '#dbeafe',
      tagColor: '#2563eb',
      tagBg: '#dbeafe',
      decoEmoji: ['🧸', '🌸', '🧹'],
      products: [
        { name: '鹅绒婚被', price: '¥1,288', icon: '🛏️', tag: '推荐' },
        { name: '真丝四件套', price: '¥888', icon: '🧵', tag: '' },
        { name: '香薰蜡烛套装', price: '¥198', icon: '🕯️', tag: '' },
        { name: '智能扫地机器人', price: '¥2,588', icon: '🤖', tag: '' },
        { name: '情侣毛巾套装', price: '¥88', icon: '🧖', tag: '' },
        { name: '新家清洁套餐', price: '¥128', icon: '✨', tag: '' },
        { name: '收纳整理箱', price: '¥68', icon: '📦', tag: '' }
      ]
    }
  ],
  // ========== 蜜月 · 2 家 ==========
  honeymoon: [
    {
      merchant: { id: 'honeymoon-1', code: 'honeymoon', name: '马尔代夫蜜月专家', subtitle: '碧海蓝天 · 浪漫双人行' },
      bannerBg: 'linear-gradient(160deg, #0c4a6e 0%, #0284c7 30%, #38bdf8 60%, #bae6fd 100%)',
      productColor: '#e0f2fe',
      tagColor: '#0284c7',
      tagBg: '#e0f2fe',
      decoEmoji: ['🏝️', '🐚', '🐠'],
      products: [
        { name: '水上别墅5晚套餐', price: '¥25,888', icon: '🏝️', tag: '热门' },
        { name: '海底餐厅晚餐', price: '¥2,888', icon: '🍽️', tag: '' },
        { name: '日落巡航体验', price: '¥888', icon: '🌅', tag: '' },
        { name: '双人SPA套餐', price: '¥1,688', icon: '💆', tag: '' },
        { name: '深潜体验课程', price: '¥1,288', icon: '🤿', tag: '' },
        { name: '蜜月摄影跟拍', price: '¥3,888', icon: '📷', tag: '' }
      ]
    },
    {
      merchant: { id: 'honeymoon-2', code: 'honeymoon', name: '巴厘岛蜜月之旅', subtitle: '众神之岛 · 爱的圣地' },
      bannerBg: 'linear-gradient(160deg, #431407 0%, #92400e 30%, #fbbf24 60%, #fef3c7 100%)',
      productColor: '#fef9c3',
      tagColor: '#ca8a04',
      tagBg: '#fef9c3',
      decoEmoji: ['🌴', '🌺', '⛱️'],
      products: [
        { name: '悬崖酒店4晚', price: '¥15,888', icon: '🏨', tag: '推荐' },
        { name: '梯田徒步之旅', price: '¥388', icon: '🌾', tag: '' },
        { name: '神庙文化游', price: '¥288', icon: '🛕', tag: '' },
        { name: '海边烛光晚餐', price: '¥1,288', icon: '🕯️', tag: '' },
        { name: '火山日出之旅', price: '¥588', icon: '🌋', tag: '' },
        { name: '精油SPA理疗', price: '¥688', icon: '🧴', tag: '' },
        { name: '传统舞蹈观赏', price: '¥188', icon: '💃', tag: '' }
      ]
    }
  ],
  // ========== 旅行 · 2 家 ==========
  travel: [
    {
      merchant: { id: 'travel-1', code: 'travel', name: '携程蜜月旅行管家', subtitle: '定制行程 · 说走就走' },
      bannerBg: 'linear-gradient(160deg, #581c87 0%, #7e22ce 30%, #c084fc 60%, #e9d5ff 100%)',
      productColor: '#f3e8ff',
      tagColor: '#9333ea',
      tagBg: '#f3e8ff',
      decoEmoji: ['✈️', '🌍', '🗺️'],
      products: [
        { name: '三亚蜜月自由行', price: '¥4,888', icon: '🏖️', tag: '热销' },
        { name: '日本关西6日游', price: '¥8,888', icon: '🗼', tag: '' },
        { name: '泰国普吉5日', price: '¥3,688', icon: '🛕', tag: '' },
        { name: '新西兰自驾', price: '¥15,888', icon: '🚗', tag: '' },
        { name: '土耳其热气球', price: '¥12,888', icon: '🎈', tag: '' },
        { name: '瑞士雪山之旅', price: '¥18,888', icon: '🏔️', tag: '' },
        { name: '北海道温泉游', price: '¥9,888', icon: '♨️', tag: '' },
        { name: '定制行程规划', price: '¥588', icon: '📋', tag: '' }
      ]
    },
    {
      merchant: { id: 'travel-2', code: 'travel', name: '飞猪旅行·婚拍专线', subtitle: '边旅行边记录美好' },
      bannerBg: 'linear-gradient(160deg, #0f766e 0%, #14b8a6 30%, #5eead4 60%, #ccfbf1 100%)',
      productColor: '#ccfbf1',
      tagColor: '#0d9488',
      tagBg: '#ccfbf1',
      decoEmoji: ['📸', '✈️', '🌴'],
      products: [
        { name: '大理旅拍5日', price: '¥6,888', icon: '📷', tag: '爆款' },
        { name: '西藏蜜月行', price: '¥7,888', icon: '🏔️', tag: '' },
        { name: '新疆自驾游', price: '¥8,588', icon: '🚗', tag: '' },
        { name: '桂林山水之旅', price: '¥3,288', icon: '🏞️', tag: '' },
        { name: '厦门文艺游', price: '¥2,888', icon: '🌊', tag: '' },
        { name: '旅拍+蜜月套系', price: '¥12,888', icon: '💝', tag: '全包' }
      ]
    }
  ],
  // ========== 伴手礼 · 2 家 ==========
  companion: [
    {
      merchant: { id: 'companion-1', code: 'companion', name: '糖小满伴手礼定制', subtitle: '甜蜜心意 · 传递幸福' },
      bannerBg: 'linear-gradient(160deg, #7f1d1d 0%, #dc2626 30%, #f87171 60%, #fecaca 100%)',
      productColor: '#fee2e2',
      tagColor: '#dc2626',
      tagBg: '#fee2e2',
      decoEmoji: ['🎁', '🎀', '🍬'],
      products: [
        { name: '定制喜糖礼盒', price: '¥28/盒', icon: '🍬', tag: '热销' },
        { name: '蜂蜜罐礼盒', price: '¥58/套', icon: '🍯', tag: '' },
        { name: '手工曲奇礼盒', price: '¥48/盒', icon: '🍪', tag: '' },
        { name: '茶具伴手礼', price: '¥88/套', icon: '🍵', tag: '' },
        { name: '香薰礼盒', price: '¥68/个', icon: '🕯️', tag: '' },
        { name: '丝巾礼盒', price: '¥128/条', icon: '🧣', tag: '' },
        { name: '巧克力礼盒', price: '¥88/盒', icon: '🍫', tag: '' },
        { name: '定制红包套装', price: '¥18/套', icon: '🧧', tag: '' },
        { name: '小熊玩偶礼盒', price: '¥58/个', icon: '🧸', tag: '' },
        { name: '迷你红酒礼盒', price: '¥68/盒', icon: '🍷', tag: '' }
      ]
    },
    {
      merchant: { id: 'companion-2', code: 'companion', name: '礼记·东方伴手礼', subtitle: '国潮礼盒 · 东方美学' },
      bannerBg: 'linear-gradient(160deg, #312e81 0%, #4f46e5 30%, #818cf8 60%, #c7d2fe 100%)',
      productColor: '#e0e7ff',
      tagColor: '#4f46e5',
      tagBg: '#e0e7ff',
      decoEmoji: ['🏮', '🧧', '🎎'],
      products: [
        { name: '中式喜糖罐', price: '¥38/个', icon: '🫙', tag: '推荐' },
        { name: '苏绣手帕礼盒', price: '¥128/盒', icon: '🧶', tag: '' },
        { name: '桂花糕礼盒', price: '¥58/盒', icon: '🥮', tag: '' },
        { name: '定制印章礼盒', price: '¥168/套', icon: '🪭', tag: '' },
        { name: '文创书签套装', price: '¥38/套', icon: '📖', tag: '' },
        { name: '龙凤茶具礼盒', price: '¥188/套', icon: '🫖', tag: '' },
        { name: '吉祥如意摆件', price: '¥98/个', icon: '🐲', tag: '' },
        { name: '婚礼回礼礼袋', price: '¥15/个', icon: '🎁', tag: '' }
      ]
    }
  ]
}

// ========== 兼容老调用 ==========
export const MERCHANT_BLOCKS = Object.values(MARKET_BLOCKS).flatMap(blocks =>
  blocks.map(b => ({
    merchant: { ...b.merchant, industry: b.merchant.code },
    products: b.products
  }))
)

export const getBlocksByIndustry = (code) => MARKET_BLOCKS[code] || []
export const getMerchantBlocksByIndustry = getBlocksByIndustry
export const getIndustryByCode = (code) => INDUSTRIES.find(i => i.code === code)
export const getIndustryByTabName = (tabName) => INDUSTRIES.find(i => i.tabName === tabName)

// ========== INDUSTRIES_BY_CODE · 按 code 索引 ==========
export const INDUSTRIES_BY_CODE = INDUSTRIES.reduce((acc, ind) => {
  acc[ind.code] = ind
  return acc
}, {})

// 11 分类·主色查表（沐燊 7/11 19:14 立）
export const THEME_COLORS = {
  photo:     '#5e3a8c',
  hotel:     '#b45353',
  flower:    '#db2777',
  master:    '#795548',
  wedding:   '#7c3aed',
  gifts:     '#ea580c',
  jewelry:   '#d4af37',
  furniture: '#16a34a',
  honeymoon: '#0284c7',
  travel:    '#9333ea',
  companion: '#dc2626'
}

export const getThemeColor = (code) => THEME_COLORS[code] || '#5e3a8c'
