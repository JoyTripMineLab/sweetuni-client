import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
import Vant from 'vant'
import 'vant/lib/index.css'
import './style.css'
import './styles/design.css'

const app = createApp(App)
app.use(router)
app.use(Vant)
app.mount('#app')