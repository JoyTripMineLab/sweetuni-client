/*
 * templateEngine.js · 排版工作室 · 模板引擎 v0（样板）
 * 2026-12-18 未央 · 复刻"块 + 模板 + 内联样式输出"的玩法（不取用任何第三方代码/素材）
 *
 * doc = { theme: 'red', blocks: [ { id, type, ...data } ] }
 * renderInline(doc) → 一段全内联样式的 HTML（可预览 / 可复制到公众号后台）
 */

export const THEMES = {
  red: { name: '中式红', accent: '#c8322b', accent2: '#e5534d', bg: '#fffdfb', ink: '#3a2a28', sub: '#8a6f6b', soft: '#fbeceb', line: '#f0d6d3', serif: true },
  green: { name: '森系绿', accent: '#3f7d5a', accent2: '#5a9b77', bg: '#fbfdf9', ink: '#2f3a32', sub: '#6f8275', soft: '#eef4ec', line: '#dbe8d7', serif: false },
  ocean: { name: '海岛蓝', accent: '#1b86ad', accent2: '#3aa5cc', bg: '#f7fcfe', ink: '#22343d', sub: '#6b8491', soft: '#e6f4fa', line: '#cfe6ef', serif: false },
  gold: { name: '香槟金', accent: '#a8824f', accent2: '#c9a063', bg: '#fffdf9', ink: '#3a3327', sub: '#857a66', soft: '#f7f0e4', line: '#eadfcb', serif: true },
  film: { name: '胶片棕', accent: '#8a5a3b', accent2: '#b07d58', bg: '#fdfaf6', ink: '#3a2f27', sub: '#85746a', soft: '#f5ebe1', line: '#e6d8ca', serif: true },
  coral: { name: '珊瑚粉', accent: '#e5534d', accent2: '#f27a72', bg: '#fffaf8', ink: '#3b2b2a', sub: '#8d7775', soft: '#fff0ee', line: '#f6d9d5', serif: false }
}

export const BLOCKS = [
  { type: 'cover', label: '封面' },
  { type: 'heading', label: '小标题' },
  { type: 'text', label: '正文' },
  { type: 'image', label: '单图' },
  { type: 'gallery', label: '宫格图' },
  { type: 'quote', label: '金句' },
  { type: 'divider', label: '分割' },
  { type: 'timeline', label: '时间线' },
  { type: 'cards', label: '卡片组' },
  { type: 'price', label: '价格卡' },
  { type: 'rating', label: '评分卡' },
  { type: 'loc', label: '地点卡' },
  { type: 'cta', label: '行动按钮' }
]

export const FIELDS = {
  cover: [
    { k: 'eyebrow', label: '眉题' },
    { k: 'title', label: '主标题' },
    { k: 'subtitle', label: '副标题' },
    { k: 'date', label: '时间 / 地点' }
  ],
  heading: [{ k: 'text', label: '标题文字' }],
  text: [{ k: 'text', label: '正文（可换行）', ml: true }],
  image: [
    { k: 'url', label: '图片地址' },
    { k: 'caption', label: '图注' }
  ],
  quote: [
    { k: 'text', label: '引文', ml: true },
    { k: 'by', label: '出处' }
  ],
  price: [
    { k: 'image', label: '商品图地址' },
    { k: 'title', label: '名称' },
    { k: 'price', label: '价格' },
    { k: 'note', label: '说明' }
  ],
  rating: [
    { k: 'score', label: '评分' },
    { k: 'title', label: '结论' },
    { k: 'tags', label: '标签（逗号分隔）' },
    { k: 'text', label: '点评', ml: true }
  ],
  loc: [
    { k: 'name', label: '地点名' },
    { k: 'addr', label: '地址' },
    { k: 'hours', label: '时间' },
    { k: 'tips', label: '贴士' }
  ],
  cta: [
    { k: 'text', label: '按钮文案' },
    { k: 'sub', label: '辅助文案' }
  ]
}

export const LIST_FIELDS = {
  gallery: [{ k: 'url', label: '图片地址' }],
  timeline: [
    { k: 'time', label: '时间' },
    { k: 'text', label: '内容' }
  ],
  cards: [
    { k: 'title', label: '标题' },
    { k: 'desc', label: '描述' }
  ]
}

/* ---------- 工具 ---------- */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const nl = (s) => esc(s).replace(/\n/g, '<br/>')
const ph = (label, a, b) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="750" height="500">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/>' +
      '</linearGradient></defs><rect width="750" height="500" fill="url(#g)"/>' +
      '<text x="375" y="265" font-size="38" fill="#ffffff" fill-opacity=".92" text-anchor="middle" font-family="sans-serif">' +
      label +
      '</text></svg>'
  )

let _seq = 1
const uid = () => 'b' + Date.now().toString(36) + (_seq++)

export function newBlock(type) {
  const b = { id: uid(), type }
  if (type === 'cover') Object.assign(b, { eyebrow: '囍', title: '我们结婚啦', subtitle: '新郎 & 新娘', date: '2027.05.20 12:00' })
  else if (type === 'heading') b.text = '小标题'
  else if (type === 'text') b.text = '在这里写正文内容。'
  else if (type === 'image') Object.assign(b, { url: ph('示例图', '#e5534d', '#f7b6ae'), caption: '' })
  else if (type === 'gallery') b.items = [{ url: ph('图 1', '#e5534d', '#f7b6ae') }, { url: ph('图 2', '#c9a063', '#f1e0c2') }]
  else if (type === 'quote') Object.assign(b, { text: '愿此后年年岁岁，皆如今日。', by: '新人' })
  else if (type === 'timeline') b.items = [{ time: '11:30', text: '迎宾签到' }, { time: '12:08', text: '仪式开始' }]
  else if (type === 'cards') b.items = [{ title: '亮点一', desc: '在这里写说明文字。' }]
  else if (type === 'price') Object.assign(b, { image: ph('商品图', '#e5534d', '#f7b6ae'), title: '商品名称', price: '¥0', note: '说明文字' })
  else if (type === 'rating') Object.assign(b, { score: '9.0', title: '值得推荐', tags: '服务好, 出片', text: '在这里写点评。' })
  else if (type === 'loc') Object.assign(b, { name: '地点名称', addr: '详细地址', hours: '时间', tips: '停车 / 交通提示' })
  else if (type === 'cta') Object.assign(b, { text: '立即预约', sub: '' })
  return b
}

/* ---------- 渲染器：全部内联样式 ---------- */
const row = (t, label, v) =>
  v ? '<div style="margin-top:8px;font-size:13px;line-height:1.7;color:' + t.sub + ';"><span style="color:' + t.accent + ';font-weight:700;">' + label + '</span>　' + esc(v) + '</div>' : ''

const RENDER = {
  cover: (b, t) =>
    '<section style="padding:46px 24px 40px;text-align:center;background:' + t.accent + ';color:#ffffff;">' +
    '<div style="font-size:12px;letter-spacing:8px;opacity:.85;">' + esc(b.eyebrow) + '</div>' +
    '<div style="margin:14px 0 8px;font-size:28px;line-height:1.35;font-weight:700;letter-spacing:2px;">' + esc(b.title) + '</div>' +
    '<div style="font-size:14px;opacity:.92;">' + esc(b.subtitle) + '</div>' +
    '<div style="margin-top:18px;display:inline-block;padding:6px 16px;border:1px solid rgba(255,255,255,.6);border-radius:999px;font-size:12px;">' + esc(b.date) + '</div>' +
    '</section>',

  heading: (b, t) =>
    '<section style="padding:26px 20px 6px;text-align:center;">' +
    '<div style="display:inline-block;padding:0 14px;font-size:18px;font-weight:700;color:' + t.accent + ';letter-spacing:2px;">' + esc(b.text) + '</div>' +
    '<div style="margin:8px auto 0;width:36px;height:2px;background:' + t.accent2 + ';"></div>' +
    '</section>',

  text: (b, t) =>
    '<section style="padding:14px 20px;font-size:15px;line-height:1.9;color:' + t.ink + ';text-align:justify;">' + nl(b.text) + '</section>',

  image: (b, t) =>
    '<section style="padding:12px 12px 6px;">' +
    '<img src="' + esc(b.url) + '" alt="" style="width:100%;display:block;border-radius:10px;"/>' +
    (b.caption ? '<div style="padding-top:8px;text-align:center;font-size:12px;color:' + t.sub + ';">' + esc(b.caption) + '</div>' : '') +
    '</section>',

  gallery: (b, t) =>
    '<section style="padding:12px;display:flex;flex-wrap:wrap;gap:6px;">' +
    (b.items || [])
      .map((it) => '<img src="' + esc(it.url) + '" alt="" style="width:calc(50% - 3px);display:block;border-radius:8px;"/>')
      .join('') +
    '</section>',

  quote: (b, t) =>
    '<section style="padding:16px 20px;">' +
    '<div style="padding:14px 16px;background:' + t.soft + ';border-left:3px solid ' + t.accent + ';border-radius:0 10px 10px 0;font-size:14px;line-height:1.85;color:' + t.ink + ';">' +
    nl(b.text) +
    (b.by ? '<div style="margin-top:8px;font-size:12px;color:' + t.sub + ';text-align:right;">— ' + esc(b.by) + '</div>' : '') +
    '</div></section>',

  divider: (b, t) =>
    '<section style="padding:18px 20px;text-align:center;">' +
    [0, 1, 2]
      .map(() => '<span style="display:inline-block;width:5px;height:5px;border-radius:50%;background:' + t.accent2 + ';margin:0 4px;"></span>')
      .join('') +
    '</section>',

  timeline: (b, t) =>
    '<section style="padding:10px 20px 14px;">' +
    (b.items || [])
      .map(
        (it) =>
          '<div style="display:flex;align-items:flex-start;padding:8px 0;">' +
          '<div style="flex:0 0 64px;font-size:13px;font-weight:700;color:' + t.accent + ';">' + esc(it.time) + '</div>' +
          '<div style="flex:0 0 12px;padding-top:6px;"><span style="display:block;width:8px;height:8px;border-radius:50%;background:' + t.accent2 + ';"></span></div>' +
          '<div style="flex:1;font-size:14px;line-height:1.7;color:' + t.ink + ';">' + esc(it.text) + '</div>' +
          '</div>'
      )
      .join('') +
    '</section>',

  cards: (b, t) =>
    '<section style="padding:10px 16px 14px;">' +
    (b.items || [])
      .map(
        (it) =>
          '<div style="margin-bottom:8px;padding:12px 14px;background:' + t.soft + ';border-radius:10px;">' +
          '<div style="font-size:15px;font-weight:700;color:' + t.ink + ';">' + esc(it.title) + '</div>' +
          '<div style="margin-top:4px;font-size:13px;line-height:1.7;color:' + t.sub + ';">' + esc(it.desc) + '</div>' +
          '</div>'
      )
      .join('') +
    '</section>',

  price: (b, t) =>
    '<section style="padding:12px 16px;">' +
    '<div style="display:flex;background:#ffffff;border:1px solid ' + t.line + ';border-radius:12px;overflow:hidden;">' +
    '<img src="' + esc(b.image) + '" alt="" style="flex:0 0 110px;width:110px;height:110px;object-fit:cover;"/>' +
    '<div style="flex:1;padding:10px 12px;">' +
    '<div style="font-size:15px;font-weight:700;color:' + t.ink + ';line-height:1.4;">' + esc(b.title) + '</div>' +
    '<div style="margin-top:6px;font-size:20px;font-weight:700;color:' + t.accent + ';">' + esc(b.price) + '</div>' +
    '<div style="margin-top:4px;font-size:12px;color:' + t.sub + ';line-height:1.6;">' + esc(b.note) + '</div>' +
    '</div></div></section>',

  rating: (b, t) => {
    const tags = String(b.tags || '')
      .split(/[,，、\s]+/)
      .filter(Boolean)
      .map(
        (x) =>
          '<span style="display:inline-block;margin:0 6px 6px 0;padding:3px 10px;border-radius:999px;background:' +
          t.soft +
          ';color:' +
          t.accent +
          ';font-size:12px;">' +
          esc(x) +
          '</span>'
      )
      .join('')
    return (
      '<section style="padding:12px 16px;">' +
      '<div style="padding:14px;border:1px dashed ' + t.accent2 + ';border-radius:12px;background:#ffffff;">' +
      '<div style="display:flex;align-items:baseline;"><span style="font-size:30px;font-weight:800;color:' + t.accent + ';">' + esc(b.score) + '</span>' +
      '<span style="margin-left:8px;font-size:14px;color:' + t.ink + ';font-weight:700;">' + esc(b.title) + '</span></div>' +
      '<div style="margin-top:8px;">' + tags + '</div>' +
      '<div style="margin-top:6px;font-size:13px;line-height:1.75;color:' + t.sub + ';">' + nl(b.text) + '</div>' +
      '</div></section>'
    )
  },

  loc: (b, t) =>
    '<section style="padding:12px 16px;">' +
    '<div style="padding:14px;background:' + t.soft + ';border-radius:12px;">' +
    '<div style="font-size:16px;font-weight:700;color:' + t.ink + ';">' + esc(b.name) + '</div>' +
    row(t, '地址', b.addr) + row(t, '时间', b.hours) + row(t, '贴士', b.tips) +
    '</div></section>',

  cta: (b, t) =>
    '<section style="padding:20px 20px 30px;text-align:center;">' +
    '<div style="display:inline-block;padding:10px 30px;border-radius:999px;background:' + t.accent + ';color:#ffffff;font-size:15px;font-weight:700;letter-spacing:2px;">' + esc(b.text) + '</div>' +
    (b.sub ? '<div style="margin-top:8px;font-size:12px;color:' + t.sub + ';">' + esc(b.sub) + '</div>' : '') +
    '</section>'
}

export function renderInline(doc) {
  const t = THEMES[doc.theme] || THEMES.red
  const ff = t.serif
    ? 'Georgia,"Songti SC","Noto Serif SC","Source Han Serif SC",serif'
    : '-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'
  const inner = (doc.blocks || []).map((b) => (RENDER[b.type] ? RENDER[b.type](b, t) : '')).join('')
  return (
    '<section style="background:' + t.bg + ';color:' + t.ink + ';font-family:' + ff +
    ';font-size:15px;line-height:1.8;max-width:100%;word-break:break-word;">' + inner + '</section>'
  )
}

export function cloneTemplate(tpl) {
  return {
    theme: tpl.theme,
    blocks: JSON.parse(JSON.stringify(tpl.blocks || [])).map((b) => Object.assign(b, { id: b.id || uid() }))
  }
}

export const CATEGORIES = [
  { code: 'all', label: '全部' },
  { code: 'invitation', label: '喜帖' },
  { code: 'honeymoon', label: '蜜月酒店' },
  { code: 'banquet', label: '婚宴' },
  { code: 'wedding', label: '婚庆' },
  { code: 'photo', label: '旅拍' },
  { code: 'review', label: '测评' }
]

export const catLabel = (code) => {
  const c = CATEGORIES.find((x) => x.code === code)
  return c ? c.label : code
}

/** 把任意来源（模板行 / 草稿 / 内置模板）规整成可编辑 doc，并补齐块 id */
export function normalizeDoc(input) {
  const src = input && input.doc && typeof input.doc === 'object' ? input.doc : input
  const theme = src && THEMES[src.theme] ? src.theme : (input && THEMES[input.theme] ? input.theme : 'red')
  const blocks = Array.isArray(src && src.blocks) ? src.blocks.filter((b) => b && b.type).map((b) => Object.assign({}, b, { id: uid() })) : []
  return { theme, blocks }
}

/* ---------- 样板模板 ---------- */
export const TEMPLATES = [
  {
    id: 'wedding-red',
    category: 'invitation',
    name: '中式红 · 婚礼请柬',
    theme: 'red',
    blocks: [
      { type: 'cover', eyebrow: '囍 囍', title: '我们结婚啦', subtitle: '张先生 & 李女士', date: '2027.05.20 12:00 · 无锡' },
      { type: 'text', text: '亲爱的家人和朋友：\n我们决定在这一天，把两个人的故事写成一个家。诚邀您见证这一刻。' },
      { type: 'heading', text: '婚礼流程' },
      { type: 'timeline', items: [{ time: '11:30', text: '迎宾签到 · 合影' }, { time: '12:08', text: '仪式开始' }, { time: '12:38', text: '午宴开席' }, { time: '14:00', text: '敬酒 · 送客' }] },
      { type: 'heading', text: '婚宴地点' },
      { type: 'loc', name: '湖畔花园酒店 · 3F 牡丹厅', addr: '无锡市滨湖区 XX 路 88 号', hours: '2027.05.20 11:30 入场', tips: '酒店地下车位充足，地铁 1 号线 XX 站步行 500 米' },
      { type: 'divider' },
      { type: 'cta', text: '期待您的光临', sub: '如需协助请联系：138-0000-0000' }
    ]
  },
  {
    id: 'wedding-forest',
    category: 'invitation',
    name: '森系绿 · 户外婚礼',
    theme: 'green',
    blocks: [
      { type: 'cover', eyebrow: 'WEDDING', title: '在树影下说愿意', subtitle: '张先生 & 李女士', date: '2027.09.26 16:00' },
      { type: 'gallery', items: [{ url: ph('迎宾区', '#3f7d5a', '#9fc7ae') }, { url: ph('仪式区', '#5a9b77', '#c6e2d0') }, { url: ph('晚宴区', '#7fb596', '#dff0e5') }, { url: ph('合影区', '#a8824f', '#eadfcb') }] },
      { type: 'text', text: '不设繁文缛节，只有草地、阳光和最亲近的人。\n请穿一双好走的鞋。' },
      { type: 'quote', text: '愿此后年年岁岁，皆如今日。', by: '新人' },
      { type: 'heading', text: '当天流程' },
      { type: 'timeline', items: [{ time: '15:30', text: '入场 · 签到' }, { time: '16:00', text: '户外仪式' }, { time: '17:00', text: '鸡尾酒会' }, { time: '18:00', text: '长桌晚宴' }] },
      { type: 'loc', name: 'XX 森林营地', addr: 'XX 市 XX 区 XX 镇', hours: '2027.09.26 15:30 入场', tips: '园区提供接驳车，15:00 起每 15 分钟一班' },
      { type: 'cta', text: '回复出席', sub: '点击填写出席回执' }
    ]
  },
  {
    id: 'honeymoon-hotel',
    category: 'honeymoon',
    name: '海岛蓝 · 蜜月酒店套餐',
    theme: 'ocean',
    blocks: [
      { type: 'cover', eyebrow: 'HONEYMOON', title: '三亚 · 海景蜜月 5 天 4 晚', subtitle: '一价全含 · 私人泳池别墅', date: '人均 ¥4,880 起' },
      { type: 'image', url: ph('海景客房', '#1b86ad', '#9fd3e6'), caption: '180° 海景露台 · 日落直击' },
      { type: 'heading', text: '行程亮点' },
      { type: 'cards', items: [{ title: 'Day 1 · 抵达接机', desc: '专车接机，管家办理入住，赠送欢迎香槟' }, { title: 'Day 2 · 游艇出海', desc: '双人游艇 4 小时，含海钓与海上下午茶' }, { title: 'Day 3 · 旅拍 3 小时', desc: '资深摄影师跟拍，精修 20 张，底片全送' }, { title: 'Day 4-5 · 自由活动', desc: 'SPA 一次 · 延迟退房至 16:00' }] },
      { type: 'heading', text: '套餐价格' },
      { type: 'price', image: ph('套餐', '#1b86ad', '#9fd3e6'), title: '海景蜜月 5 天 4 晚（含机票）', price: '¥9,760 / 2 人', note: '含往返机票、4 晚海景房、专车接机、游艇出海、双人 SPA' },
      { type: 'heading', text: '酒店信息' },
      { type: 'loc', name: 'XX 海湾度假酒店', addr: '三亚市 XX 区 XX 路', hours: '入住 15:00 / 退房 12:00', tips: '距机场 25 分钟车程，可预约免费接机' },
      { type: 'rating', score: '9.4', title: '住客真实评价', tags: '管家服务好, 景观绝美, 餐食品质高', text: '“蜜月住这里太省心了，从接机到出海全部安排好，管家 24 小时在线。”' },
      { type: 'cta', text: '立即咨询档期', sub: '旺季需提前 30 天预约' }
    ]
  },
  {
    id: 'banquet-hall',
    category: 'banquet',
    name: '香槟金 · 婚宴宴会厅',
    theme: 'gold',
    blocks: [
      { type: 'cover', eyebrow: 'BANQUET', title: '湖畔花园厅 · 婚宴', subtitle: '30 桌 · 户外仪式 + 室内宴席', date: '¥3,988 / 桌起' },
      { type: 'image', url: ph('宴会厅', '#a8824f', '#eadfcb'), caption: '无柱挑高 8 米 · 可容纳 40 桌' },
      { type: 'heading', text: '菜单配置' },
      { type: 'cards', items: [{ title: 'A 席 · 经典 12 道', desc: '冷盘 4 · 热菜 6 · 汤品 1 · 主食 1，含软饮' }, { title: 'B 席 · 尊享 14 道', desc: '增加龙虾、鲍鱼各一位，赠红酒 2 瓶 / 桌' }, { title: '免费权益', desc: '新娘化妆间、LED 大屏、音响灯光、停车 4 小时' }] },
      { type: 'heading', text: '当天流程' },
      { type: 'timeline', items: [{ time: '09:00', text: '进场布置' }, { time: '11:30', text: '迎宾' }, { time: '12:08', text: '仪式' }, { time: '12:38', text: '开席' }] },
      { type: 'heading', text: '场地信息' },
      { type: 'loc', name: 'XX 大酒店 · 湖畔花园厅', addr: 'XX 市 XX 区 XX 路 88 号', hours: '每日 09:00-22:00 可预约看场', tips: '提供免费试菜（提前 3 天预约）' },
      { type: 'price', image: ph('档期', '#a8824f', '#eadfcb'), title: '2027 春季档期', price: '¥3,988 起 / 桌', note: '5 月 20 日、10 月 1-7 日为热门档期' },
      { type: 'cta', text: '预约看场', sub: '到店即赠婚礼筹备手册' }
    ]
  },
  {
    id: 'travel-photo',
    category: 'photo',
    name: '胶片棕 · 旅拍套系',
    theme: 'film',
    blocks: [
      { type: 'cover', eyebrow: 'PHOTO', title: '大理 · 2 天 1 夜旅拍', subtitle: '底片全送 · 精修 40 张', date: '¥6,999 / 对' },
      { type: 'gallery', items: [{ url: ph('样片 1', '#8a5a3b', '#d9c3ae') }, { url: ph('样片 2', '#b07d58', '#ead9c8') }, { url: ph('样片 3', '#6d4a34', '#c9ad94') }, { url: ph('样片 4', '#a8824f', '#f1e0c2') }] },
      { type: 'heading', text: '套系包含' },
      { type: 'cards', items: [{ title: '拍摄', desc: '2 天共 10 小时，3 套服装，含妆造' }, { title: '成片', desc: '精修 40 张 + 底片全送 + 20 寸摆台 1 个' }, { title: '交通', desc: '含拍摄用车与司导，洱海环线' }] },
      { type: 'quote', text: '把风和光都留在这一卷里。', by: '摄影师 · 阿树' },
      { type: 'text', text: '适合人群：喜欢自然纪实风格、不想摆拍的准新人。\n拍摄前一周会拉群沟通风格与行程。' },
      { type: 'price', image: ph('套系', '#8a5a3b', '#d9c3ae'), title: '大理 2 天 1 夜旅拍套系', price: '¥6,999', note: '含妆造 / 服装 / 用车 / 精修 40 张 / 底片全送' },
      { type: 'cta', text: '查看档期', sub: '旺季（4-6 月、9-11 月）需提前 45 天' }
    ]
  },
  {
    id: 'review-story',
    category: 'review',
    name: '珊瑚粉 · 试纱测评 / 心得',
    theme: 'coral',
    blocks: [
      { type: 'cover', eyebrow: 'REVIEW', title: '试纱日记 · 3 家店对比', subtitle: '真实体验 · 无广', date: '2026.12 · 无锡' },
      { type: 'rating', score: '9.2', title: '综合推荐', tags: '版型好, 性价比高, 改版快', text: '三家店各试了 4 件，最后选了第二家。预算 8k 以内可以放心冲。' },
      { type: 'image', url: ph('试穿实拍', '#e5534d', '#fbd3ce'), caption: '第二家 · 主纱上身效果' },
      { type: 'heading', text: '对比要点' },
      { type: 'cards', items: [{ title: '优点', desc: '版型显瘦、面料透气；店员不推销；改版 2 次免费' }, { title: '缺点', desc: '热门档期要提前 2 个月；配饰需另租' }, { title: '建议', desc: '先线上沟通预算再去店里；带一个敢说真话的朋友' }] },
      { type: 'quote', text: '纱要试上身才知道，别只看模特图。', by: '我的经验' },
      { type: 'price', image: ph('价格', '#e5534d', '#fbd3ce'), title: '主纱 + 敬酒服 租赁', price: '¥6,800', note: '含 2 次改版，租期 3 天' },
      { type: 'cta', text: '查看同款', sub: '点击查看店铺与档期' }
    ]
  }
]
