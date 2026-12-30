<!--
  PersonalCenter.vue · 个人主页 (沐燊 7/13 P3 重写)
  复刻挑喜服 4 容器 + 3D + 滚动联动 范式
  Banner / 双卡 / Toolbar / Tabs / 单套瀑布流容器(3 tab 切换渲染)
  缺口选择:1=a 2=c 3=d 4=a  ·  沐燊 11:37 3A 拍板
-->
<template>
  <div class="personal-center-page">

    <!-- ========== Container 1: Top Nav + Banner (Fixed Layer, 底层) ========== -->
    <div id="pc-banner-container">
      <!-- Banner 6 张轮播 -->
      <div id="pc-banner-bg" ref="bannerBgRef">
        <div
          v-for="(b, idx) in bannerPhotos"
          :key="idx"
          class="pc-banner-slide"
          :class="{ active: currentBanner === idx, editable: !PLATFORM_PROMO_SLOTS.includes(idx) }"
          :style="{ backgroundImage: `url(${b})` }"
          @click="onBannerSlideClick(idx)"
        ></div>
      </div>

      <!-- 轮播指示点 -->
      <div class="pc-banner-dots">
        <span
          v-for="(_, idx) in bannerPhotos"
          :key="idx"
          class="pc-banner-dot"
          :class="{ active: currentBanner === idx }"
        ></span>
      </div>

      <!-- 渐变 mask -->
      <div id="pc-banner-mask"></div>

      <!-- 顶部 nav -->
      <div id="pc-top-nav">
        <button id="pc-back-btn" @click="goBack">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <div id="pc-nav-title">{{ navTitle }}</div>
        <button id="pc-hamburger-btn" @click.stop="showMenu = true" aria-label="更多">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22">
            <line x1="4" y1="7" x2="20" y2="7"/>
            <line x1="4" y1="12" x2="20" y2="12"/>
            <line x1="4" y1="17" x2="20" y2="17"/>
          </svg>
        </button>
      </div>

      <!-- Banner 点击上传(7/18 沐燊:并入汉堡菜单) -->
      <input
        ref="bannerFileInputRef"
        type="file"
        accept="image/*"
        multiple
        style="display:none"
        @change="onBannerFileChange"
      />

      <!-- Banner 上的 Hero 区 -->
      <div class="pc-banner-hero">
        <div class="pc-avatar-wrap" @click="onClickMyAvatar">
          <div class="pc-avatar-img" :style="myAvatarStyle">
            <span v-if="!myAvatarUrl" class="pc-avatar-initial">{{ userInitial }}</span>
          </div>
        </div>
        <div class="pc-name-bio">
          <div class="pc-nickname">{{ userInfo.nickname || '我的主页' }}</div>
          <div class="pc-bio">{{ userInfo.bio || '记录我的甜蜜时刻' }}</div>
        </div>
        <div class="pc-stats-row">
          <div class="pc-stat-item">
            <span class="pc-stat-num">{{ stats.joyCount }}</span>
            <span class="pc-stat-label">喜事</span>
          </div>
          <div class="pc-stat-divider"></div>
          <div class="pc-stat-item">
            <span class="pc-stat-num">{{ stats.albumCount }}</span>
            <span class="pc-stat-label">相册</span>
          </div>
          <div class="pc-stat-divider"></div>
          <div class="pc-stat-item">
            <span class="pc-stat-num">{{ stats.favCount }}</span>
            <span class="pc-stat-label">收藏</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== Container 1.5: 双卡 (Banner 下方 · 镜像) ========== -->
    <input
      ref="cardFileInputRef"
      type="file"
      accept="image/*"
      style="display:none"
      @change="onCardAvatarChange"
    />
    <div id="pc-cards-row">
      <div class="pc-card pc-card-left" @click="onClickLeftCard">
        <div class="pc-card-avatar" :style="leftAvatarStyle">
          <span v-if="!leftAvatarUrl" class="pc-card-initial">{{ leftInitial }}</span>
        </div>
        <div class="pc-card-name" @click.stop="onEditLeftName">{{ leftCard.name || '+ 邀请 TA' }}</div>
      </div>
      <div class="pc-card pc-card-right" @click="onClickRightCard">
        <div class="pc-card-name" @click.stop="onEditRightName">{{ rightCard.name || '+ 添加 TA' }}</div>
        <div class="pc-card-avatar" :style="rightAvatarStyle">
          <span v-if="!rightAvatarUrl" class="pc-card-initial">{{ rightInitial }}</span>
        </div>
      </div>
    </div>

    <!-- ========== Container 2: Toolbar (Fixed Layer) ========== -->
    <div id="pc-toolbar-container">
      <button class="pc-tb-btn" @click="onCollectPage">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
        <span>收藏</span>
      </button>
      <button v-if="mode === 'self'" class="pc-tb-btn" @click="onWish">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <span>心愿</span>
      </button>
      <button class="pc-tb-btn" @click="onPublish">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        <span>发布</span>
      </button>
      <button class="pc-tb-btn" @click="onSearch">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <span>搜索</span>
      </button>
    </div>

    <!-- ========== Container 3: Tabs (Sticky inside scroll-container) ========== -->
    <div id="pc-scroll-container" ref="scrollContainerRef" @scroll="onScroll">
      <div id="pc-scroll-spacer"></div>

      <div id="pc-tabs-container" :class="{ sticky: isSticky }">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="pc-tab-item"
          :class="{ active: currentTab === tab.key }"
          @click="switchTab(tab.key)"
        >{{ tab.label }}</button>
      </div>

      <!-- Container 4: Waterfall (3 tab 切换渲染) -->
      <!-- 模式 1: 我的相册 (挑喜服瀑布流 · 5 高度轮转 · 纯图) -->
      <div v-if="currentTab === 'album'" id="pc-waterfall-grid">
        <div
          v-for="(item, idx) in albumItems"
          :key="item.id"
          class="pc-wf-card"
          :style="{ height: cardHeight(idx) + 'px' }"
          @click="onAlbumCardClick(item)"
        >
          <img v-if="item.image" :src="item.image" class="pc-wf-img" alt="作品图片" />
          <div v-else class="pc-wf-placeholder">
            <span class="pc-wf-emoji">{{ albumEmoji(idx) }}</span>
          </div>
        </div>
        <div v-if="!loading && albumItems.length === 0" class="pc-empty">
          <div class="pc-empty-icon">📷</div>
          <div class="pc-empty-text">还没有上传相册照片</div>
          <button class="pc-empty-btn" @click="onPublish">上传第一张</button>
        </div>
      </div>

      <!-- 模式 2: 我的喜事 (甜蜜集市瀑布流卡片 · 图文/纯文字) -->
      <div v-else-if="currentTab === 'joy'" id="pc-joy-list">
        <div v-for="item in joyItems" :key="item.id" class="pc-joy-card" @click="onJoyCardClick(item)">
          <img v-if="item.cover" :src="item.cover" class="pc-joy-img" alt="喜事封面图" />
          <div v-else class="pc-joy-text-only">
            <div class="pc-joy-quote">"</div>
            <div class="pc-joy-text-content">{{ item.content || item.title }}</div>
          </div>
          <div v-if="item.title || item.summary" class="pc-joy-info">
            <div v-if="item.title" class="pc-joy-title">{{ item.title }}</div>
            <div v-if="item.summary" class="pc-joy-summary">{{ item.summary }}</div>
            <div v-if="item.tag" class="pc-joy-meta">
              <span class="pc-joy-tag">{{ item.tag }}</span>
              <span class="pc-joy-date">{{ item.published_at || '刚刚' }}</span>
            </div>
          </div>
        </div>
        <div v-if="!loading && joyItems.length === 0" class="pc-empty">
          <div class="pc-empty-icon">🎉</div>
          <div class="pc-empty-text">还没有发布喜事</div>
          <button class="pc-empty-btn" @click="onPublish">发布第一件</button>
        </div>
      </div>

      <!-- (模式 3 'fav' 沐燊 7/19 拍板:从瀑布流中移除,挪进汉堡菜单 · 见 showFavDrawer) -->

      <div v-if="loading" class="pc-load-more">
        <van-loading type="spinner" size="20px" />
      </div>
    </div>

    <!-- ========== 发布弹窗 ========== -->
    <van-popup v-model:show="showPublish" position="bottom" round :style="{ height: '70vh' }">
      <div class="pc-publish-panel">
        <div class="pc-publish-header">
          <button class="pc-publish-cancel" @click="showPublish = false">取消</button>
          <div class="pc-publish-title">发布到主页</div>
          <button class="pc-publish-ok" :disabled="!canPublish" @click="onSubmitPublish">发布</button>
        </div>
        <van-field
          v-model="publishForm.title"
          label="标题"
          placeholder="选填 · 给你的内容起个名"
          maxlength="60"
          show-word-limit
        />
        <van-field
          v-model="publishForm.content"
          label="正文"
          type="textarea"
          placeholder="分享你的故事 · 最多 500 字"
          rows="4"
          autosize
          maxlength="500"
          show-word-limit
        />
        <div class="pc-publish-upload">
          <input
            ref="fileInputRef"
            type="file"
            multiple
            accept="image/*"
            @change="onFileSelected"
            style="display:none"
          />
          <button class="pc-upload-btn" @click="onPickImage">
            <span class="pc-upload-plus">+</span>
            <span>添加图片</span>
          </button>
          <span class="pc-upload-hint">最多 100 张 · 已选 {{ publishForm.images.length }}</span>
        </div>
        <div v-if="publishForm.images.length" class="pc-publish-preview">
          <div v-for="(img, idx) in publishForm.images" :key="idx" class="pc-publish-thumb-wrap">
            <img :src="img" class="pc-publish-thumb" alt="发布图片" />
            <button class="pc-publish-thumb-del" aria-label="删除图片" @click="publishForm.images.splice(idx, 1)">×</button>
          </div>
        </div>
        <div class="pc-publish-hint">
          💡 系统自动判断存储位置:<br>
          · 仅图片 → <b>我的相册</b><br>
          · 图片+文字 / 仅纯文字 → <b>我的喜事</b>
        </div>
      </div>
    </van-popup>

    <!-- ========== 改名弹窗 ========== -->
    <van-popup
      v-model:show="showNameDialog"
      round
      position="center"
      :style="{ width: '80%', maxWidth: '320px' }"
    >
      <div class="pc-name-dialog">
        <div class="pc-name-title">修改名称</div>
        <input
          v-model="nameForm.name"
          maxlength="3"
          placeholder="最多 3 个字"
          class="pc-name-input"
          @input="onNameInput"
        />
        <div class="pc-name-counter">{{ nameForm.name.length }} / 3</div>
        <div class="pc-name-actions">
          <button class="pc-name-cancel" @click="showNameDialog = false">取消</button>
          <button class="pc-name-ok" @click="onNameDialogConfirm">确定</button>
        </div>
      </div>
    </van-popup>

    <!-- ========== 汉堡菜单(沐煪 7/18 · 替代 share-btn + upload-btn) ========== -->
    <van-popup
      v-model:show="showMenu"
      position="top"
      :lock-scroll="false"
      :style="{
        top: '52px',
        right: '12px',
        left: 'auto',
        width: '180px',
        borderRadius: '12px',
        padding: '6px 0',
        background: 'rgba(255, 255, 255, 0.98)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
      }"
    >
      <button class="pc-menu-item" @click="onMenuSelect('upload')">
        <span class="pc-menu-icon">📷</span>
        <span class="pc-menu-label">更换封面</span>
        <span class="pc-menu-subname">最多 4 张</span>
      </button>
      <button class="pc-menu-item" @click="onMenuSelect('share')">
        <span class="pc-menu-icon">🔗</span>
        <span class="pc-menu-label">分享主页</span>
      </button>
      <button v-if="mode === 'self'" class="pc-menu-item" @click="onMenuSelect('posts')">
        <span class="pc-menu-icon">📮</span>
        <span class="pc-menu-label">我的发布</span>
      </button>
      <button v-if="mode === 'self'" class="pc-menu-item" @click="onMenuSelect('fav')">
        <span class="pc-menu-icon">⭐</span>
        <span class="pc-menu-label">我的收藏</span>
      </button>
      <button v-if="mode === 'self'" class="pc-menu-item" @click="onMenuSelect('login')">
        <span class="pc-menu-icon">🔐</span>
        <span class="pc-menu-label">登录</span>
      </button>
      <button class="pc-menu-item" @click="onMenuSelect('settings')">
        <span class="pc-menu-icon">⚙️</span>
        <span class="pc-menu-label">个人设置</span>
      </button>
    </van-popup>

    <!-- ========== 我的收藏抽屉(沐燊 7/19 从瀑布流迁出 · 按需懒加载) ========== -->
    <van-popup v-model:show="showFavDrawer" position="bottom" round :style="{ height: '70vh' }">
      <div class="pc-fav-drawer-header">
        <span class="pc-fav-drawer-title">⭐ 我的收藏</span>
        <button class="pc-fav-drawer-close" @click="showFavDrawer = false">关闭</button>
      </div>
      <div id="pc-fav-list">
        <div v-for="item in favItems" :key="item.id" class="pc-fav-card" @click="onFavCardClick(item)">
          <div class="pc-fav-cover">{{ item.cover || '✨' }}</div>
          <div class="pc-fav-info">
            <div class="pc-fav-title">
              <span v-if="item.hot" class="pc-fav-hot-dot">🔥</span>
              {{ item.title }}
            </div>
            <div v-if="item.summary" class="pc-fav-summary">{{ item.summary }}</div>
            <div class="pc-fav-meta">
              <span class="pc-fav-tag">{{ item.tag || '收藏' }}</span>
              <span>{{ item.published_at || '刚刚' }}</span>
            </div>
          </div>
        </div>
        <div v-if="!loading && favItems.length === 0" class="pc-empty">
          <div class="pc-empty-icon">⭐</div>
          <div class="pc-empty-text">还没有收藏</div>
          <button class="pc-empty-btn" @click="$router.push('/feed')">去逛逛</button>
        </div>
      </div>
    </van-popup>

    <!-- ========== 登录弹窗 ========== -->
    <LoginDialog v-model:show="showLogin" @success="onLoginSuccess" />

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showSuccessToast, showLoadingToast, closeToast, showConfirmDialog } from 'vant'

import { safeBack } from '../utils/safeStorage'
import LoginDialog from '../components/LoginDialog.vue'

const route = useRoute()
const router = useRouter()

// ─── Mode & Title ───
// /personal = self(自看) / /profile/:id = visit(他看)
const mode = computed(() => route.path.startsWith('/personal') ? 'self' : 'visit')
const visitUserId = computed(() => mode.value === 'visit' ? route.params.id : null)
const navTitle = computed(() => {
  if (mode.value === 'self') return '我的主页'
  return userInfo.value.nickname ? `${userInfo.value.nickname} 的主页` : '个人主页'
})

// ─── 用户信息 ───
const userInfo = ref({
  nickname: '',
  phone: '',
  avatar_url: '',
  bio: '',
  joycoin_balance: 0,
  rose_balance: 0,
})
const userInitial = computed(() => (userInfo.value.nickname || '我').charAt(0))

// ─── 4 容器尺寸常量 (沐燊 12:42:跟挑喜服精确对齐) ───
const BANNER_H = 274.67   // 7/10 06:39 dp: 274.67 (对齐挑喜服 banner)
const TOOLBAR_H = 56
const CARDS_H = 80        // 双卡区 80 (在 banner 下方,fixed top:274.67)
const SPACER_H = BANNER_H + CARDS_H + TOOLBAR_H  // 410.67 让 scroll-container 内容在所有 fixed 层之后才开始

// ─── Banner ───
const bannerPhotos = ref([])
const currentBanner = ref(0)
let bannerTimer = null

const defaultBannerGradients = [
  'linear-gradient(135deg, #FFB6C1 0%, #FF8C94 50%, #E85D75 100%)',
  'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF6347 100%)',
  'linear-gradient(135deg, #98D8C8 0%, #6FB3A8 50%, #4A9D8E 100%)',
  'linear-gradient(135deg, #FFB997 0%, #F67E7D 50%, #843B62 100%)',
  'linear-gradient(135deg, #B5EAD7 0%, #C7CEEA 50%, #FFDAC1 100%)',
  'linear-gradient(135deg, #F8B195 0%, #F67280 50%, #C06C84 100%)',
]
const bannerEmojis = ['🌸', '🎀', '💐', '🌹', '💖', '💒']

// 沐燊 7/18 09:21 拍板:平台活动推送图占第 3(索引2)与第 6(索引5)位,用户上传不覆盖
// localStorage 只存 4 张用户图(对应 EDITABLE_SLOTS),protected slot 永远从 PLATFORM_PROMO_BANNERS 读
const PLATFORM_PROMO_SLOTS = [2, 5]
const EDITABLE_SLOTS = [0, 1, 3, 4]
// 占位渐变(沐燊后续提供真图后替换)
const PLATFORM_PROMO_BANNERS = {
  2: 'linear-gradient(135deg, #FFE4B5 0%, #FFB347 50%, #FF8C42 100%)',  // 平台活动位 1(索引2)
  5: 'linear-gradient(135deg, #E8D5F2 0%, #C39BD3 50%, #9162E4 100%)',  // 平台活动位 2(索引5)
}

function startBannerCarousel() {
  if (bannerTimer) clearInterval(bannerTimer)
  bannerTimer = setInterval(() => {
    currentBanner.value = (currentBanner.value + 1) % bannerPhotos.value.length
  }, 5000)
}
function stopBannerCarousel() {
  if (bannerTimer) { clearInterval(bannerTimer); bannerTimer = null }
}

// ─── 双卡(左右镜像)───
const leftCard = ref({ name: '', avatar: '' })
const rightCard = ref({ name: '', avatar: '' })
const leftAvatarUrl = computed(() => leftCard.value.avatar)
const rightAvatarUrl = computed(() => rightCard.value.avatar)
const leftInitial = computed(() => (leftCard.value.name || '+').charAt(0))
const rightInitial = computed(() => (rightCard.value.name || '+').charAt(0))

const leftAvatarStyle = computed(() => leftAvatarUrl.value ? { backgroundImage: `url(${leftAvatarUrl.value})` } : {})
const rightAvatarStyle = computed(() => rightAvatarUrl.value ? { backgroundImage: `url(${rightAvatarUrl.value})` } : {})

// 我的头像 (Banner hero)
const myAvatarUrl = computed(() => userInfo.value.avatar_url)
const myAvatarStyle = computed(() => myAvatarUrl.value ? { backgroundImage: `url(${myAvatarUrl.value})` } : {})

// ─── 统计 ───
const stats = reactive({ joyCount: 0, albumCount: 0, favCount: 0 })

// ─── Tabs ───
const tabs = [
  { key: 'album', label: '我的相册' },
  { key: 'joy',   label: '我的喜事' },
  // 'fav' 7/19 沐燊拍板迁出瀑布流(收纳到汉堡菜单 · 抽屉形态)
] 
const currentTab = ref('album')
const isSticky = ref(false)

// ─── Waterfall 数据 ───
const albumItems = ref([])
const joyItems = ref([])
const favItems = ref([])
const loading = ref(false)

// ─── Sticky / 3D scroll 联动 (沐燊 12:42:跟挑喜服精确对齐) ───
const scrollContainerRef = ref(null)
const bannerBgRef = ref(null)

function onScroll() {
  if (!scrollContainerRef.value) return
  const st = scrollContainerRef.value.scrollTop

  // Sticky shadow 触发
  isSticky.value = st >= SPACER_H

  // 3D translateZ 深度推进 (跟挑喜服精确一致:20→45 + scale 0.987)
  const scrollProgress = Math.min(st / SPACER_H, 1)
  if (st >= SPACER_H) {
    // 吸顶后:重置为基础 Z,保持稳定
    scrollContainerRef.value.style.transform = 'translateZ(20px) scale(0.987)'
  } else {
    // 滚动中:translateZ 从 20 涨到 45,scale 补偿 perspective
    const zBase = 20
    const zRange = 25    // 跟挑喜服一致 (原 40)
    const zVal = zBase + scrollProgress * zRange
    const scaleVal = 1 - (zVal / 1500)  // 跟挑喜服一致 (原 800)
    scrollContainerRef.value.style.transform = `translateZ(${zVal}px) scale(${scaleVal})`
  }

  // Banner 渐变 dim (跟挑喜服精确一致:1→0.5)
  if (bannerBgRef.value) {
    bannerBgRef.value.style.opacity = 1 - scrollProgress * 0.5
  }
}

// ─── 5 高度算法(挑喜服复用)───
function cardHeight(idx) {
  const arr = [123, 157, 208, 229, 252]
  return arr[idx % arr.length]
}
function albumEmoji(idx) {
  const arr = ['🌸', '💐', '🎀', '💖', '🌹', '💒', '🍰', '✨']
  return arr[idx % arr.length]
}

// ─── Tab 切换 ───
function switchTab(key) {
  if (currentTab.value === key) return
  currentTab.value = key
  if (scrollContainerRef.value) scrollContainerRef.value.scrollTop = 0
  loadTabContent()
}

// ─── 数据加载 ───
async function loadUserInfo() {
  const token = localStorage.getItem('user_token')
  if (!token) {
    // self mode 无 token 时跳 LoginDialog
    if (mode.value === 'self') {
      showLogin.value = true
    }
    return
  }
  try {
    const res = await fetch('/api/users/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
    const json = await res.json()
    if (json.code === 0 && json.data) {
      Object.assign(userInfo.value, json.data)
      stats.joyCount = 12
      stats.albumCount = albumItems.value.length
      stats.favCount = 8
    }
  } catch (e) {
    // mock fallback
    userInfo.value.nickname = '沐燊'
    userInfo.value.bio = '记录甜蜜时刻'
  }
}

function loadBannerPhotos() {
  const userId = mode.value === 'self' ? 'self' : visitUserId.value
  const saved = JSON.parse(localStorage.getItem(`pc_banner_${userId}`) || '[]')
  // 重建完整 banner:editable slot 用用户图,protected slot 永远从 PLATFORM_PROMO_BANNERS 读
  const cur = new Array(6)
  for (let i = 0; i < 6; i++) {
    cur[i] = PLATFORM_PROMO_SLOTS.includes(i)
      ? PLATFORM_PROMO_BANNERS[i]
      : defaultBannerGradients[i]
  }
  // 从 saved(长度 ≤ 4)取用户图填到 EDITABLE_SLOTS(0,1,3,4)
  // 兼容旧数据:saved.length === 6 里 protected slot 也可能是 user 图,迁移时只取 editable 位
  const safeSaved = saved.length === 6
    ? saved.filter((_, i) => !PLATFORM_PROMO_SLOTS.includes(i))
    : saved
  for (let i = 0; i < safeSaved.length && i < EDITABLE_SLOTS.length; i++) {
    cur[EDITABLE_SLOTS[i]] = safeSaved[i]
  }
  bannerPhotos.value = cur
  // 把"过滤后"的 4 张存回(避免下次又走 6 长度路径)
  if (saved.length === 0) {
    // 第一次访问,记录默认 4 张,方便下次增量
    const defaults = EDITABLE_SLOTS.map((_, i) => cur[EDITABLE_SLOTS[i]])
    localStorage.setItem(`pc_banner_${userId}`, JSON.stringify(defaults))
  } else {
    const userBanners = EDITABLE_SLOTS.map((_, i) => cur[EDITABLE_SLOTS[i]])
    localStorage.setItem(`pc_banner_${userId}`, JSON.stringify(userBanners))
  }
}

function loadCards() {
  const userId = mode.value === 'self' ? 'self' : visitUserId.value
  const left = JSON.parse(localStorage.getItem(`pc_card_${userId}_left`) || '{}')
  const right = JSON.parse(localStorage.getItem(`pc_card_${userId}_right`) || '{}')
  leftCard.value = left.name ? left : { name: '本人', avatar: '' }
  rightCard.value = right.name ? right : { name: '伴侣', avatar: '' }
}

async function loadTabContent() {
  loading.value = true
  // 模拟数据加载 (后续接 API)
  setTimeout(() => {
    if (currentTab.value === 'album') {
      albumItems.value = Array.from({ length: 12 }, (_, i) => ({
        id: `a-${i}`,
        image: '',
        title: `我的相册 ${i + 1}`,
      }))
    } else if (currentTab.value === 'joy') {
      joyItems.value = [
        { id: 'j-1', cover: '', title: '我们结婚啦 6/18', summary: '从校服到婚纱,十年之约终于兑现。', tag: '婚礼', published_at: '06/18', hot: true },
        { id: 'j-2', cover: '', title: '', summary: '今天他说:你在我心里永远是少女。', tag: '告白', published_at: '06/15' },
        { id: 'j-3', cover: '', title: '三周年纪念', summary: '一起走过的第三个年头。', tag: '纪念日', published_at: '06/10' },
      ]
    }
    loading.value = false
  }, 300)
}

// 'fav' 7/19 沐燊拍板迁出瀑布流,改用懒加载函数 loadFavContent()
async function loadFavContent() {
  loading.value = true
  await new Promise(r => setTimeout(r, 200))
  favItems.value = [
    { id: 'f-1', cover: '💒', title: '520 世界告白日 · 南阳集体婚礼仪式圆满礼成', summary: '50 对新人在南阳府衙共结连理,三书六礼、明制汉婚全程还原。', tag: '集体婚礼', published_at: '05/20', hot: true },
    { id: 'f-2', cover: '👘', title: '「凤冠霞帔 · 三书六礼」现代传承指南', summary: '传统婚俗不是博物馆陈列,而是可以过日子的仪式。', tag: '传统喜事', published_at: '06/08' },
    { id: 'f-3', cover: '🏪', title: '甜蜜联盟商家入驻指南:3 步开店', summary: '南阳、深圳、郑州已开通入驻通道。最快当天通过。', tag: '商家必读', published_at: '06/15' },
  ]
  loading.value = false
}

// ─── Banner 换图 ───
const bannerFileInputRef = ref(null)
function onUploadBanner() {
  bannerFileInputRef.value?.click()
}

// ─── 汉堡菜单(沐燊 7/18 拍板) ───
const showMenu = ref(false)
const showFavDrawer = ref(false)
function onMenuSelect(action) {
  showMenu.value = false
  if (action === 'upload') {
    // 调原 bannerFileInputRef.click()(保持 file input 逻辑不变)
    setTimeout(() => onUploadBanner(), 50)
  } else if (action === 'share') {
    onShare()
  } else if (action === 'posts') {
    // 2026-12-17 沐燊：我的发布移到我的主页（汉堡菜单入口）
    router.push('/my-posts')
  } else if (action === 'fav') {
    // 我的收藏抽屉(沐燊 7/19 拍板:从瀑布流迁出,按需懒加载)
    showFavDrawer.value = true
    if (favItems.value.length === 0) loadFavContent()
  } else if (action === 'login') {
    // 登录入口(沐燊 7/19：从标签栏并入汉堡菜单)
    showLogin.value = true
  } else if (action === 'settings') {
    // 个人设置(沐燊 7/18 08:55 提出入口,本页跳"设置"页面,待以后路由)
    showToast('个人设置(开发中)')
  }
}
// 沐煪 7/18 09:34:图片读为 dataURL 后 resize 到 1280px + JPEG 85%(防 localStorage 爆 + 错分读取/存储错误)
function readAndResize(file, maxSize = 1280, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        let { width, height } = img
        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        canvas.getContext('2d').drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = () => reject(new Error(`图片解码失败:${file.name}`))
      img.src = e.target.result
    }
    reader.onerror = () => reject(new Error(`文件读取失败:${file.name}`))
    reader.readAsDataURL(file)
  })
}

// 沐煪 7/18 09:35:点击 banner 单张图触发单张替换
const bannerEditSlot = ref(null)  // null = 批量模式(汉堡菜单),数字 = 单 slot 模式
function onBannerSlideClick(idx) {
  if (PLATFORM_PROMO_SLOTS.includes(idx)) {
    showToast('此位置是平台活动推送,不可替换')
    return
  }
  bannerEditSlot.value = idx
  setTimeout(() => bannerFileInputRef.value?.click(), 50)
}

function onBannerFileChange(e) {
  const files = Array.from(e.target.files || [])
  if (files.length === 0) return

  const isSingleMode = bannerEditSlot.value !== null

  // 模式校验
  if (isSingleMode) {
    if (files.length > 1) {
      showToast('单张模式,请只选 1 张')
      e.target.value = ''
      return
    }
  } else {
    if (files.length > 4) {
      showToast('最多 4 张,后 2 位是平台活动推送')
      e.target.value = ''
      return
    }
  }

  // 单张 ≤ 10MB(原始大小限制,resize 后实际 ~200KB/张)
  const oversized = files.find(f => f.size > 10 * 1024 * 1024)
  if (oversized) {
    showToast(`单张不能超 10MB:${oversized.name}`)
    e.target.value = ''
    return
  }

  Promise.all(files.map(readAndResize)).then(dataUrls => {
    // 重建 bannerPhotos:protected slot 永远平台图
    const cur = new Array(6)
    for (let i = 0; i < 6; i++) {
      cur[i] = PLATFORM_PROMO_SLOTS.includes(i)
        ? PLATFORM_PROMO_BANNERS[i]
        : defaultBannerGradients[i]
    }
    // 保留当前 editable slot 已有图
    for (let i = 0; i < EDITABLE_SLOTS.length; i++) {
      cur[EDITABLE_SLOTS[i]] = bannerPhotos.value[EDITABLE_SLOTS[i]] || cur[EDITABLE_SLOTS[i]]
    }
    // 新上传图(单张/批量)
    const targetSlots = isSingleMode ? [bannerEditSlot.value] : EDITABLE_SLOTS.slice(0, dataUrls.length)
    for (let i = 0; i < dataUrls.length; i++) {
      cur[targetSlots[i]] = dataUrls[i]
    }
    bannerPhotos.value = cur

    // 沐燊 7/18 09:47:重置轮播到新图位置,防止新图被 timer 切换盖住
    currentBanner.value = targetSlots[targetSlots.length - 1]
    if (bannerTimer) clearInterval(bannerTimer)
    bannerTimer = setInterval(() => {
      currentBanner.value = (currentBanner.value + 1) % bannerPhotos.value.length
    }, 5000)

    try {
      const userBanners = EDITABLE_SLOTS.map((_, i) => cur[EDITABLE_SLOTS[i]])
      const userId = mode.value === 'self' ? 'self' : visitUserId.value
      localStorage.setItem(`pc_banner_${userId}`, JSON.stringify(userBanners))
      const slotLabel = targetSlots.length === 1
        ? `封面 [${targetSlots[0] + 1}/6]`
        : `${dataUrls.length} 张封面已替换`
      showSuccessToast(slotLabel)
    } catch (e) {
      console.warn('[onBannerFileChange localStorage]', e)
      showToast('内存已更新,本地存储失败(隐私模式或 quota 超限)')
    }
  }).catch((err) => {
    console.error('[onBannerFileChange]', err)
    showToast(err.message || '部分图片读取失败')
  })

  e.target.value = ''
  bannerEditSlot.value = null  // 重置为批量模式
}

// ─── 双卡交互 ───
const cardFileInputRef = ref(null)
const cardTarget = ref(null)  // 'left' | 'right'

function onClickLeftCard() {
  cardTarget.value = 'left'
  cardFileInputRef.value?.click()
}
function onClickRightCard() {
  cardTarget.value = 'right'
  cardFileInputRef.value?.click()
}
function onCardAvatarChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (evt) => {
    const dataUrl = evt.target.result
    if (cardTarget.value === 'left') {
      leftCard.value.avatar = dataUrl
    } else {
      rightCard.value.avatar = dataUrl
    }
    persistCards()
    showSuccessToast('头像已更新')
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

// ─── 改名弹窗 ───
const showNameDialog = ref(false)
const nameForm = reactive({ name: '', target: 'left' })
function onEditLeftName() {
  nameForm.target = 'left'
  nameForm.name = leftCard.value.name || ''
  showNameDialog.value = true
}
function onEditRightName() {
  nameForm.target = 'right'
  nameForm.name = rightCard.value.name || ''
  showNameDialog.value = true
}
function onNameInput() {
  if (nameForm.name.length > 3) nameForm.name = nameForm.name.slice(0, 3)
}
function onNameDialogConfirm() {
  if (nameForm.name.length === 0) {
    showToast('名字不能为空')
    return
  }
  if (nameForm.target === 'left') leftCard.value.name = nameForm.name
  else rightCard.value.name = nameForm.name
  persistCards()
  showSuccessToast('已保存')
  showNameDialog.value = false
}

function persistCards() {
  const userId = mode.value === 'self' ? 'self' : visitUserId.value
  localStorage.setItem(`pc_card_${userId}_left`, JSON.stringify(leftCard.value))
  localStorage.setItem(`pc_card_${userId}_right`, JSON.stringify(rightCard.value))
}

// ─── 我的头像点击(self mode)───
function onClickMyAvatar() {
  if (mode.value !== 'self') return
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (evt) => {
      userInfo.value.avatar_url = evt.target.result
      showSuccessToast('头像已更新')
    }
    reader.readAsDataURL(file)
  }
  input.click()
}

// ─── 顶部返回 + 分享 ───
function goBack() {
  if (window.history.length > 1) router.back()
  else router.replace('/')
}
function onShare() {
  const url = window.location.href
  if (navigator.share) {
    navigator.share({ title: '我的主页 · 甜蜜联盟', url }).catch(() => {})
  } else {
    navigator.clipboard?.writeText(url)
    showSuccessToast('链接已复制 · 仅分享「我的相册」内容')
  }
}

// ─── Toolbar ───
function onCollectPage() {
  const saved = JSON.parse(localStorage.getItem('pc_fav_pages') || '[]')
  const path = route.fullPath
  if (saved.includes(path)) {
    showToast('已收藏过此页')
    return
  }
  saved.push(path)
  localStorage.setItem('pc_fav_pages', JSON.stringify(saved))
  showSuccessToast('已收藏此页')
}

const showLogin = ref(false)
function onShowLogin() {
  showLogin.value = true
}
function onLoginSuccess() {
  showLogin.value = false
  loadUserInfo()
  loadTabContent()
}

const showPublish = ref(false)
const publishForm = reactive({ title: '', content: '', images: [] })
const fileInputRef = ref(null)

function onPublish() {
  if (mode.value !== 'self') {
    showToast('他人主页不可发布')
    return
  }
  publishForm.title = ''
  publishForm.content = ''
  publishForm.images = []
  showPublish.value = true
}

function onPickImage() {
  if (publishForm.images.length >= 100) {
    showToast('最多 100 张')
    return
  }
  fileInputRef.value?.click()
}

function onFileSelected(e) {
  const files = Array.from(e.target.files || [])
  const remaining = 100 - publishForm.images.length
  const toAdd = files.slice(0, remaining)
  toAdd.forEach(file => {
    const reader = new FileReader()
    reader.onload = (evt) => {
      publishForm.images.push(evt.target.result)
    }
    reader.readAsDataURL(file)
  })
  e.target.value = ''
}

const canPublish = computed(() => {
  return publishForm.title.trim().length > 0 ||
         publishForm.content.trim().length > 0 ||
         publishForm.images.length > 0
})

function onSubmitPublish() {
  const hasText = publishForm.title.trim().length > 0 || publishForm.content.trim().length > 0
  const hasImages = publishForm.images.length > 0

  if (hasImages && !hasText) {
    // 仅图片 → 我的相册
    showLoadingToast({ message: '存入相册...', forbidClick: true })
    setTimeout(() => {
      closeToast()
      showPublish.value = false
      showSuccessToast('已存入「我的相册」')
      // 刷新当前 tab
      if (currentTab.value === 'album') loadTabContent()
      stats.albumCount++
    }, 800)
  } else {
    // 图文 / 纯文字 → 我的喜事
    showLoadingToast({ message: '发布喜事...', forbidClick: true })
    setTimeout(() => {
      closeToast()
      showPublish.value = false
      showSuccessToast('已存入「我的喜事」')
      if (currentTab.value === 'joy') loadTabContent()
      stats.joyCount++
    }, 800)
  }
}

function onSearch() {
  showToast('搜索功能开发中 · 当前仅占位')
}
function onWish() {
  // 心愿(沐燊 7/19 拍板:从标签栏"登录"位顶替过来,后续接入美好清单)
  showToast('心愿功能开发中 · 当前仅占位')
}

// ─── 卡片点击 ───
function onAlbumCardClick(item) {
  showToast(`点击了 ${item.title}`)
}
function onJoyCardClick(item) {
  showToast(`查看喜事:${item.title || '详情'}`)
}
function onFavCardClick(item) {
  showToast(`查看收藏:${item.title}`)
}

// ─── 路由守卫触发登录拦截 ───
watch(() => route.query.login, (val) => {
  if (val === '1' && mode.value === 'self') {
    showLogin.value = true
  }
}, { immediate: true })

// ─── 初始化 ───
onMounted(async () => {
  await nextTick()
  loadBannerPhotos()
  loadCards()
  loadUserInfo()
  loadTabContent()
  startBannerCarousel()

  if (scrollContainerRef.value) {
    scrollContainerRef.value.scrollTop = 0
    scrollContainerRef.value.style.transform = 'translateZ(20px) scale(0.987)'
  }

  // 监听 window resize 重设 3D 高度
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  stopBannerCarousel()
  window.removeEventListener('resize', onResize)
})

function onResize() {
  if (scrollContainerRef.value) {
    scrollContainerRef.value.scrollTop = 0
  }
}
</script>

<style scoped>
/* ============ 4 容器 · 3D · 透视 (复刻挑喜服范式) ============ */

.personal-center-page {
  position: relative;
  width: 100%;
  min-height: 100vh;
  background: #fafafa;
  perspective: 1500px;
  perspective-origin: 50% 0%;
  overflow: hidden;
  font-family: 'Noto Sans SC', -apple-system, sans-serif;
}

/* ============ Container 1: Banner (Fixed Layer, 底层) ============ */

#pc-banner-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 274.67px;          /* 7/10 06:39 dp: banner 274.67 (对齐挑喜服) */
  overflow: hidden;
  z-index: 1;
  pointer-events: auto;
  transform: translateZ(-30px) scale(1.02);
  transform-origin: 50% 0%;
}

#pc-banner-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #8B0000;
  transition: opacity 0.4s ease;
  overflow: hidden;
}

/* 底部 90px 暗红渐变(参考 WeddingDress #banner-bg::after,中式婚礼质感)
   pointer-events: none(沐燊 7/18 09:35:不挡 slide click) */
#pc-banner-bg::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 90px;
  background: linear-gradient(0deg, rgba(139, 0, 0, 0.9) 0%, transparent 100%);
  pointer-events: none;
}

.pc-banner-slide {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0;
  transition: opacity 1.2s ease-in-out;
  transform: scale(1.08);
}
.pc-banner-slide.active { opacity: 1; }
.pc-banner-slide.editable { cursor: pointer; }
.pc-banner-slide.editable:active { transform: scale(0.98); transition: transform 0.1s; }

.pc-banner-dots {
  position: absolute;
  top: 60px;
  right: 14px;
  display: flex;
  gap: 5px;
  z-index: 5;
  pointer-events: none;
}
.pc-banner-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(255,255,255,0.4);
  transition: all 0.3s;
}
.pc-banner-dot.active {
  background: rgba(255,255,255,0.95);
  width: 14px;
  border-radius: 2.5px;
}

#pc-banner-mask {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 200px;             /* 对齐 WeddingDress #banner-gradient-mask 200px */
  background: linear-gradient(
    180deg,
    rgba(250,247,245,0) 0%,
    rgba(250,247,245,0.55) 55%,
    rgba(250,247,245,1) 100%
  );
  z-index: 4;
  pointer-events: none;
  transform: translateZ(0);
  will-change: opacity;
}

/* 顶部 nav */
#pc-top-nav {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  z-index: 7;
}
#pc-back-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: rgba(0,0,0,0.2);
  border-radius: 50%;
  cursor: pointer;
  color: #fff;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
#pc-nav-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 1px 3px rgba(0,0,0,0.4);
  flex: 1;
  text-align: center;
}
/* 汉堡按钮(沐煪 7/18 · 替代 share-btn + upload-btn) */
#pc-hamburger-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  background: rgba(0,0,0,0.25);
  border-radius: 18px;
  color: #fff;
  cursor: pointer;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
#pc-hamburger-btn:active {
  background: rgba(0,0,0,0.4);
}

/* 汉堡菜单 popup */
.pc-menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: none;
  background: transparent;
  color: var(--ink, #2D2926);
  font-size: 14px;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}
.pc-menu-label { flex: 1; }
.pc-menu-subname {
  font-size: 11px;
  color: var(--muted, #9B9490);
  background: var(--bg, #F7F5F3);
  padding: 2px 6px;
  border-radius: 4px;
}
.pc-menu-item:hover {
  background: var(--bg, #F7F5F3);
}
.pc-menu-item:active {
  background: #fce4ec;
}
.pc-menu-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

/* Hero 区(头像 + 名字 + 数据)*/
.pc-banner-hero {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 0 16px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  z-index: 6;
}
.pc-avatar-wrap { cursor: pointer; }
.pc-avatar-img {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(255,255,255,0.3) center/cover no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}
.pc-avatar-initial {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 1px 3px rgba(0,0,0,0.3);
}
.pc-name-bio {
  text-align: center;
  color: #fff;
  text-shadow: 0 1px 3px rgba(0,0,0,0.3);
}
.pc-nickname {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 2px;
}
.pc-bio {
  font-size: 12px;
  opacity: 0.9;
}
.pc-stats-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 20px;
  background: rgba(255,255,255,0.85);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 16px;
  margin-top: 4px;
}
.pc-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.pc-stat-num {
  font-size: 16px;
  font-weight: 700;
  color: #c2185b;
}
.pc-stat-label {
  font-size: 11px;
  color: #888;
}
.pc-stat-divider {
  width: 1px;
  height: 20px;
  background: rgba(0,0,0,0.1);
}

/* ============ Container 1.5: 双卡(视觉镜像) ============ */
#pc-cards-row {
  position: fixed;
  top: 274.67px;             /* 跟随 banner 高度对齐 274.67 */
  left: 0;
  width: 100%;
  height: 80px;
  display: flex;
  gap: 12px;
  padding: 10px 16px;
  z-index: 1;
  background: rgba(250,247,245,0.95);
  pointer-events: auto;
  transform: translateZ(-15px) scale(1.01);
  transform-origin: 50% 0%;
}
.pc-card {
  flex: 1;
  height: 60px;
  background: #fff;
  border-radius: 12px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 10px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: transform 0.15s;
}
.pc-card:active { transform: scale(0.97); }

.pc-card-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #f5e8e0 center/cover no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pc-card-initial {
  font-size: 16px;
  font-weight: 700;
  color: #c2185b;
}
.pc-card-name {
  flex: 1;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pc-card-right {
  /* 镜像:右卡 反转 flex 顺序 */
  flex-direction: row-reverse;
}

/* ============ Container 2: Toolbar (Fixed Layer) ============ */
#pc-toolbar-container {
  position: fixed;
  top: 354.67px;             /* 274.67 (banner) + 80 (双卡) = 354.67 */
  left: 0;
  width: 100%;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: #fff;
  border-bottom: 1px solid #f0e8e0;
  z-index: 1;
  pointer-events: auto;
  transform: translateZ(-15px) scale(1.01);
  transform-origin: 50% 0%;
}
.pc-tb-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 4px 16px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: #555;
  font-size: 11px;
  border-radius: 8px;
  transition: background 0.15s;
}
.pc-tb-btn:active { background: #f5f5f5; }
.pc-tb-login { font-weight: 600; color: #c2185b; }

/* ============ Container 3: Scroll Layer (3D 覆盖层 · 跟挑喜服 z=2) ============ */
#pc-scroll-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  overflow-y: auto;
  z-index: 2;               /* 覆盖层 */
  pointer-events: none;     /* 让点击穿透到下层 fixed banner+双卡+toolbar */
  background: transparent;  /* 对齐挑喜服:scroll-container 透明,spacer 区域可见下层 fixed 内容 */
  transform: translateZ(20px) scale(0.987);  /* 3D baseline */
  transform-origin: 50% 0%;
  will-change: transform;
}
#pc-scroll-spacer {
  height: 410.67px;          /* banner(274.67) + 双卡(80) + toolbar(56) = 410.67,跟 SPACER_H 同步 */
  pointer-events: none;
}

/* ============ Container 3: Tabs (Sticky · 跟挑喜服 z=3) ============ */
#pc-tabs-container {
  display: flex;
  padding: 6px 16px;
  background: #fff;
  border-bottom: 1px solid #f0e8e0;
  overflow-x: auto;
  pointer-events: auto;
  scroll-snap-type: x proximity;
  position: sticky;
  top: 0;
  z-index: 3;
  transition: box-shadow 0.25s ease;
}
#pc-tabs-container { scrollbar-width: none; -ms-overflow-style: none; }
#pc-tabs-container::-webkit-scrollbar { display: none; }
#pc-tabs-container.sticky {
  position: sticky;
  top: 0;
  z-index: 3;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.pc-tab-item {
  padding: 6px 16px;
  font-size: 14px;
  font-weight: 500;
  color: #888;
  background: transparent;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  scroll-snap-align: start;
  border-radius: 14px;
  transition: all 0.2s;
}
.pc-tab-item.active {
  color: #c2185b;
  background: rgba(194,24,91,0.08);
  font-weight: 600;
}

/* ============ Container 4: Waterfall (3 模式) ============ */

/* 模式 1: 挑喜服瀑布流 (我的相册) */
#pc-waterfall-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 6px;
  pointer-events: auto;
  z-index: 2;
}
.pc-wf-card {
  background: #f5e8e0;
  border-radius: 0;
  overflow: hidden;
  cursor: pointer;
  position: relative;
}
.pc-wf-card:active { opacity: 0.8; }
.pc-wf-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.pc-wf-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fff5e6, #ffe8cc);
}
.pc-wf-emoji {
  font-size: 36px;
  opacity: 0.7;
}

/* 模式 2: 甜蜜集市瀑布流卡片 (我的喜事) */
#pc-joy-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  pointer-events: auto;
}
.pc-joy-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.pc-joy-card:active { opacity: 0.9; }
.pc-joy-img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  display: block;
}
.pc-joy-text-only {
  padding: 24px 20px;
  background: linear-gradient(135deg, #fff5e6 0%, #fffaf0 100%);
  border-bottom: 1px solid #f0e8e0;
  position: relative;
  min-height: 120px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.pc-joy-quote {
  font-size: 48px;
  color: #e85d75;
  opacity: 0.5;
  line-height: 1;
  font-family: serif;
}
.pc-joy-text-content {
  flex: 1;
  font-size: 15px;
  color: #333;
  line-height: 1.6;
}
.pc-joy-info {
  padding: 12px 16px;
}
.pc-joy-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}
.pc-joy-summary {
  font-size: 13px;
  color: #888;
  line-height: 1.5;
  margin-bottom: 6px;
}
.pc-joy-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #aaa;
}
.pc-joy-tag {
  padding: 2px 8px;
  background: rgba(194,24,91,0.1);
  color: #c2185b;
  border-radius: 8px;
  font-weight: 500;
}

/* 模式 3: 纵向陈列 (我的收藏 · News article-card 样式) */
#pc-fav-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 0;
  pointer-events: auto;
}
.pc-fav-card {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.15s;
}
.pc-fav-card:active { background: #f5f5f5; }
.pc-fav-cover {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  background: linear-gradient(135deg, #FFB997, #F67280);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  flex-shrink: 0;
}
.pc-fav-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}
.pc-fav-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pc-fav-hot-dot {
  color: #e85d75;
  margin-right: 4px;
}
.pc-fav-summary {
  font-size: 12px;
  color: #888;
  line-height: 1.4;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pc-fav-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #aaa;
}
.pc-fav-tag {
  padding: 2px 8px;
  background: #f5f5f5;
  color: #888;
  border-radius: 6px;
}

/* ============ 通用 ============ */

.pc-load-more {
  text-align: center;
  padding: 16px;
  pointer-events: auto;
}

.pc-empty {
  text-align: center;
  padding: 60px 20px;
  pointer-events: auto;
}
.pc-empty-icon { font-size: 48px; opacity: 0.4; margin-bottom: 12px; }
.pc-empty-text { font-size: 14px; color: #888; margin-bottom: 16px; }
.pc-empty-btn {
  padding: 8px 24px;
  border: none;
  background: linear-gradient(135deg, #FFB997, #F67280);
  color: #fff;
  font-size: 14px;
  border-radius: 18px;
  cursor: pointer;
}

/* ============ 发布弹窗 ============ */
.pc-publish-panel {
  padding: 16px;
  min-height: 70vh;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pc-publish-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}
.pc-publish-title { font-size: 16px; font-weight: 600; }
.pc-publish-cancel, .pc-publish-ok {
  border: none;
  background: transparent;
  font-size: 14px;
  padding: 6px 12px;
  cursor: pointer;
}
.pc-publish-ok {
  background: linear-gradient(135deg, #FFB997, #F67280);
  color: #fff;
  border-radius: 18px;
  font-weight: 600;
}
.pc-publish-ok:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pc-publish-upload {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px dashed #ddd;
  border-radius: 8px;
}
.pc-upload-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: #fafafa;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}
.pc-upload-plus {
  font-size: 18px;
  color: #c2185b;
}
.pc-upload-hint { font-size: 12px; color: #888; }

.pc-publish-preview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.pc-publish-thumb-wrap {
  position: relative;
  aspect-ratio: 1;
  border-radius: 6px;
  overflow: hidden;
}
.pc-publish-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pc-publish-thumb-del {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 22px;
  height: 22px;
  border: none;
  background: rgba(0,0,0,0.6);
  color: #fff;
  border-radius: 50%;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}

.pc-publish-hint {
  font-size: 12px;
  color: #888;
  background: #fff8f0;
  padding: 12px;
  border-radius: 8px;
  line-height: 1.6;
}

/* ============ 改名弹窗 ============ */
.pc-name-dialog {
  padding: 20px;
  background: #fff;
  border-radius: 16px;
}
.pc-name-title {
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 16px;
}
.pc-name-input {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  outline: none;
  text-align: center;
}
.pc-name-input:focus { border-color: #c2185b; }
.pc-name-counter {
  text-align: right;
  font-size: 11px;
  color: #aaa;
  margin-top: 4px;
}
.pc-name-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}
.pc-name-cancel, .pc-name-ok {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}
.pc-name-cancel {
  background: #f5f5f5;
  color: #666;
}
.pc-name-ok {
  background: linear-gradient(135deg, #FFB997, #F67280);
  color: #fff;
  font-weight: 600;
}
</style>