import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
import Vant from 'vant'
import 'vant/lib/index.css'
import './style.css'
import './styles/tokens.css'

const app = createApp(App)
app.use(router)
app.use(Vant)
app.mount('#app')

// 2026-09-23 · api 401 统一跳正式登录页
window.addEventListener('app:unauthorized', () => {
  if (router.currentRoute.value.path !== '/login') {
    router.push('/login')
  }
})