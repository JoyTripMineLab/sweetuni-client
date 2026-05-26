import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'

const routes = [
  { path: '/', component: Home, meta: { title: '520.baby' } },
  { path: '/personal', component: () => import('../views/PersonalCenter.vue') },
  { path: '/market', component: () => import('../views/MarketIndex.vue') },
  { path: '/market/:code', component: () => import('../views/IndustryList.vue') },
  { path: '/market/:code/:id', component: () => import('../views/ShopDetail.vue') },
  { path: '/booking/:id', component: () => import('../views/Booking.vue') },
  { path: '/city', component: () => import('../views/CityList.vue') },
  { path: '/order', component: () => import('../views/OrderQuery.vue') },
  { path: '/confession', component: () => import('../views/Confession.vue') },
  { path: '/couple', component: () => import('../views/Couple.vue') },
  { path: '/letter', component: () => import('../views/Letter.vue') },
  { path: '/baby', component: () => import('../views/Baby.vue') },
  { path: '/vow', component: () => import('../views/Vow.vue') },
  { path: '/invitation', component: () => import('../views/Invitation.vue'), meta: { title: '电子喜帖' } }
]

const router = createRouter({
  history: createWebHistory('/client/'),
  routes
})

export default router
