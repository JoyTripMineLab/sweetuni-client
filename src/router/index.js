// 喜事宇宙路由（沐燊 5:24-5:37 + 6/18 07:39 落地）
// 大小喜事皆可记录 · 0 防控 · 统一激励 +1 喜糖

import { createRouter, createWebHistory } from 'vue-router'
import { showToast } from 'vant'
import Home from '../views/Home.vue'

const routes = [
  // 沐燊 2026-09-23 · 正式登录页(密码/验证码/注册),不再用弹窗占位
  { path: '/login', component: () => import('../views/LoginView.vue'), meta: { title: '登录' } },
  // 现有路由（保留 5/25-5/26 沐燊已实现的）
  { path: '/', component: Home, meta: { title: '520.baby' } },
  { path: '/personal', component: () => import('../views/PersonalCenter.vue') },
  { path: '/market', component: () => import('../views/MarketIndex.vue') },
  // P4 · 2026-11-06 甜蜜集市主题合集详情（必须放在 /market/:code/:id 之前）
  { path: '/market/theme/:id', component: () => import('../views/ThemeDetail.vue'), meta: { title: '主题合集' } },
  { path: '/market/:code', component: () => import('../views/IndustryList.vue') },
  // 沐燊 7/11 19:34 · 商家详情 / 商品详情 共用同一模板 ProductDetail.vue
  // 由 path 决定 mode: /market/:code/:id = merchant, /product/:id = product
  { path: '/market/:code/:id', component: () => import('../views/ProductDetail.vue'), meta: { title: '商家详情' } },
  { path: '/product/preview', component: () => import('../views/ProductDetail.vue'), props: { previewMode: true }, meta: { title: '好物预览' } },
  { path: '/product/:id', component: () => import('../views/ProductDetail.vue'), meta: { title: '商品详情' } },
  // 沐燊 7/14 14:29 · 喜途掘金直接跳转 carousel.html / lab-static/，不走 Vue 路由包裹
  // 删除原 /joyful-journey 和 /joyful-journey-lab 路由 (Vue 骨架 / iframe 包装已废弃)
  // 沐燊 7/13 13:43 · 5 大板块架构 · S1 /520 世界告白日 (先上这个)
  { path: '/520', component: () => import('../views/WorldTellLoveDay.vue'), meta: { title: '520 世界告白日' } },
  // 沐燊 7/13 14:14 · S3 /honeymoon 蜜月宇宙 (沐燊 7/13 14:14 "蜜月" + "明确告诉用户是蜜月旅行")
  { path: '/honeymoon', component: () => import('../views/HoneymoonUniverse.vue'), meta: { title: '蜜月宇宙' } },
  // 沐燊 7/13 14:14 · S6 /booklet 订婚书 (3 字工具 "挑喜服 / 择吉日 / 发喜帖 / 订婚书")
  { path: '/booklet', component: () => import('../views/Booklet.vue'), meta: { title: '订婚书' } },
  // 沐燊 7/13 13:43 · S2 /planet 喜事星球 (沐燊 5 板块架构 · 沉浸式社区)
  { path: '/planet', component: () => import('../views/JoyPlanet.vue'), meta: { title: '喜事星球' } },
  // 沐燊 7/13 13:43 · 5 大板块架构 · S2 /planet 喜事星球 (S2-S5 待后续)
  // { path: '/planet', component: () => import('../views/JoyPlanet.vue'), meta: { title: '喜事星球' } },
  // 沐燊 7/12 20:20 好物发布页(设计稿 v1 用户模式完整链路)
  { path: '/good-item-publish', component: () => import('../views/GoodItemPublish.vue'), meta: { title: '好物发布', requiresAuth: true } },
  // 未央 B 方案 Day 1 · 2026-10-21 · 创作者端移动 H5 发布页(市级颗粒度 + AI 4 类内容)
  { path: '/creator/publish', component: () => import('../views/creator/Publish.vue'), meta: { title: '发布作品', requiresAuth: true } },
  { path: '/good-item-preview', component: () => import('../views/GoodItemPreview.vue'), meta: { title: '好物预览' } },
  // 沐燊 7/12 22:05 优先级 D：草稿箱页面(2026-09-23 加 requiresAuth · 草稿接口需登录)
  { path: '/good-item-drafts', component: () => import('../views/GoodItemDrafts.vue'), meta: { title: '草稿箱', requiresAuth: true } },
  // P2（2026-11-06）：我的发布 + 审核通知（驳回原因、重投）
  { path: '/my-posts', component: () => import('../views/MyPublish.vue'), meta: { title: '我的发布', requiresAuth: true } },
  { path: '/booking/:id', component: () => import('../views/Booking.vue') },
  { path: '/city', component: () => import('../views/CityList.vue') },
  { path: '/order', component: () => import('../views/OrderQuery.vue') },
  { path: '/confession', component: () => import('../views/Confession.vue') },
  // 2026-11-05 沐燊主页改版 · 沉浸社区(承接原首页喜盟的「世界告白」「头条情侣」)
  { path: '/community', component: () => import('../views/Community.vue'), meta: { title: '沉浸社区' } },
  // 2026-11-05 沐燊拍板 · 喜盟·生态联动 5 个合作品牌的占位详情页
  { path: '/eco/:slug', component: () => import('../views/EcoDetail.vue'), meta: { title: '喜盟 · 生态联动' } },
  { path: '/bliss', component: () => import('../views/BlissAlliance.vue'), meta: { title: '喜盟' } },
  { path: '/alliance/apply', component: () => import('../views/AllianceApply.vue'), meta: { title: '加入联盟' } },
  { path: '/couple', component: () => import('../views/Couple.vue') },
  { path: '/letter', component: () => import('../views/Letter.vue') },
  { path: '/baby', component: () => import('../views/Baby.vue') },
  { path: '/lucky-day', component: () => import('../views/LuckyDay.vue'), meta: { title: '择吉日' } },
  { path: '/vow', component: () => import('../views/Vow.vue') },
  { path: '/wedding-dress', component: () => import('../views/WeddingDress.vue'), meta: { title: '挑喜服' } },
  { path: '/dress/:tag', component: () => import('../views/WeddingDress.vue'), meta: { title: '挑喜服' } },
  { path: '/invitation', component: () => import('../views/Invitation.vue'), meta: { title: '发喜帖' } },
  // 未央 2026-12-04 · 发喜帖一期：模板推荐页（复刻婚贝四段式 + 共创预留）
  { path: '/invitation/templates', component: () => import('../views/InvitationTemplates.vue'), meta: { title: '喜帖模板' } },
  // 2027-01-02 沐燊拍板 · 喜事片场（AI 喜帖视频 / 婚礼大屏宣传片提示词工作台）
  { path: '/studio', component: () => import('../views/Studio.vue'), meta: { title: '喜事片场' } },
  { path: '/invitation/templates/list', component: () => import('../views/InvitationTemplateList.vue'), meta: { title: '模板列表' } },
  // 未央 2026-12-04 · 我的喜帖：我发出的喜帖 + 我创建的模板
  { path: '/invitation/mine', component: () => import('../views/MyInvitations.vue'), meta: { title: '我的喜帖' } },
  // 原婚嫁喜帖编辑器(沐燊 7/9 场景升级后保留)· 从 /invitation/wedding 进入
  { path: '/invitation/wedding', component: () => import('../views/WeddingInvitation.vue'), meta: { title: '电子喜帖 · 婚嫁' } },
  // 5 大非婚嫁场景 + 邀请函详情(沐燊 7/9 14:28 PRD 第一阶段)
  { path: '/party/:id', component: () => import('../views/PartyEditor.vue'), meta: { title: '聚会邀请函' } },

  // ============================================================
  // 🎉 喜事宇宙新路由（沐燊 5:24-5:37 + 6/18 07:39 落地）
  // ============================================================
  { path: '/publish', component: () => import('../views/Publish.vue'), meta: { title: '发布喜事', requiresAuth: true } },
  { path: '/feed', component: () => import('../views/Feed.vue'), meta: { title: '喜事宇宙' } },
  { path: '/feed/:id', component: () => import('../views/FeedDetail.vue'), meta: { title: '喜事详情' } },
  { path: '/wallet', component: () => import('../views/Wallet.vue'), meta: { title: '喜事钱包', requiresAuth: true } },
  { path: '/redemption', component: () => import('../views/Redemption.vue'), meta: { title: '喜糖兑换', requiresAuth: true } },
  { path: '/rose-exchange', component: () => import('../views/RoseExchange.vue'), meta: { title: '玫瑰兑换广告', requiresAuth: true } },
  { path: '/profile/:id', component: () => import('../views/PersonalCenter.vue'), meta: { title: '用户主页' } },

  // 🎉 喜事宇宙新增路由（未央 6/29 火力全开上线 · 一个一个上）
  { path: '/news',         component: () => import('../views/News.vue'), meta: { title: '喜讯' } },
  { path: '/works',        component: () => import('../views/Works.vue'), meta: { devOnly: true, title: '喜阅' } },
  { path: '/calendar',     component: () => import('../views/Calendar.vue'), meta: { devOnly: true, title: '佳期有约' } },
  { path: '/fortune',      component: () => import('../views/Fortune.vue'), meta: { devOnly: true, title: '喜签' } },
  { path: '/profile/album', component: () => import('../views/Album.vue'), meta: { devOnly: true, title: '我的喜册' } },

  // 沐燊 7/18 11:14 · 8 大板块新增 3 个(备婚百科 / 宝贝计划 / 甜蜜地图)
  // 沐燊 7/21 12:01 B 方案 · /map 路由下线 · nginx location /map/ alias 到 dist/sweet-map/ 独立站
  { path: '/guide', component: () => import('../views/Guide.vue'), meta: { title: '备婚百科' } },
  { path: '/guide/license', component: () => import('../views/LicenseGuide.vue'), meta: { title: '领证指南' } },
  { path: '/baby-plan', component: () => import('../views/BabyPlan.vue'), meta: { title: '宝贝计划' } },
  // /map 路由已下线（沐燊 7/21 12:01 B 方案）— Map.vue 保留作为回滚备份

  { path: '/event/group-wedding', component: () => import('../views/GroupWedding.vue'), meta: { devOnly: true, title: '集体婚礼' } },
  { path: '/demo/color', component: () => import('../components/ColorExtractDemo.vue'), meta: { title: '图片取色演示', devOnly: true } },
  { path: '/demo/template-studio', component: () => import('../views/TemplateStudio.vue'), meta: { title: '排版工作室' } },
]

const router = createRouter({
  history: createWebHistory('/'),
  routes
})

// 全局路由守卫（喜事宇宙扩展）
router.beforeEach((to, from, next) => {
  // 开发中路由拦截
  if (to.meta && to.meta.devOnly === true) {
    const title = to.meta.title || '该功能'
    setTimeout(() => {
      showToast({ message: '「' + title + '」功能开发中，敬请期待', duration: 2000 })
    }, 0)
    next()
    return
  }
  // 需要登录的页面
  if (to.meta && to.meta.requiresAuth) {
    const token = localStorage.getItem('user_token')
    if (!token) {
      setTimeout(() => {
        showToast({ message: '请先登录', duration: 1500 })
      }, 0)
      // 暂存目标页,登录成功后由 LoginView 消费并跳回
      localStorage.setItem('redirect_after_login', to.fullPath)
      next('/login')
      return
    }
  }
  next()
})

export default router
