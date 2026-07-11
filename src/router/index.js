// 喜事宇宙路由（沐燊 5:24-5:37 + 6/18 07:39 落地）
// 大小喜事皆可记录 · 0 防控 · 统一激励 +1 喜糖

import { createRouter, createWebHistory } from 'vue-router'
import { showToast } from 'vant'
import Home from '../views/Home.vue'

const routes = [
  // 现有路由（保留 5/25-5/26 沐燊已实现的）
  { path: '/', component: Home, meta: { title: '520.baby' } },
  { path: '/personal', component: () => import('../views/PersonalCenter.vue') },
  { path: '/market', component: () => import('../views/MarketIndex.vue') },
  { path: '/market/:code', component: () => import('../views/IndustryList.vue') },
  // 沐燊 7/11 19:34 · 商家详情 / 商品详情 共用同一模板 ProductDetail.vue
  // 由 path 决定 mode: /market/:code/:id = merchant, /product/:id = product
  { path: '/market/:code/:id', component: () => import('../views/ProductDetail.vue'), meta: { title: '商家详情' } },
  { path: '/product/:id', component: () => import('../views/ProductDetail.vue'), meta: { title: '商品详情' } },
  { path: '/joyful-journey', component: () => import('../views/JoyfulJourney.vue'), meta: { title: '喜途掘金' } },
  { path: '/booking/:id', component: () => import('../views/Booking.vue') },
  { path: '/city', component: () => import('../views/CityList.vue') },
  { path: '/order', component: () => import('../views/OrderQuery.vue') },
  { path: '/confession', component: () => import('../views/Confession.vue') },
  { path: '/couple', component: () => import('../views/Couple.vue') },
  { path: '/letter', component: () => import('../views/Letter.vue') },
  { path: '/baby', component: () => import('../views/Baby.vue') },
  { path: '/lucky-day', component: () => import('../views/LuckyDay.vue'), meta: { title: '择吉日' } },
  { path: '/vow', component: () => import('../views/Vow.vue') },
  { path: '/wedding-dress', component: () => import('../views/WeddingDress.vue'), meta: { title: '挑喜服' } },
  { path: '/dress/:tag', component: () => import('../views/WeddingDress.vue'), meta: { title: '挑喜服' } },
  { path: '/invitation', component: () => import('../views/Invitation.vue'), meta: { title: '发喜帖' } },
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
  { path: '/calendar',     component: () => import('../views/Calendar.vue'), meta: { devOnly: true, title: '喜庆' } },
  { path: '/fortune',      component: () => import('../views/Fortune.vue'), meta: { devOnly: true, title: '喜签' } },
  { path: '/profile/album', component: () => import('../views/Album.vue'), meta: { devOnly: true, title: '我的喜册' } },
  { path: '/event/group-wedding', component: () => import('../views/GroupWedding.vue'), meta: { devOnly: true, title: '集体婚礼' } }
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
  // 喜事宇宙需要登录的页面
  if (to.meta && to.meta.requiresAuth) {
    const token = localStorage.getItem('user_token')
    if (!token) {
      setTimeout(() => {
        showToast({ message: '请先登录', duration: 1500 })
      }, 0)
      // 暂存到 localStorage 让用户登录后跳回
      localStorage.setItem('redirect_after_login', to.fullPath)
      // 跳到登录占位（沐燊可以后续接入）
      next('/personal')
      return
    }
  }
  next()
})

export default router
