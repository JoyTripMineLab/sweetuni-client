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
              </div>
              <div class="banner-right">{{ banner.emoji }}</div>
            </div>
            <!-- 右下角眼睛图标 -->
            <div class="banner-eye" @click.stop="goBannerDetail(banner)">
              <van-icon name="eye-o" size="18px" color="rgba(255,255,255,0.85)" />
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

    <!-- 7. 喜阅板块（左视频16:9 / 右双照片框） -->
    <div class="content-section">
      <!-- 左侧：Vlog视频区 16:9 -->
      <div class="content-video-side">
        <div class="sub-section-header">
          <span class="sub-section-title">喜阅</span>
          <div class="more-ellipsis" @click="$router.push('/works')">···</div>
        </div>
        <div class="video-wrapper">
          <van-swipe class="video-swipe" :autoplay="3000" :loop="true" indicator-color="#e85d75">
            <van-swipe-item v-for="v in videos" :key="v.id" @click="goWorkDetail(v)">
              <div class="video-card">
                <div class="video-cover">
                  <img :src="v.cover" :alt="v.title" />
                  <div class="play-icon">▶</div>
                  <div class="video-tag">{{ v.tag }}</div>
                </div>
                <div class="video-title">{{ v.title }}</div>
              </div>
            </van-swipe-item>
          </van-swipe>
        </div>
      </div>
      <!-- 右侧：上下两个照片框（婚纱照） -->
      <div class="content-photo-side">
        <div class="sub-section-header">
          <span class="sub-section-title">喜阅</span>
          <div class="more-ellipsis" @click="$router.push('/works')">···</div>
        </div>
        <div class="photo-stack">
          <van-swipe class="photo-swipe" :autoplay="4000" :loop="true" indicator-color="#e85d75">
            <van-swipe-item v-for="p in photos" :key="p.id" @click="goWorkDetail(p)">
              <div class="photo-card">
                <div class="photo-cover">
                  <img :src="p.cover" :alt="p.title" />
                  <div class="photo-tag">{{ p.tag }}</div>
                </div>
                <div class="photo-title">{{ p.title }}</div>
              </div>
            </van-swipe-item>
          </van-swipe>
        </div>
      </div>
    </div>

    <!-- 8. 喜庆日历板块 -->
    <div class="calendar-section">
      <div class="section-header">
        <div class="section-title">喜庆</div>
        <div class="more-ellipsis" @click="$router.push('/calendar')">···</div>
      </div>
      <div class="event-list">
        <div
          class="event-item"
          v-for="evt in eventList"
          :key="evt.id"
          @click="goEventDetail(evt)"
        >
          <div class="event-date">{{ evt.date }}</div>
          <div class="event-name">{{ evt.name }}</div>
          <div class="event-bell" @click.stop="toggleBell(evt)">
            <van-icon
              :name="evt.reminded ? 'bell' : 'bell'"
              :color="evt.reminded ? '#f5a623' : '#ccc'"
              size="16px"
            />
          </div>
        </div>
      </div>
      <div class="all-calendar-btn" @click="$router.push('/calendar')">
        全部日历
      </div>
    </div>

    <!-- 9. 底部导航栏 -->
    <div class="bottom-nav">
      <div class="nav-item" @click="$router.push('/')">
        <span class="nav-label">喜面</span>
      </div>
      <div class="nav-item" @click="$router.push('/market')">
        <span class="nav-label">喜铺</span>
      </div>
      <div class="nav-item-center" @click="$router.push('/personal')">
        <div class="center-hex">囍</div>
      </div>
      <div class="nav-item" @click="$router.push('/couple')">
        <span class="nav-label">喜事</span>
      </div>
      <div class="nav-item" @click="$router.push('/fortune')">
        <span class="nav-label">喜签</span>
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

    <!-- 底部公示区 -->
    <div class="footer-zone">
      <div class="footer-line">
        <span>运营主体：佯装秀设数字文创工作室</span>
        <span class="sep">|</span>
        <a href="https://520.baby" target="_blank">官网：520.baby</a>
        <span class="sep">|</span>
        <span>ICP备XXXXXXXX号</span>
      </div>
      <div class="footer-line">
        <a href="/#/guidance" target="_blank">指导单位：@南阳市委宣传部</a>
        <span class="sep">、</span>
        <a href="/#/guidance" target="_blank">@南阳市民政局</a>
        <span class="sep">|</span>
        <a href="/privacy">隐私政策</a>
        <span class="sep">|</span>
        <a href="/terms">用户协议</a>
        <span class="sep">|</span>
        <a href="/disclaimer">免责声明</a>
      </div>
      <div class="footer-line">
        <span>520世界告白日 · 申报主体：佯装秀设（南阳）数字文创工作室</span>
      </div>
    </div>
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

const isLoggedIn = ref(false)
const userInfo = ref({ nickname: '落子天地间', avatar: '' })
const defaultAvatar = 'https://via.placeholder.com/44/cccccc/999999?text=U'

const notices = ref([
  '🎉 南阳首届集体婚礼招募中，名额有限，先到先得！',
  '💝 520.baby 告白气球活动上线，表白神器限时领取！',
  '🏪 甜蜜集市新入驻品牌：锦绣嫁衣全场8折优惠！',
  '📅 情人节特别活动：全城为爱发声万人告白启动！'
])
const currentNoticeIndex = ref(0)
const currentNotice = computed(() => notices.value[currentNoticeIndex.value] || '')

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
  },
  {
    id: 4,
    title: '端午甜蜜告白夜',
    sub: '共度传统佳节，传递甜蜜心意',
    emoji: '🐉',
    bg: 'linear-gradient(135deg, #e85d75, #f5a623)',
    link: '/confession/dragon-boat'
  },
  {
    id: 5,
    title: '城市联动甜蜜计划',
    sub: '全城甜蜜联动，为爱加油',
    emoji: '💕',
    bg: 'linear-gradient(135deg, #c92a42, #e85d75)',
    link: '/confession/city-link'
  }
])

const videos = ref([
  {
    id: 1,
    title: '一场绝美婚礼的全程记录',
    cover: 'https://via.placeholder.com/320x180/e85d75/ffffff?text=Wedding+Vlog',
    tag: '婚礼Vlog'
  },
  {
    id: 2,
    title: '红衣新娘，美得不可方物',
    cover: 'https://via.placeholder.com/320x180/c92a42/ffffff?text=Dress+Vlog',
    tag: '婚纱Vlog'
  }
])

const photos = ref([
  {
    id: 3,
    title: '情侣日常甜蜜瞬间',
    cover: 'https://via.placeholder.com/160x100/f5a623/ffffff?text=Love',
    tag: '日常影像'
  },
  {
    id: 4,
    title: '婚礼纪实感人瞬间',
    cover: 'https://via.placeholder.com/160x100/8b1a2d/ffffff?text=Memory',
    tag: '婚礼纪实'
  },
  {
    id: 5,
    title: '婚纱照精选',
    cover: 'https://via.placeholder.com/160x100/e85d75/ffffff?text=Photo',
    tag: '婚纱照'
  },
  {
    id: 6,
    title: '婚礼花絮',
    cover: 'https://via.placeholder.com/160x100/c92a42/ffffff?text=Clip',
    tag: '婚礼花絮'
  }
])

const eventList = ref([
  { id: 1, date: '06-14', name: '南阳首届集体婚礼仪式', reminded: false },
  { id: 2, date: '06-21', name: '端午甜蜜告白夜', reminded: false }
])

const cityColumns = computed(() =>
  cities.value.map(c => ({ text: c.name, value: c.code }))
)

const onCityConfirm = ({ selectedOptions }) => {
  currentCity.value = { name: selectedOptions[0].text, code: selectedOptions[0].value }
  showCityPicker.value = false
  localStorage.setItem('city', JSON.stringify(currentCity.value))
}

const goNoticeDetail = () => showToast('公告详情页开发中')
const goBannerDetail = (banner) => showToast(banner.title)
const goWorkDetail = (work) => showToast('作品详情页开发中')
const goEventDetail = (evt) => showToast(evt.name + ' 详情页开发中')

const toggleBell = (evt) => {
  evt.reminded = !evt.reminded
  if (evt.reminded) {
    // 尝试调用系统日历（Web Calendar API / intent URL）
    try {
      const dateStr = '2026-' + evt.date.replace('-', '') // 格式化为 YYYY-MM-DD
      // Android: intent to calendar
      const androidUrl = `content://com.android.calendar/time/${dateStr}`
      // iOS: webcal / calendar URL
      const iosUrl = `webcal://520.baby/api/calendar/add?title=${encodeURIComponent(evt.name)}&date=${dateStr}&notes=${encodeURIComponent('520甜蜜联盟活动提醒')}`
      // 通用方案：尝试通过浏览器日历API
      if (navigator.calendar && navigator.calendar.createEvent) {
        navigator.calendar.createEvent({
          title: evt.name,
          startDate: new Date(dateStr),
          endDate: new Date(dateStr),
          notes: '520甜蜜联盟活动提醒'
        })
      } else {
        // 降级：使用 Google Calendar URL
        const gcUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(evt.name)}&dates=${dateStr.replace('-', '')}/${dateStr.replace('-', '')}&details=${encodeURIComponent('520甜蜜联盟活动提醒')}`
        window.open(gcUrl, '_blank')
      }
    } catch (e) {
      // fallback
      const gcUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(evt.name)}&dates=${new Date().getFullYear()}${evt.date.replace('-', '')}/${new Date().getFullYear()}${evt.date.replace('-', '')}&details=${encodeURIComponent('520甜蜜联盟活动提醒')}`
      window.open(gcUrl, '_blank')
    }
    showToast('已设置活动提醒')
  } else {
    showToast('已取消提醒')
  }
}

onMounted(async () => {
  const cached = localStorage.getItem('city')
  if (cached) currentCity.value = JSON.parse(cached)
  try {
    const res = await getCities()
    cities.value = res.data
  } catch (e) {}

  setInterval(() => {
    currentNoticeIndex.value = (currentNoticeIndex.value + 1) % notices.value.length
  }, 4000)
})
</script>

<style scoped>
.home { background: #faf7f5; min-height: 100vh; padding-bottom: 90px; }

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
  position: relative;
}
.banner-content {
  display: flex; align-items: center; justify-content: space-between;
  width: 100%;
}
.banner-left { display: flex; flex-direction: column; gap: 8px; }
.banner-title { font-size: 20px; font-weight: 800; }
.banner-sub { font-size: 13px; opacity: 0.9; }
.banner-right { font-size: 64px; opacity: 0.8; }
.banner-eye {
  position: absolute; bottom: 12px; right: 16px;
  cursor: pointer; z-index: 10;
}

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

/* 7. 喜阅板块（左视频16:9 / 右双照片框） */
.content-section {
  display: flex; gap: 10px;
  padding: 12px 16px; background: #fff; margin-top: 12px;
}
.content-video-side { flex: 1.4; display: flex; flex-direction: column; }
.content-photo-side { flex: 1; display: flex; flex-direction: column; }
.sub-section-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 8px;
}
.sub-section-title { font-size: 12px; font-weight: 700; color: #333; }
.more-ellipsis { font-size: 8px; color: #ccc; letter-spacing: 1px; cursor: pointer; }

/* 视频区 */
.video-wrapper { flex: 1; }
.video-swipe { height: 100%; }
.video-card { padding: 0 2px; }
.video-cover {
  position: relative; border-radius: 8px; overflow: hidden;
  background: #f0e8e5; aspect-ratio: 16/9; height: auto;
}
.video-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.play-icon {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  width: 36px; height: 36px; border-radius: 50%;
  background: rgba(232,93,117,0.85); color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; line-height: 36px; text-align: center;
}
.video-tag {
  position: absolute; bottom: 6px; left: 8px;
  background: rgba(232,93,117,0.85); color: #fff;
  font-size: 10px; padding: 2px 8px; border-radius: 8px;
}
.video-title {
  font-size: 12px; color: #333; margin-top: 8px;
  line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

/* 照片区 */
.photo-stack { flex: 1; display: flex; flex-direction: column; }
.photo-swipe { height: 100%; }
.photo-card { padding: 0 2px; }
.photo-cover {
  position: relative; border-radius: 8px; overflow: hidden;
  background: #f0e8e5; height: 75px;
}
.photo-cover img { width: 100%; height: 100%; object-fit: cover; }
.photo-tag {
  position: absolute; bottom: 4px; left: 6px;
  background: rgba(232,93,117,0.85); color: #fff;
  font-size: 10px; padding: 2px 6px; border-radius: 8px;
}
.photo-title {
  font-size: 11px; color: #333; margin-top: 6px;
  line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

/* 旧样式隐藏 */
.sub-swipe, .sub-card, .card-cover, .card-tag, .card-title { display: none; }

/* 8. 喜庆日历板块 */
.calendar-section {
  padding: 12px 16px; background: #fff; margin-top: 12px;
  padding-bottom: 70px;
}
.section-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 10px;
}
.section-title { font-size: 14px; font-weight: 700; color: #333; }
.event-list { display: flex; flex-direction: column; gap: 6px; }
.event-item {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 0; cursor: pointer;
  border-bottom: 1px solid #f5f0ee;
}
.event-item:last-child { border-bottom: none; }
.event-date { font-size: 12px; color: #e85d75; white-space: nowrap; min-width: 40px; }
.event-name { flex: 1; font-size: 13px; color: #333; }
.event-bell { cursor: pointer; padding: 4px; }
.all-calendar-btn {
  margin-top: 10px; text-align: center;
  font-size: 12px; color: #e85d75; cursor: pointer;
  padding: 8px 0; border-top: 1px solid #f0e8e5;
}

/* 9. 底部导航栏 */
.bottom-nav {
  position: fixed; bottom: 0; left: 0; right: 0;
  display: flex; align-items: flex-start; justify-content: space-around;
  height: 48px; background: #fff;
  border-top: 1px solid #f0e8e5;
  z-index: 200;
}
.bottom-nav .nav-item {
  display: flex; align-items: center; justify-content: center;
  flex: 1; height: 100%; cursor: pointer;
}
.nav-label { font-size: 11px; color: #999; white-space: nowrap; }
.nav-item-center {
  display: flex; align-items: flex-start; justify-content: center;
  flex: 1; height: 100%;
}
.center-hex {
  width: 48px; height: 48px;
  background: linear-gradient(135deg, #e85d75, #c92a42);
  color: #fff; font-size: 16px; font-weight: 900;
  display: flex; align-items: center; justify-content: center;
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
  position: relative; top: -24px;
  box-shadow: 0 4px 12px rgba(232,93,117,0.35);
}

/* 10. 底部公示区 */
.footer-zone {
  padding: 12px 16px 16px;
  background: #faf7f5;
  text-align: center;
}
.footer-line {
  font-size: 10px;
  color: #bbb;
  line-height: 1.8;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 4px;
}
.footer-line a { color: #bbb; text-decoration: none; }
.footer-line a:hover { color: #e85d75; }
.sep { color: #ddd; }
</style>