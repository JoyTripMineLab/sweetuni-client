/**
 * 喜盟 · 生态联动 · 合作品牌数据
 * 2026-11-05 沐燊拍板：
 *  - 「裂变几何」更名为「增长几何」
 *  - 「洋装兽设」卡片后移
 *  - 2026-11-05 19:46 沐燊：全部改用原图重做封面（不裁 artwork），
 *    并新增第 6 张「520.baby 喜事文化甜蜜经济产业联盟」；鲸起未泱定位为「鲸起东方 势至未泱」(slogan 以品牌方为准, 2026-11-05 20:32 更正)
 *  - 6 张卡片的封面使用品牌方提供的原图（public/eco-brands/*.jpg）
 *  - 喜途掘金已有完整版块，点击直接进 /lab-static/carousel.html
 * 卡片顺序：佯装秀设 → 增长几何 → 喜途掘金 → 鲸起未泱 → 洋装兽设 → 520.baby
 */

export const ecoBrands = [
  {
    id: 1,
    slug: 'roleplus',
    title: '佯装秀设',
    badge: '人设',
    seal: '设',
    sub: '新人高端人设、婚典朋友圈叙事包装',
    cover: '/eco-brands/roleplus.jpg',
    org: '佯装秀设（南阳）数字文创工作室（个人独资）',
    site: 'RolePlus.studio',
    tagline: '把两个人的故事，写成别人愿意看第二遍的样子。',
    intro: [
      '佯装秀设是一家专注于「人设立体化」的数字文创工作室：不写套话祝福，而是先读懂两个人怎么认识的、为什么决定结婚，再从这些细节里提炼出一条叙事主线。',
      '这条主线会落到请柬文案、现场串词、答谢语，以及婚礼前后每一条朋友圈的文字与画面上——让亲友看到的不只是一场婚礼，而是「这两个人」。'
    ],
    services: [
      '新人高端人设打造：从相识到求婚，梳理专属叙事主线',
      '婚典朋友圈叙事包装：预热 / 当天 / 回礼的完整文案与视觉节奏',
      '请柬 · 答谢 · 现场串词：统一语气与意象，不撞款'
    ],
    gradient: 'linear-gradient(135deg, #f2b8cd 0%, #b96a86 100%)',
    link: ''
  },
  {
    id: 2,
    slug: 'growgeo',
    title: '增长几何',
    badge: '增长',
    seal: '增',
    sub: '婚礼邀约裂变、告白活动传播、流量增长方案',
    cover: '/eco-brands/growgeo.jpg',
    org: 'GrowGeo · growgeo.top',
    site: 'growgeo.top',
    tagline: '让好内容，被对的人看见。',
    intro: [
      '增长几何（GrowGeo）做的是传播与增长：把一场婚礼、一次告白活动当作一个可运营的内容项目，先定目标人群与传播路径，再设计裂变机制与物料。',
      '擅长用低成本玩法撬动自然扩散——邀约接力、告白话题、亲友团任务等，并在活动结束后给出一份数据复盘，让下一次更好用。'
    ],
    services: [
      '婚礼邀约裂变：邀约页 + 接力机制 + 到场转化追踪',
      '告白活动传播：话题设计、多平台分发节奏、KOC 联动',
      '流量增长方案：投放结构、落地页优化、活动数据复盘'
    ],
    gradient: 'linear-gradient(135deg, #9fd6d8 0%, #3f7f8c 100%)',
    link: 'https://growgeo.top'
  },
  {
    id: 3,
    slug: 'xitu',
    title: '喜途掘金',
    badge: '共创',
    seal: '掘',
    sub: '婚典AI助手、智能体实验舱、项目监控面板',
    cover: '/eco-brands/xitu.jpg',
    org: '',
    site: 'xitujuejin.com',
    tagline: '',
    intro: [],
    services: [],
    gradient: 'linear-gradient(135deg, #f3d79c 0%, #bd8f3f 100%)',
    // 沐燊 2026-11-05 19:01：喜途掘金已有完整版块，不做占位详情页
    // 未央 2026-12-01 16:xx A 方案：实验舱迁到 xitujuejin.com 自持，卡片直指新域名首页
    // 首页卡片点击 → 直接进完整版块，不经过 /eco/xitu 占位页
    direct: 'https://xitujuejin.com/carousel.html',
    status: '已上线',
    link: 'https://xitujuejin.com/carousel.html'
  },
  {
    id: 4,
    slug: 'jingqi',
    // 沐燊 2026-11-05 20:04：品牌名「鲸起未央」正名为「鲸起未泱」(末字改泱), logo 一并换新
    title: '鲸起未泱',
    badge: '数藏',
    seal: '泱',
    // 沐燊 2026-11-05 20:32：slogan 以品牌方为准 =「鲸起东方 势至未泱」(至，非之)
    //   含义：势头一直到宇宙泱泱。域名 JQweyon.com 不变。
    //   未来方向：成为支付宝旗下数藏平台「鲸探」的合作伙伴
    sub: '鲸起东方 势至未泱',
    cover: '/eco-brands/jingqi.jpg',
    org: '鲸起未泱 · JQweyon.com',
    site: 'JQweyon.com',
    tagline: '鲸起东方，势至未泱。',
    intro: [
      '鲸起未泱：东方大国如巨鲸一般自东方崛起，格局浩瀚辽阔。「泱」取自泱泱大国，兼水势博大，与鲸遨游江海的意象相合。',
      '「鲸起东方，势至未泱」——势头向东，直至宇宙泱泱。'
    ],
    services: [
      '鲸探生态合作：面向支付宝旗下数藏平台「鲸探」的数藏方向（合作筹备中）。',
      '链上婚书：婚纱照上链、请柬上链、喜帖上链'
    ],
    gradient: 'linear-gradient(135deg, #9fd2e6 0%, #42748f 100%)',
    link: ''
  },
  {
    id: 5,
    slug: 'yangzhuang',
    title: '洋装兽设',
    badge: '皮肤',
    seal: '兽',
    sub: '国风兽装喜服、机甲主题婚礼定制皮肤',
    cover: '/eco-brands/yangzhuang.jpg',
    org: '洋装兽设 · 主题喜服定制',
    site: '',
    tagline: '喜服也可以是一场角色扮演。',
    intro: [
      '洋装兽设做的是「不属于任何现成分类」的喜服：国风兽装、机甲主题婚服、以及为新人和伴郎伴娘团定制的主题皮肤。',
      '适合想把婚礼办成一场作品的人——从角色设定、配色到面料工艺一手落地，现场既出片，也站得住。'
    ],
    services: [
      '国风兽装喜服：传统纹样 + 兽形结构，全手工打版',
      '机甲主题婚礼定制皮肤：新人 / 伴郎伴娘团整套设定',
      '主题婚礼视觉设定：角色设定图、配色板、物料延展'
    ],
    gradient: 'linear-gradient(135deg, #c3b0e0 0%, #6f5c94 100%)',
    link: ''
  },
  {
    id: 6,
    slug: 'alliance',
    title: '520.baby',
    badge: '联盟',
    seal: '盟',
    sub: '喜事文化甜蜜经济产业联盟',
    cover: '/eco-brands/site520.jpg',
    org: '520.baby 喜事文化甜蜜经济产业联盟',
    site: '520.baby',
    tagline: '喜事文化甜蜜经济产业联盟',
    intro: [],
    services: [],
    gradient: 'linear-gradient(135deg, #f7b8c8 0%, #e0688c 100%)',
    // 主办方本身，不是加盟商：点击不进占位详情页，只提示全称
    noDetail: true,
    link: ''
  }
]

export function findEcoBrand(slug) {
  return ecoBrands.find(b => b.slug === slug) || null
}
