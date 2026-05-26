<template>
  <div class="home">
    <!-- 1. 顶部导航区 -->
    <div class="top-nav">
      <div class="city-select" @click="showCityPicker = true">
        <van-icon name="location-o" />
        <span>{{ currentCity.name }}</span>
        <van-icon name="arrow-down" />
      </div>
      <div class="platform-title">{{ currentCity.name }}甜蜜经济喜事产业联盟</div>
      <div class="news-entry" @click="$router.push('/news')">
        <span class="news-label">喜讯</span>
        <span class="news-icon">🕊️</span>
        <span v-if="newsUnread" class="unread-dot"></span>
      </div>
    </div>

    <!-- 2. 滚动公告区 -->
    <div class="notice-bar" @click="goNoticeDetail">
      <div class="notice-left">
        <van-icon name="volume-o" />
      </div>
      <div class="notice-scroll-wrapper">
        <div class="notice-text" :style="{ animationPlayState: noticePaused ? 'paused' : 'running' }"
             @mouseenter="noticePaused = true" @mouseleave="noticePaused = false">
          {{ currentNotice }}
        </div>
      </div>
    </div>

    <!-- 3. 用户登录区 -->
    <div class="user-zone" @click="$router.push('/personal')">
      <div class="user-avatar">
        <van-image
          v-if="isLoggedIn"
          round
          width="32px"
          height="32px"
          :src="userInfo.avatar || defaultAvatar"
        />
        <div v-else class="avatar-placeholder">
          <van-icon name="user-o" size="16px" color="#999" />
        </div>
      </div>
      <div class="user-info-row">
        <span class="username">{{ isLoggedIn ? userInfo.nickname : '未登录用户' }}</span>
        <span class="greeting">{{ greeting }}，{{ isLoggedIn ? userInfo.nickname : '游客' }}</span>
      </div>
    </div>

    <!-- 4. 一级功能按钮区 -->
    <div class="primary-actions">
      <div class="action-btn" @click="$router.push('/market/wedding')">
        <div class="action-icon">👗</div>
        <span>挑喜服</span>
      </div>
      <div class="action-btn" @click="$router.push('/lucky-day')">
        <div class="action-icon">📅</div>
        <span>择吉日</span>
      </div>
      <div class="action-btn" @click="$router.push('/invitation')">
        <div class="action-icon">🧧</div>
        <span>发喜帖</span>
      </div>
      <div class="action-btn" @click="$router.push('/vow')">
        <div class="action-icon">📜</div>
        <span>订契约</span>
      </div>
    </div>

    <!-- 5. 活动轮播Banner区 -->
    <div class="banner-section">
      <van-swipe class="banner-swipe" :autoplay="4000" :loop="true" indicator-color="#e85d75">
        <van-swipe-item v-for="banner in banners" :key="banner.id" @click="goBannerDetail(banner)">
          <div class="banner-item" :style="{ background: banner.bg }">
            <div class="banner-content">
              <div class="banner-left">
                <div class="banner-title">{{ banner.title }}</div>
                <div class="banner-sub">{{ banner.sub }}</div>
                <van-button class="banner-btn" size="small" color="#e85d75" plain @click.stop="goBannerDetail(banner)">去看看</van-button>
              </div>
              <div class="banner-right">{{ banner.emoji }}</div>
            </div>
          </div>
        </van-swipe-item>
      </van-swipe>
    </div>

    <!-- 6. 六大核心业务导航区 -->
    <div class="nav-grid">
      <div class="nav-item" @click="$router.push('/market')">
        <div class="nav-icon">🏪</div>
        <span>甜蜜集市</span>
      </div>
      <div class="nav-item" @click="$router.push('/confession')">
        <div class="nav-icon">💝</div>
        <span>世界告白</span>
      </div>
      <div class="nav-item" @click="$router.push('/couple')">
        <div class="nav-icon">👫</div>
        <span>头条情侣</span>
      </div>
      <div class="nav-item" @click="$router.push('/letter')">
        <div class="nav-icon">💌</div>
        <span>匿名情书</span>
      </div>
      <div class="nav-item" @click="$router.push('/baby')">
        <div class="nav-icon">👶</div>
        <span>宝贝计划</span>
      </div>
      <div class="nav-item" @click="$router.push('/vow')">
        <div class="nav-icon">💍</div>
        <span>白首契约</span>
      </div>
    </div>

    <!-- 7. 喜悦喜阅板块（拆分为左右两个轮播区） -->
    <div class="content-section">
      <!-- 左侧：喜悦 -->
      <div class="sub-section">
        <div class="sub-section-header">
          <span class="sub-section-title">喜悦</span>
          <span class="sub-section-more" @click="$router.push('/works')">更多</span>
        </div>
        <van-swipe class="sub-swipe" :autoplay="3000" :loop="true" indicator-color="#e85d75">
          <van-swipe-item v-for="work in works" :key="work.id" @click="goWorkDetail(work)">
            <div class="sub-card">
              <div class="card-cover">
                <img :src="work.cover" :alt="work.title" />
                <div class="card-tag">{{ work.tag }}</div>
              </div>
              <div class="card-title">{{ work.title }}</div>
            </div>
          </van-swipe-item>
        </van-swipe>
      </div>
      <!-- 右侧：喜阅 -->
      <div class="sub-section">
        <div class="sub-section-header">
          <span class="sub-section-title">喜阅</span>
          <span class="sub-section-more" @click="$router.push('/works')">更多</span>
        </div>
        <van-swipe class="sub-swipe" :autoplay="4000" :loop="true" indicator-color="#e85d75">
          <van-swipe-item v-for="work in works2" :key="work.id" @click="goWorkDetail(work)">
            <div class="sub-card">
              <div class="card-cover">
                <img :src="work.cover" :alt="work.title" />
                <div class="card-tag">{{ work.tag }}</div>
              </div>
              <div class="card-title">{{ work.title }}</div>
            </div>
          </van-swipe-item>
        </van-swipe>
      </div>
    </div>

    <!-- 8. 喜庆日历板块 -->
    <div class="calendar-section">
      <div class="section-header">
        <div class="section-title">喜庆日历</div>
        <div class="section-subscribe" @click="toggleSubscribe">订阅</div>
      </div>
      <div class="today-event" v-if="todayEvent" @click="$router.push('/calendar')">
        <div class="event-date">{{ todayEvent.date }} {{ todayEvent.time }}</div>
        <div class="event-name">{{ todayEvent.name }}</div>
        <div class="event-remind" @click.stop="remindEvent(todayEvent)">提醒</div>
      </div>
    </div>

    <!-- 9. 底部导航栏 -->
    <div class="bottom-nav">
      <div class="nav-item" @click="$router.push('/')">
        <van-icon name="home-o" size="22px" />
        <span>喜面</span>
      </div>
      <div class="nav-item" @click="$router.push('/market')">
        <van-icon name="shop-o" size="22px" />
        <span>喜铺</span>
      </div>
      <div class="nav-item nav-item-center" @click="$router.push('/personal')">
        <div class="center-icon">囍</div>
        <span>囍</span>
      </div>
      <div class="nav-item" @click="$router.push('/fortune')">
        <van-icon name="star-o" size="22px" />
        <span>喜签</span>
      </div>
      <div class="nav-item" @click="$router.push('/couple')">
        <van-icon name="fire-o" size="22px" />
        <span>喜事</span>
      </div>
    </div>

    <!-- 城市选择弹窗 -->
    <van-popup v-model:show="showCityPicker" position="bottom">
      <van-picker
        :columns="cityColumns"
        @confirm="onCityConfirm"
        @cancel="showCityPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getCities } from '../api/merchants'
import { showToast, showConfirmDialog } from 'vant'

const currentCity = ref({ name: '南阳', code: 'ny' })
const cities = ref([])
const showCityPicker = ref(false)
const noticePaused = ref(false)
const newsUnread = ref(true)

// 模拟用户数据（后续对接API）
const isLoggedIn = ref(false)
const userInfo = ref({ nickname: '落子天地间', avatar: '' })
const defaultAvatar = 'https://via.placeholder.com/44/cccccc/999999?text=U'

// 公告
const notices = ref([
  '🎉 南阳首届集体婚礼招募中，名额有限，先到先得！',
  '💝 520.baby 告白气球活动上线，表白神器限时领取！',
  '🏪 甜蜜集市新入驻品牌：锦绣嫁衣全场8折优惠！',
  '📅 情人节特别活动：全城为爱发声万人告白启动！'
])
const currentNoticeIndex = ref(0)
const currentNotice = computed(() => notices.value[currentNoticeIndex.value] || '')

// 问候语
const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 9) return '早上好'
  if (h < 12) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  if (h < 22) return '晚上好'
  return '夜深了'
})

// Banner数据（后续对接API）
const banners = ref([
  {
    id: 1,
    title: '520 全城告白盛典',
    sub: '与万人一起，为爱发声',
    emoji: '🎈',
    bg: 'linear-gradient(135deg, #e85d75, #c92a42)',
    link: '/confession/520'
  },
  {
    id: 2,
    title: '南阳首届集体婚礼',
    sub: '集体见证，甜蜜加倍',
    emoji: '💒',
    bg: 'linear-gradient(135deg, #f5a623, #e85d75)',
    link: '/event/group-wedding'
  },
  {
    id: 3,
    title: '情人节专属定制',
    sub: '为TA准备一份特别的惊喜',
    emoji: '🎁',
    bg: 'linear-gradient(135deg, #c92a42, #8b1a2d)',
    link: '/confession/valentine'
  }
])

// 作品数据
const works = ref([
  {
    id: 1,
    title: '一场绝美婚礼的全程记录',
    cover: 'https://via.placeholder.com/160x120/e85d75/ffffff?text=Wedding',
    tag: '婚礼Vlog'
  },
  {
    id: 2,
    title: '红衣新娘，美得不可方物',
    cover: 'https://via.placeholder.com/160x120/c92a42/ffffff?text=Dress',
    tag: '婚纱照'
  }
])

// 喜阅数据
const works2 = ref([
  {
    id: 3,
    title: '情侣日常甜蜜瞬间',
    cover: 'https://via.placeholder.com/160x120/f5a623/ffffff?text=Love',
    tag: '日常影像'
  },
  {
    id: 4,
    title: '婚礼纪实感人瞬间',
    cover: 'https://via.placeholder.com/160x120/8b1a2d/ffffff?text=Memory',
    tag: '婚礼纪实'
  }
])

// 今日活动
const todayEvent = ref({
  date: '06-14',
  time: '14:00',
  name: '南阳首届集体婚礼仪式'
})

const cityColumns = computed(() =>
  cities.value.map(c => ({ text: c.name, value: c.code }))
)

const onCityConfirm = ({ selectedOptions }) => {
  currentCity.value = { name: selectedOptions[0].text, code: selectedOptions[0].value }
  showCityPicker.value = false
  localStorage.setItem('city', JSON.stringify(currentCity.value))
}

const goNoticeDetail = () => {
  showToast('公告详情页开发中')
}

const goBannerDetail = (banner) => {
  showToast(banner.title)
}

const goWorkDetail = (work) => {
  showToast('作品详情页开发中')
}

const toggleSubscribe = () => {
  showToast('活动订阅已开启')
}

const remindEvent = (event) => {
  showToast('已设置活动提醒')
}

onMounted(async () => {
  const cached = localStorage.getItem('city')
  if (cached) currentCity.value = JSON.parse(cached)
  try {
    const res = await getCities()
    cities.value = res.data
  } catch (e) {
    // 城市加载失败，使用默认
  }

  // 公告轮播
  setInterval(() => {
    currentNoticeIndex.value = (currentNoticeIndex.value + 1) % notices.value.length
  }, 4000)
})
</script>

<style scoped>
.home { background: #faf7f5; min-height: 100vh; padding-bottom: 70px; }

/* 1. 顶部导航区 */
.top-nav {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px; background: #fff;
  border-bottom: 1px solid #f0e8e5;
  position: sticky; top: 0; z-index: 100;
}
.city-select {
  display: flex; align-items: center; gap: 4px;
  font-size: 13px; color: #666; cursor: pointer; min-width: 70px;
}
.platform-title {
  font-size: 13px; color: #e85d75; font-weight: 700;
  text-align: center; flex: 1;
}
.news-entry {
  display: flex; align-items: center; gap: 4px;
  cursor: pointer; position: relative;
}
.news-label { font-size: 13px; color: #e85d75; }
.news-icon { font-size: 16px; }
.unread-dot {
  position: absolute; top: -4px; right: -4px;
  width: 8px; height: 8px; background: #e85d75;
  border-radius: 50%; border: 2px solid #fff;
}

/* 2. 滚动公告区 */
.notice-bar {
  display: flex; align-items: center;
  padding: 4px 12px; background: transparent;
  gap: 8px; cursor: pointer;
}
.notice-left { color: #e85d75; display: flex; align-items: center; }
.notice-scroll-wrapper { flex: 1; overflow: hidden; }
.notice-text {
  font-size: 13px; color: #666; white-space: nowrap;
  animation: noticeScroll 20s linear infinite;
}
@keyframes noticeScroll {
  0% { transform: translateX(100%); }
  100% { transform: translateX(-100%); }
}

/* 3. 用户登录区 */
.user-zone {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 16px; background: #fff;
  cursor: pointer;
}
.user-avatar .avatar-placeholder {
  width: 32px; height: 32px; border-radius: 50%;
  background: #f5f5f5; display: flex; align-items: center; justify-content: center;
}
.user-info-row { display: flex; align-items: center; gap: 6px; }
.username { font-size: 14px; font-weight: 600; color: #333; }
.greeting { font-size: 12px; color: #999; }

/* 4. 一级功能按钮区 */
.primary-actions {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 6px; padding: 8px 16px; background: #fff;
  border-top: 1px solid #f0e8e5;
}
.action-btn {
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  padding: 8px 0; background: #faf7f5; border-radius: 10px;
  cursor: pointer; transition: background 0.2s;
}
.action-btn:hover { background: #f0e8e5; }
.action-icon { font-size: 22px; }
.action-btn span { font-size: 11px; color: #333; font-weight: 500; }

/* 5. 活动轮播Banner区 */
.banner-section { padding: 12px 0 0; }
.banner-swipe { height: 160px; }
.banner-item {
  height: 160px; display: flex; align-items: center;
  padding: 0 24px; color: #fff;
}
.banner-content {
  display: flex; align-items: center; justify-content: space-between;
  width: 100%;
}
.banner-left { display: flex; flex-direction: column; gap: 8px; }
.banner-title { font-size: 20px; font-weight: 800; }
.banner-sub { font-size: 13px; opacity: 0.9; }
.banner-btn { align-self: flex-start; margin-top: 4px; }
.banner-right { font-size: 64px; opacity: 0.8; }

/* 6. 六大核心业务导航区 */
.nav-grid {
  display: grid; grid-template-columns: repeat(3, 1fr);
  background: #fff; padding: 16px 0 12px; margin-top: 12px;
}
.nav-item {
  display: flex; flex-direction: column; align-items: center;
  gap: 6px; padding: 10px 0; cursor: pointer;
}
.nav-icon { font-size: 28px; }
.nav-item span { font-size: 12px; color: #333; }

/* 7. 喜悦喜阅板块（双轮播区） */
.content-section {
  padding: 12px 16px; background: #fff; margin-top: 12px;
}
.sub-section { margin-bottom: 12px; }
.sub-section:last-child { margin-bottom: 0; }
.sub-section-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 8px;
}
.sub-section-title { font-size: 14px; font-weight: 700; color: #333; }
.sub-section-more { font-size: 11px; color: #e85d75; cursor: pointer; }
.sub-swipe { height: 110px; }
.sub-card { padding: 0 2px; }
.card-cover {
  position: relative; border-radius: 8px; overflow: hidden;
  background: #f0e8e5; height: 80px;
}
.card-cover img { width: 100%; height: 100%; object-fit: cover; }
.card-tag {
  position: absolute; bottom: 4px; left: 6px;
  background: rgba(232,93,117,0.85); color: #fff;
  font-size: 10px; padding: 2px 6px; border-radius: 8px;
}
.card-title {
  font-size: 12px; color: #333; margin-top: 6px;
  line-height: 1.3; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap;
}
.card-grid { display: none; /* 旧布局隐藏 */ }

/* 8. 喜庆日历板块 */
.calendar-section {
  padding: 12px 16px; background: #fff; margin-top: 12px;
  padding-bottom: 80px;
}
.today-event {
  display: flex; align-items: center; gap: 10px;
  padding: 12px; background: #faf7f5; border-radius: 10px;
  cursor: pointer;
}
.event-date { font-size: 12px; color: #e85d75; white-space: nowrap; }
.event-name { flex: 1; font-size: 14px; color: #333; }
.event-remind {
  font-size: 12px; color: #e85d75; cursor: pointer;
  padding: 4px 10px; border: 1px solid #e85d75; border-radius: 12px;
}

/* 9. 底部导航栏 */
.bottom-nav {
  position: fixed; bottom: 0; left: 0; right: 0;
  display: flex; align-items: flex-end; justify-content: space-around;
  padding: 6px 0 12px; background: #fff;
  border-top: 1px solid #f0e8e5;
  z-index: 200;
}
.bottom-nav .nav-item {
  display: flex; flex-direction: column; align-items: center;
  gap: 2px; cursor: pointer; padding: 0 6px;
  min-width: 44px;
}
.bottom-nav .nav-item i, .bottom-nav .nav-item .van-icon { font-size: 18px !important; }
.bottom-nav .nav-item span { font-size: 9px; color: #999; }
.bottom-nav .nav-item-center { position: relative; }
.bottom-nav .nav-item-center .center-icon {
  width: 44px; height: 44px; border-radius: 50%;
  background: linear-gradient(135deg, #e85d75, #c92a42);
  color: #fff; font-size: 16px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
  position: relative; top: -16px;
  box-shadow: 0 4px 12px rgba(232,93,117,0.4);
}
.bottom-nav .nav-item-center span { color: #e85d75; font-weight: 600; }
</style>