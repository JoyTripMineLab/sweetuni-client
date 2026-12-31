<template>
  <div class="home">
    <!-- 1. 顶部导航区 -->
    <div class="top-nav">
      <div class="city-select" @click="showCityPicker = true">
        <van-icon name="location-o" />
        <span>{{ currentCity.name }}</span>
        <van-icon name="arrow-down" />
      </div>
      <div class="platform-title">{{ currentCity.name }}喜事文化甜蜜经济产业联盟</div>
      <div class="news-entry" @click="$router.push('/news')">
        <span class="news-label">喜讯</span>
        <span class="news-icon">🕊️</span>
        <span v-if="newsUnread" class="unread-dot"></span>
      </div>
    </div>

    <!-- P3 广告位：首页顶部 Banner（定时上下架 + 多图轮播） -->
    <AdSlot slot="home_banner" :height="150" />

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

    <!-- 3. 用户登录区 · 沐燊 7/7 改造 -->
    <div class="user-zone" @click="onUserZoneClick">
      <div class="user-avatar">
        <van-image
          v-if="isLoggedIn"
          round
          width="32px"
          height="32px"
          :src="userInfo.avatar || defaultAvatar"
        />
        <div v-else class="avatar-placeholder">
          <van-icon name="user-o" size="18px" color="#999" />
        </div>
      </div>
      <div class="user-info-row">
        <span class="username">{{ isLoggedIn ? userInfo.nickname : '点击登录' }}</span>
        <span class="greeting">{{ isLoggedIn ? greeting : '亲 游客身份' }}</span>
      </div>
      <van-icon name="arrow" size="14px" color="#ccc" class="user-zone-arrow" />
    </div>

    <!-- 4. 顶部喜事工具标签栏 · 2026-12-17 沐燊：择吉日/备聘礼/置嫁妆/挑喜服/发喜帖/订婚宴/制婚书 -->
    <div class="wedding-tools">
      <button class="wtool" v-for="t in weddingTools" :key="t.key" :class="{ 'wtool--on': isToolActive(t) }" @click="$router.push(t.to)">
        <span class="wtool-icon"><WeddingToolIcon :name="t.key" :day="todayDate" :active="isToolActive(t)" /></span>
        <span class="wtool-label">{{ t.label }}</span>
      </button>
    </div>

    <!-- 5. 活动轮播Banner区 · 沐燊 7/7 21:40 规范全参数调整 -->
    <div class="banner-section">
      <van-swipe
        ref="bannerSwipe"
        class="banner-swipe"
        :autoplay="5000"
        :loop="true"
        :show-indicators="true"
      >
        <van-swipe-item v-for="banner in banners" :key="banner.id" @click="goBannerDetail(banner)">
          <div class="banner-item">
            <img :src="banner.cover" :alt="banner.title" class="banner-item__img" />
            <div class="banner-item__overlay">
              <div class="banner-tag">{{ banner.tag }}</div>
              <div class="banner-title">{{ banner.title }}</div>
              <div class="banner-sub">{{ banner.sub }}</div>
            </div>
          </div>
        </van-swipe-item>

        <!-- 左右切换箭头 · 沐燊 7/7 21:40 规范 hover 显示 -->
        <template #indicator="{ active, total }">
          <div class="banner-dots">
            <span
              v-for="(_, idx) in total"
              :key="idx"
              class="banner-dot"
              :class="{ 'banner-dot--active': active === idx }"
              @click="bannerSwipeRef?.slideTo(idx)"
            ></span>
          </div>
        </template>

        <div class="banner-arrow banner-arrow--left" @click="prevBanner" v-show="bannerHover">
          <van-icon name="arrow-left" size="20" color="#fff" />
        </div>
        <div class="banner-arrow banner-arrow--right" @click="nextBanner" v-show="bannerHover">
          <van-icon name="arrow-right" size="20" color="#fff" />
        </div>
      </van-swipe>
    </div>

    <!-- 5b. 功能标签栏 · 2026-12-17 20:47 沐燊拍板 · 调整为 6 入口(横滑样式不变)
         顺序: 甜蜜集市｜备婚百科｜蜜月宇宙(合并原甜蜜地图)｜喜事星球｜520世界告白日｜宝贝计划
         变更: 删除「沉浸社区」入口(不再做)；「甜蜜地图」并入蜜月宇宙；新绘 3 枚线稿图标(摆摊货架/月亮/星星) -->
    <div class="function-tags">
      <button class="ftag-btn ftag-market" @click="$router.push('/market')">
        <svg class="ftag-icon ftag-icon-svg" viewBox="0 0 40 40" aria-label="甜蜜集市">
          <rect x="2" y="2" width="36" height="36" rx="10" fill="#fff4f2"/>
          <rect x="8" y="14" width="2.6" height="19.4" fill="#e5534d"/>
          <rect x="29.4" y="14" width="2.6" height="19.4" fill="#e5534d"/>
          <path d="M6.6 14.2V10.6Q6.6 7.6 9.6 7.6H30.4Q33.4 7.6 33.4 10.6V14.2Z" fill="#e5534d"/>
          <circle cx="10.2" cy="14" r="3.1" fill="#e5534d"/>
          <circle cx="20" cy="14" r="3.1" fill="#e5534d"/>
          <circle cx="29.8" cy="14" r="3.1" fill="#e5534d"/>
          <rect x="11.2" y="16.4" width="3.8" height="4.6" rx="1" fill="#e5534d"/>
          <path d="M19.2 19.878C18.25 18.89 17.11 18.224999999999998 17.11 17.275C17.11 16.134999999999998 18.63 16.134999999999998 19.2 17.332C19.77 16.134999999999998 21.29 16.134999999999998 21.29 17.275C21.29 18.224999999999998 20.15 18.89 19.2 19.878Z" fill="#e5534d"/>
          <rect x="24.2" y="17" width="5" height="4" rx="1.5" fill="#f3cfca"/>
          <rect x="5.4" y="20.9" width="29.2" height="2.5" rx="1.25" fill="#e5534d"/>
          <rect x="11.6" y="25.8" width="4.8" height="6.6" rx="1.5" fill="#e5534d"/>
          <rect x="22.6" y="26.2" width="7.8" height="6.2" rx="1.8" fill="#e5534d"/>
          <circle cx="26.5" cy="29.3" r="1.15" fill="#fff4f2"/>
          <rect x="4.6" y="32.4" width="30.8" height="2.6" rx="1.3" fill="#e5534d"/>
          <line x1="25" y1="3.9" x2="25" y2="8.2" stroke="#e5534d" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M28.4 6.785C27.525 5.875 26.474999999999998 5.2625 26.474999999999998 4.3875C26.474999999999998 3.3375 27.875 3.3375 28.4 4.44C28.924999999999997 3.3375 30.325 3.3375 30.325 4.3875C30.325 5.2625 29.275 5.875 28.4 6.785Z" fill="#e5534d"/>
        </svg>
        <span class="ftag-label">甜蜜集市</span>
        <span class="ftag-desc">商家展示</span>
      </button>
      <button class="ftag-btn ftag-guide" @click="$router.push('/guide')">
        <svg class="ftag-icon ftag-icon-svg" viewBox="0 0 40 40" aria-label="备婚百科">
          <rect x="2" y="2" width="36" height="36" rx="10" fill="#fff4f2"/>
          <path d="M7.4 9.8Q7.4 7.4 9.8 7.4H30.2Q32.6 7.4 32.6 9.8V29.4Q32.6 32.4 29.6 32.4H10.4Q7.4 32.4 7.4 29.4Z" fill="#e5534d"/>
          <path d="M20 10.6Q15.6 8.3 11 9.5V28.4Q15.6 27.3 20 29.3Z" fill="#fffaf9"/>
          <path d="M20 10.6Q24.4 8.3 29 9.5V28.4Q24.4 27.3 20 29.3Z" fill="#fffaf9"/>
          <line x1="20" y1="10.8" x2="20" y2="29.2" stroke="#f3cfca" stroke-width="0.9"/>
          <text x="14.8" y="22.8" text-anchor="middle" font-size="8.6" font-weight="700" fill="#e5534d" font-family="'Times New Roman',Georgia,serif">8</text>
          <line x1="11.2" y1="13.2" x2="15.6" y2="13.2" stroke="#f3cfca" stroke-width="1.3" stroke-linecap="round"/>
          <line x1="11.2" y1="26.6" x2="16.4" y2="26.6" stroke="#f3cfca" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M12.6 22.988999999999997C12.125 22.494999999999997 11.555 22.162499999999998 11.555 21.6875C11.555 21.1175 12.315 21.1175 12.6 21.715999999999998C12.885 21.1175 13.645 21.1175 13.645 21.6875C13.645 22.162499999999998 13.075 22.494999999999997 12.6 22.988999999999997Z" fill="#e5534d"/>
          <path d="M26.4 14.42C25.9 13.9 25.299999999999997 13.55 25.299999999999997 13.05C25.299999999999997 12.450000000000001 26.099999999999998 12.450000000000001 26.4 13.08C26.7 12.450000000000001 27.5 12.450000000000001 27.5 13.05C27.5 13.55 26.9 13.9 26.4 14.42Z" fill="#e5534d"/>
          <path d="M23.4 21.127000000000002C22.974999999999998 20.685000000000002 22.465 20.387500000000003 22.465 19.962500000000002C22.465 19.4525 23.145 19.4525 23.4 19.988000000000003C23.654999999999998 19.4525 24.334999999999997 19.4525 24.334999999999997 19.962500000000002C24.334999999999997 20.387500000000003 23.825 20.685000000000002 23.4 21.127000000000002Z" fill="#e5534d"/>
          <path d="M26.6 25.913C26.025000000000002 25.314999999999998 25.335 24.912499999999998 25.335 24.3375C25.335 23.6475 26.255000000000003 23.6475 26.6 24.372C26.945 23.6475 27.865000000000002 23.6475 27.865000000000002 24.3375C27.865000000000002 24.912499999999998 27.175 25.314999999999998 26.6 25.913Z" fill="#e5534d"/>
          <rect x="32.4" y="20.4" width="1.2" height="4.2" rx="0.6" fill="#e5534d"/>
        </svg>
        <span class="ftag-label">备婚百科</span>
        <span class="ftag-desc">备婚常识</span>
      </button>
      <button class="ftag-btn ftag-honeymoon" @click="$router.push('/honeymoon')">
        <svg class="ftag-icon ftag-icon-svg" viewBox="0 0 40 40" aria-label="蜜月宇宙">
          <rect x="2" y="2" width="36" height="36" rx="10" fill="#fff4f2"/>
          <circle cx="20" cy="20" r="14.4" fill="#fde6e3"/>
          <path d="M26.6 19.6A11.2 11.2 0 1 1 14.82 5.44A9.2 9.2 0 0 0 26.6 19.6Z" fill="#e5534d"/>
          <path d="M26.6 11.700000000000001L27.076 12.924L28.3 13.4L27.076 13.876000000000001L26.6 15.1L26.124000000000002 13.876000000000001L24.900000000000002 13.4L26.124000000000002 12.924Z" fill="#e5534d"/>
          <path d="M29.6 15.350000000000001L29.950000000000003 16.25L30.85 16.6L29.950000000000003 16.950000000000003L29.6 17.85L29.25 16.950000000000003L28.35 16.6L29.25 16.25Z" fill="#e5534d"/>
          <path d="M24.4 17.85L24.61 18.39L25.15 18.6L24.61 18.810000000000002L24.4 19.35L24.189999999999998 18.810000000000002L23.65 18.6L24.189999999999998 18.39Z" fill="#f27a72"/>
        </svg>
        <span class="ftag-label">蜜月宇宙</span>
        <span class="ftag-desc">蜜月商家·攻略</span>
      </button>
      <button class="ftag-btn ftag-planet" @click="$router.push('/planet')">
        <svg class="ftag-icon ftag-icon-svg" viewBox="0 0 40 40" aria-label="喜事星球">
          <rect x="2" y="2" width="36" height="36" rx="10" fill="#fff4f2"/>
          <ellipse cx="20" cy="21" rx="16" ry="4.4" transform="rotate(-24 20 21)" fill="none" stroke="#e5534d" stroke-width="1.5"/>
          <circle cx="20" cy="21" r="11" fill="#e5534d"/>
          <path d="M4.4 22.4A16 4.4 0 0 0 35.6 19.6" transform="rotate(-24 20 21)" fill="none" stroke="#e5534d" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M16.8 20.53C16.05 19.75 15.15 19.225 15.15 18.475C15.15 17.575000000000003 16.35 17.575000000000003 16.8 18.520000000000003C17.25 17.575000000000003 18.45 17.575000000000003 18.45 18.475C18.45 19.225 17.55 19.75 16.8 20.53Z" fill="#fde6e3"/>
          <path d="M30.6 9.33C29.85 8.55 28.950000000000003 8.025 28.950000000000003 7.275C28.950000000000003 6.375 30.150000000000002 6.375 30.6 7.32C31.05 6.375 32.25 6.375 32.25 7.275C32.25 8.025 31.35 8.55 30.6 9.33Z" fill="#e5534d"/>
          <path d="M8.6 9.3L8.908 10.092L9.7 10.4L8.908 10.708L8.6 11.5L8.292 10.708L7.5 10.4L8.292 10.092Z" fill="#e5534d"/>
          <path d="M34 26L34.28 26.72L35 27L34.28 27.28L34 28L33.72 27.28L33 27L33.72 26.72Z" fill="#e5534d"/>
        </svg>
        <span class="ftag-label">喜事星球</span>
        <span class="ftag-desc">婚礼纪实·婚俗</span>
      </button>
      <button class="ftag-btn ftag-confess" @click="$router.push('/520')">
        <svg class="ftag-icon ftag-icon-heart-520" viewBox="0 0 28 26" xmlns="http://www.w3.org/2000/svg" aria-label="520 世界告白日">
          <defs>
            <linearGradient id="heart520" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FF6B9D" />
              <stop offset="100%" stop-color="#E91E63" />
            </linearGradient>
          </defs>
          <path d="M14 23.5 C 14 23.5 1.8 16.5 1.8 8.2 C 1.8 4.4 4.6 1.5 8.3 1.5 C 10.8 1.5 12.7 2.7 14 4.7 C 15.3 2.7 17.2 1.5 19.7 1.5 C 23.4 1.5 26.2 4.4 26.2 8.2 C 26.2 16.5 14 23.5 14 23.5 Z"
                fill="url(#heart520)"
                stroke="#FFF"
                stroke-width="0.6" />
          <text x="14" y="13.5"
                text-anchor="middle"
                font-size="7.2"
                font-weight="900"
                font-family="'Noto Serif SC','STSong',serif"
                fill="#FFF"
                letter-spacing="0.2">520</text>
        </svg>
        <span class="ftag-label">世界告白日</span>
        <span class="ftag-desc">全球IP</span>
      </button>
      <button class="ftag-btn ftag-baby-plan" @click="$router.push('/baby-plan')">
        <svg class="ftag-icon ftag-icon-svg" viewBox="0 0 40 40" aria-label="宝贝计划">
          <rect x="2" y="2" width="36" height="36" rx="10" fill="#fff4f2"/>
          <circle cx="20" cy="20" r="15" fill="#fffaf9" stroke="#e5534d" stroke-width="1.3"/>
          <g transform="rotate(0 20 20)"><line x1="16.9" y1="7.6" x2="23.1" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="9.5" x2="23.1" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="11.399999999999999" x2="23.1" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/></g>
          <g transform="rotate(45 20 20)"><line x1="16.9" y1="7.6" x2="19.5" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="7.6" x2="23.1" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="9.5" x2="23.1" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="11.399999999999999" x2="23.1" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/></g>
          <g transform="rotate(90 20 20)"><line x1="16.9" y1="7.6" x2="23.1" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="9.5" x2="19.5" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="9.5" x2="23.1" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="11.399999999999999" x2="23.1" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/></g>
          <g transform="rotate(135 20 20)"><line x1="16.9" y1="7.6" x2="19.5" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="7.6" x2="23.1" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="9.5" x2="19.5" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="9.5" x2="23.1" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="11.399999999999999" x2="23.1" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/></g>
          <g transform="rotate(180 20 20)"><line x1="16.9" y1="7.6" x2="23.1" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="9.5" x2="23.1" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="11.399999999999999" x2="19.5" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="11.399999999999999" x2="23.1" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/></g>
          <g transform="rotate(225 20 20)"><line x1="16.9" y1="7.6" x2="19.5" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="7.6" x2="23.1" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="9.5" x2="23.1" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="11.399999999999999" x2="19.5" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="11.399999999999999" x2="23.1" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/></g>
          <g transform="rotate(270 20 20)"><line x1="16.9" y1="7.6" x2="23.1" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="9.5" x2="19.5" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="9.5" x2="23.1" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="11.399999999999999" x2="19.5" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="11.399999999999999" x2="23.1" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/></g>
          <g transform="rotate(315 20 20)"><line x1="16.9" y1="7.6" x2="19.5" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="7.6" x2="23.1" y2="7.6" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="9.5" x2="19.5" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="9.5" x2="23.1" y2="9.5" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="16.9" y1="11.399999999999999" x2="19.5" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/><line x1="20.5" y1="11.399999999999999" x2="23.1" y2="11.399999999999999" stroke="#e5534d" stroke-width="1.25" stroke-linecap="round"/></g>
          <circle cx="20" cy="20" r="6.3" fill="#fbd3ce"/><path d="M20 13.7A6.3 6.3 0 0 1 20 26.3A3.15 3.15 0 0 1 20 20A3.15 3.15 0 0 0 20 13.7Z" fill="#e5534d"/><circle cx="20" cy="16.85" r="1.15" fill="#e5534d"/><circle cx="20" cy="23.15" r="1.15" fill="#fbd3ce"/>
        </svg>
        <span class="ftag-label">宝贝计划</span>
        <span class="ftag-desc">备孕·起名·五行</span>
      </button>
    </div>

    <!-- 6. 甜蜜服务3D堆叠轮播 · 沐燊 7/7 规范第八条 -->
    <div class="stack3d-section">
      <div class="xi-section-header">
        <div class="xi-section-header__left">
          <div class="xi-section-header__bar"></div>
          <div class="xi-section-header__title">甜蜜服务</div>
        </div>
        <div class="xi-section-header__more">更多 ›</div>
      </div>

      <div class="stack3d-wrap" ref="stack3dWrap" id="stack3dWrap">
        <div class="stack3d" id="stack3d">
          <div
            v-for="(card, idx) in stack3dCards"
            :key="card.id"
            class="stack3d-card"
            :class="'s3d-' + getStack3dClass(idx)"
            :data-index="idx"
            @click="onServiceClick(card)"
          >
            <img :src="card.cover" :alt="card.title" class="stack3d-card__img" />
            <div class="stack3d-card__overlay">
              <div class="stack3d-card__tag">{{ card.tag }}</div>
              <div class="stack3d-card__title">{{ card.title }}</div>
              <div class="stack3d-card__sub">{{ card.sub }}</div>
            </div>
          </div>
        </div>
        <div class="stack3d-dots" id="stack3dDots">
          <div
            v-for="(_, idx) in stack3dCards"
            :key="idx"
            class="dot"
            :class="{ active: stack3dActive === idx }"
            @click="setStack3dActive(idx)"
          ></div>
        </div>
      </div>
    </div>

    <div class="xi-divider"></div>

    <!-- 6b. 沐燊 7/7 20:44 新增轮播 · 填补原四宫快捷入口位置 · 3D 下方 · 210px 高度一致 -->
    <div class="sub-carousel-section">
      <div class="xi-section-header">
        <div class="xi-section-header__left">
          <div class="xi-section-header__bar"></div>
          <div class="xi-section-header__title">喜事百科</div>
        </div>
        <div class="xi-section-header__more">更多 ›</div>
      </div>

      <div class="sub-carousel-wrap">
        <van-swipe
          :autoplay="4000"
          indicator-color="#e8477c"
          :show-indicators="true"
          class="sub-carousel-swipe"
        >
          <van-swipe-item v-for="(slide, idx) in subCarouselSlides" :key="idx">
            <div class="sub-carousel-card" @click="onSubCarouselClick(slide)">
              <img :src="slide.cover" :alt="slide.title" class="sub-carousel-card__img" />
              <div class="sub-carousel-card__overlay">
                <div class="sub-carousel-card__tag">{{ slide.tag }}</div>
                <div class="sub-carousel-card__title">{{ slide.title }}</div>
                <div class="sub-carousel-card__sub">{{ slide.sub }}</div>
              </div>
            </div>
          </van-swipe-item>
        </van-swipe>
      </div>
    </div>

    <div class="xi-divider"></div>

    <!-- 7. 喜阅板块 · 沐燊 7/7 21:54 上移到 520 告白盛典下方 -->
    <div class="content-section">
      <!-- 左侧：Vlog视频区 16:9 -->
      <div class="content-video-side">
        <div class="sub-section-header">
          <span class="sub-section-title">乐见喜闻</span>
          <div class="xi-section-header__more" @click="$router.push('/works')">更多 ›</div>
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
    </div>

    <div class="xi-divider"></div>

    <!-- 7b. 喜阅大轮播图 · 沐燊 7/7 22:17 截图确认 · 从 30d845e 还原 · 喜盟上方 -->
    <div class="xice-section">
      <div class="section-header">
        <div class="section-title">喜阅</div>
        <div class="xi-section-header__more" @click="$router.push('/works')">更多 ›</div>
      </div>
      <div class="xi-horizontal-cards">
        <div class="xi-horizontal-cards__track">
          <div
            v-for="b in xiceCards"
            :key="b.id"
            class="xice-item"
            @click="goWorkDetail(b)"
          >
            <div class="xice-item__img">
              <img :src="b.cover" :alt="b.title" loading="lazy" />
              <span class="xice-item__tag">{{ b.tag }}</span>
            </div>
            <div class="xice-item__title">{{ b.title }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bliss-section">
      <div class="section-header">
        <div class="section-title">喜盟 · 生态联动</div>
        <div class="xi-section-header__more" @click="onEcoMore">更多 ›</div>
      </div>

      <!-- 2026-11-05 沐燊拍板 · 喜盟 = 生态联动品牌区(增值拓展服务) · 横滑卡片样式保留
           原 6 张服务卡下架: 「世界告白 / 头条情侣」迁到【沉浸社区】(/community)
                           「甜蜜集市 / 宝贝计划」走 banner 下方主线入口
                           「匿名情书 / 白首契约」保留在甜蜜服务 3D 轮播
           「喜途掘金」从 banner 横滑区迁入本区第 4 张 -->
      <p class="bliss-eco__lead">跨域品牌协力，为婚约文化拓展更多浪漫可能，解锁人设、数字藏品、创意传播等特色服务。</p>

      <div class="xi-horizontal-cards">
        <div class="xi-horizontal-cards__track">
          <div
            v-for="b in ecoBrands"
            :key="b.id"
            class="eco-card"
            @click="onEcoClick(b)"
          >
            <div class="eco-card__cover" :style="{ '--eco-accent': b.gradient }">
              <img v-if="b.cover" :src="b.cover" :alt="b.title" class="eco-card__logo" loading="lazy" />
              <span v-else class="eco-card__seal">{{ b.seal }}</span>
            </div>
            <div class="eco-card__body">
              <div class="eco-card__head">
                <div class="eco-card__title">{{ b.title }}</div>
                <span class="eco-card__badge">{{ b.badge }}</span>
              </div>
              <div class="eco-card__sub">{{ b.sub }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间: 喜庆横滚日历 · 沐燊 7/7 20:36 移到甜蜜喜事 / 热销商品之间 -->
      <div class="bliss-calendar-section">
        <div class="market-section-header">
          <div class="section-title-sm">佳期有约</div>
          <div class="xi-section-header__more" @click="$router.push('/calendar')">更多 ›</div>
        </div>

        <div v-if="eventList.length === 0" class="calendar-skeleton-row">
          <div v-for="i in 3" :key="i" class="calendar-skeleton-card"></div>
        </div>

        <div v-else class="calendar-scroll">
          <div class="calendar-track">
            <div
              v-for="(evt, idx) in eventList"
              :key="evt.id"
              class="cal-item"
              :class="{ 'cal-item--today': idx === 0 }"
              @click="goEventDetail(evt)"
            >
              <div class="cal-item__head">
                <div class="cal-item__date">{{ evt.date }}</div>
                <div
                  class="cal-item__bell"
                  :class="{ 'cal-item__bell--on': evt.reminded }"
                  @click.stop="toggleBell(evt)"
                  :aria-label="evt.reminded ? '已提醒' : '设置提醒'"
                >
                  <van-icon
                    name="bell"
                    :color="evt.reminded ? '#f5a623' : '#ccc'"
                    size="14px"
                  />
                </div>
              </div>
              <div class="cal-item__name">{{ evt.name }}</div>
              <div class="cal-item__days" v-if="evt.daysLeft !== undefined">
                <span v-if="evt.daysLeft > 0">还有 <b>{{ evt.daysLeft }}</b> 天</span>
                <span v-else-if="evt.daysLeft === 0" class="cal-item__days--today">今天</span>
                <span v-else>已过 {{ -evt.daysLeft }} 天</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 下半: 集市商品横滚 (原 section 11 + F 横滚升级) -->
      <div class="market-cards-section">
        <div class="market-section-header">
          <div class="section-title-sm">喜物当相见</div>
          <div class="xi-section-header__more" @click="$router.push('/market')">更多 ›</div>
        </div>
        <div class="xi-horizontal-cards">
          <div class="xi-horizontal-cards__track">
            <div
              v-for="p in marketProducts"
              :key="p.id"
              class="market-item"
              @click="onMarketItemClick(p)"
            >
              <div class="market-item__img">
                <img :src="p.cover" :alt="p.title" loading="lazy" />
                <span class="market-item__tag" :class="'market-item__tag--' + p.tagType">{{ p.tag }}</span>
              </div>
              <div class="market-item__title">{{ p.title }}</div>
              <div class="market-item__meta">已售 {{ p.sold }} 件</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 9. 底部导航栏 · 沐燊 7/8 00:23 定稿 -->
    <!--    Tab顺序: 喜盟 / 喜铺 / (中央囍六边形悬浮按钮) / 喜阅 / 我的 -->
    <!--    导航高 56px 贴屏底 · 六边形 56px·bottom:0+translate(-28px) 上探 28px -->
    <!--    Tab: 22×22 SVG + 10px 字 + 选中 3px 圆点 -->
    <!--    中央: 仅 38px 囍字 + 0 6px 20px rgba(232,86,127,0.4) + scale(0.96) -->
    <div class="bottom-nav">
      <div class="nav-item" @click="$router.push('/bliss')">
        <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        <span class="nav-label">喜盟</span>
        <span v-if="route.path === '/bliss'" class="nav-dot"></span>
      </div>
      <div class="nav-item" @click="$router.push('/market')">
        <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <span class="nav-label">喜铺</span>
        <span v-if="route.path === '/market'" class="nav-dot"></span>
      </div>
      <!-- 中央 5 个 tab 均分插槽 (以 anchor 位置为准·占位仅用于布局) -->
      <div class="nav-item nav-center-slot">
        <!-- 中央六边形悬浮按钮 · 下半嵌导航栏·上半悬浮·clipped polygon -->
        <!-- 2026-12-17 调整为直接进入 v1 好物发布页 -->
        <button class="nav-center-btn" @click="goMerchant" aria-label="发布好物">
          <span class="nav-center-btn__char">囍</span>
        </button>
      </div>
      <div class="nav-item" @click="$router.push('/fortune')">
        <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 4h16v3l-2 1v3l3 3v6H3v-6l3-3V8L4 7z"/>
          <line x1="12" y1="11" x2="12" y2="17"/>
          <line x1="9" y1="14" x2="15" y2="14"/>
        </svg>
        <span class="nav-label">喜签</span>
        <span v-if="route.path === '/fortune'" class="nav-dot"></span>
      </div>
      <div class="nav-item" @click="$router.push('/personal')">
        <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
        <span class="nav-label">我的</span>
        <span v-if="route.path === '/personal'" class="nav-dot"></span>
      </div>
    </div>

    <!-- 喜盟抽屉 · 沐燊 7/12 · 7 个选项统一对接(6 子板块+返回首页) -->
    <BlissHubSheet v-model:show="showBlissHub" />

    <!-- 喜签抽签弹窗 · 沐燊 7/7 中央按钮点击触发 -->
    <FortuneDialog v-model:show="showFortuneDialog" />

    <!-- 登录弹窗 · 沐燊 7/7 加 · 头像点击 / 路由拦截统一入口 -->
    <LoginDialog v-model:show="showLoginDialog" @success="onLoginSuccess" />

    <!-- 2027 跨年首弹公告（横版）· 未央 2026-12-31 -->
    <NewYearPopup v-model:show="showNewYearPopup" />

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
        <a href="https://beian.miit.gov.cn/" target="_blank">豫ICP备2026024371号-1</a>
        <span class="sep">|</span>
        <span>主办单位：佯装秀设（南阳）数字文创工作室</span>
      </div>
      <div class="footer-line">
        <span>©2026 佯装秀设（南阳）数字文创工作室 版权所有</span>
        <span class="sep">|</span>
        <a href="https://520.baby" target="_blank">官网：520.baby</a>
        <span class="sep">|</span>
        <span>网站名称：甜蜜联盟</span>
      </div>
      <!-- 未央 2026-12-01 · A 方案：520 站点入口指向喜途掘金实验舱(xitujuejin.com 自持) -->
      <div class="footer-line">
        <a href="https://xitujuejin.com/" target="_blank" rel="noopener">⛏️ 喜途掘金 · 实验舱</a>
        <span class="sep">|</span>
        <span>联盟生态板块</span>
      </div>
      <div class="footer-line">
        <a href="http://agentfirst.world" target="_blank">🤖 Agent 友好</a>
        <span class="sep">|</span>
        <span>联合创始人：@麦阿臻</span>
        <span class="sep">|</span>
        <span>协作 Agent：未央 · 玉米 · 通明</span>
        <span class="sep">|</span>
        <a href="http://agentfirst.world/contributors" target="_blank">查看贡献榜</a>
      </div>
      <div class="footer-line">
        <a href="/#/guidance" target="_blank">指导单位：@南阳市委宣传部</a>
        <span class="sep">@南阳市民政局</span>
        <span class="sep">|</span>
        <a href="/privacy">隐私政策</a>
        <span class="sep">|</span>
        <a href="/terms">用户协议</a>
        <span class="sep">|</span>
        <a href="/disclaimer">免责声明</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import AdSlot from '../components/AdSlot.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCity } from '../composables/useCity'
import { showToast, showConfirmDialog } from 'vant'
import FortuneDialog from '../components/FortuneDialog.vue'
import NewYearPopup from '../components/NewYearPopup.vue'  // 未央 2026-12-31 · 2027 跨年横版首弹公告
import LoginDialog from '../components/LoginDialog.vue'
import BlissHubSheet from '../components/BlissHubSheet.vue'  // 沐燊 7/12 · 喜盟抽屉(7 选项)
import WeddingToolIcon from '../components/WeddingToolIcon.vue'  // 2026-12-17 19:03 沐燊：喜事工具栏线稿图标(镂空/选中填充)
import { ecoBrands as ecoBrandsStatic } from '../data/ecoBrands'  // 2026-11-05 · 喜盟·生态联动品牌(静态兜底)
import { ecoBrandsApi } from '../api'  // 2026-11-05 · Day 3：品牌卡走后端 eco_brands

const router = useRouter()
// 2026-12-17 沐燊：顶部喜事工具标签栏 7 项
const weddingTools = [
  { key: 'lucky',   label: '择吉日', to: '/lucky-day' },
  { key: 'betro',   label: '备聘礼', to: '/market/jewelry' },
  { key: 'dowry',   label: '置嫁妆', to: '/market/furniture' },
  { key: 'dress',   label: '挑喜服', to: '/wedding-dress' },
  { key: 'invite',  label: '发喜帖', to: '/invitation/templates' },
  { key: 'banquet', label: '订婚宴', to: '/market/hotel' },
  { key: 'deed',    label: '制婚书', to: '/booklet' },
  { key: 'honeymoon', label: '度蜜月', to: '/honeymoon' },
  { key: 'souvenir',  label: '伴手礼', to: '/market/companion' },
]

// 2026-12-17 19:03 沐燊：择吉日图标上的数字 = 今天几号
const todayDate = new Date().getDate()

// 2026-12-17 19:03 沐燊：图标改为线稿（默认空心 / 选中实心），选中态跟随当前路由
function isToolActive(t) {
  if (!t || !t.to) return false
  const p = route.path
  return p === t.to || p.startsWith(t.to + '/')
}

const route = useRoute() // 沐燊 7/8 00:00 · nav-dot 选中判断

// 未央 2026-11-04 · 城市统一走 useCity(全国 358 条地级区划 + 旧缓存迁移)
const { cities, currentCity, loadCities, setCity, cityColumns } = useCity()
const showCityPicker = ref(false)
const showFortuneDialog = ref(false) // 沐燊 7/7 加 · 原喜签弹窗（已停用，保留供后续复用）
const showBlissHub = ref(false) // 沐燊 7/12 · 喜盟抽屉控制

function openBlissHub() {
  showBlissHub.value = true
}

// 沐燊 7/14 14:29 · 喜途掘金直接跳转 3D 引导页（不走 Vue 路由）
// 未央 2026-12-01 · A 方案：实验舱由 xitujuejin.com 自持，不再走 520 的 /lab-static/ 相对路径
function goJourney() {
  window.location.href = 'https://xitujuejin.com/carousel.html'
}

// 2026-11-05 · 甜蜜地图: 旧 /map 已 404(Node 下架), SweetMap 实际跑在 Next.js /journey
function goSweetMap() {
  window.location.href = '/journey'
}

// 沐燊 7/12 · 监听抽屉"返回首页"事件 → 滚动到上方喜盟板块
function scrollToBlissSection() {
  // 找"喜盟"section-title 的位置
  const titles = document.querySelectorAll('.section-title')
  for (const t of titles) {
    if (t.textContent && t.textContent.trim() === '喜盟') {
      t.scrollIntoView({ behavior: 'smooth', block: 'start' })
      break
    }
  }
}

onMounted(() => {
  window.addEventListener('bliss-hub:scroll-to-bliss', scrollToBlissSection)
})
const showLoginDialog = ref(false) // 沐燊 7/7 加 · 登录弹窗控制

// 2027 跨年首弹公告 · 每天最多弹一次 · 2027-01-04 00:00 后自动停用
const showNewYearPopup = ref(false)
const NEW_YEAR_POPUP_KEY = 'ny2027_popup_last'
function maybeShowNewYearPopup() {
  try {
    const now = new Date()
    if (now.getTime() >= new Date(2027, 0, 4, 0, 0, 0).getTime()) return
    const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
    if (localStorage.getItem(NEW_YEAR_POPUP_KEY) === today) return
    localStorage.setItem(NEW_YEAR_POPUP_KEY, today)
    setTimeout(() => { showNewYearPopup.value = true }, 700)
  } catch (e) { /* 隐私模式/存储不可用时静默跳过 */ }
}

// 2026-12-17 沐燊：中央囍按钮取消弹窗，直接进入 v1 好物发布页（商品发布链路）
function goMerchant() {
  router.push('/good-item-publish')
}
const noticePaused = ref(false)
const newsUnread = ref(true)

const isLoggedIn = ref(!!localStorage.getItem('user_token'))
const userInfo = ref((() => {
  try { return JSON.parse(localStorage.getItem('user_info') || '{}') } catch { return {} }
})())

// 启动时从 localStorage 恢复登录态(修刷新后 UI 显示未登录的 bug)
function restoreLoginState() {
  const token = localStorage.getItem('user_token')
  if (token) {
    isLoggedIn.value = true
    try {
      const info = JSON.parse(localStorage.getItem('user_info') || '{}')
      if (info && Object.keys(info).length > 0) userInfo.value = info
    } catch { /* ignore */ }
  }
}

// 沐燊 7/7 · user-zone 点击处理
// 已登录跳个人中心 / 未登录弹登录弹窗
function onUserZoneClick() {
  if (isLoggedIn.value) {
    router.push('/personal')
  } else {
    showLoginDialog.value = true
  }
}

// 沐燊 7/7 · 登录成功回调
function onLoginSuccess(user) {
  if (user) {
    isLoggedIn.value = true
    userInfo.value = {
      nickname: user.nickname || user.phone || '喜事用户',
      avatar: user.avatar_url || ''
    }
  }
}

// 沐燊 7/7 · 自动定位（浏览器 Geolocation）
function autoLocate() {
  if (!navigator.geolocation) {
    showToast('当前环境不支持定位,请手动选择')
    showCityPicker.value = true
    return
  }
  showToast({ message: '定位中...', duration: 0, forbidClick: true })
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      showToast.clear()
      const lat = pos.coords.latitude.toFixed(2)
      const lng = pos.coords.longitude.toFixed(2)
      showToast(`已定位到 ${lat}, ${lng} 请选择最近城市`)
      showCityPicker.value = true
    },
    (err) => {
      showToast.clear()
      const msg = err.code === 1 ? '定位权限被拒绝' :
                  err.code === 2 ? '位置不可用' :
                  err.code === 3 ? '定位超时' : '定位失败'
      showToast(`${msg}, 请手动选择`)
      showCityPicker.value = true
    },
    { timeout: 5000, maximumAge: 60000 }
  )
}
const defaultAvatar = 'https://via.placeholder.com/44/cccccc/999999?text=U'

const notices = ref([
  '🎉 南阳首届集体婚礼招募中，名额有限，先到先得！',
  '💝 520.baby 告白气球活动上线，表白神器限时领取！',
  '🏪 甜蜜集市新入驻品牌：锦绣嫁衣全场8折优惠！',
  '📅 520世界告白日系列活动：全城联动，为爱发声！'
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

// 沐燊 7/7 21:40 规范 · Banner 重写为真实图片 · 5 张 (520盛典 + 集体婚礼 + 情人节 + 端午 + 城市联动)
const banners = ref([
  {
    id: 1,
    title: '喜事百科',
    sub: '与万人一起，为爱发声',
    tag: '火热报名',
    cover: '/assets/banner-wedding.jpg',
    link: '/confession/520'
  },
  {
    id: 2,
    title: '南阳首届集体婚礼',
    sub: '集体见证，甜蜜加倍',
    tag: '礼制大婚',
    cover: '/assets/banner-wedding.jpg',
    link: '/event/group-wedding'
  },
  {
    id: 3,
    title: '情人节专属定制',
    sub: '为TA准备一份特别的惊喜',
    tag: '甜蜜定制',
    cover: '/assets/banner-valentine.jpg',
    link: '/confession/valentine'
  },
  {
    id: 4,
    title: '端午甜蜜告白夜',
    sub: '共度传统佳节，传递甜蜜心意',
    tag: '端午佳节',
    cover: '/assets/banner-qixi.jpg',
    link: '/confession/dragon-boat'
  },
  {
    id: 5,
    title: '城市联动甜蜜计划',
    sub: '全城甜蜜联动，为爱加油',
    tag: '全城联动',
    cover: '/assets/banner-valentine.jpg',
    link: '/confession/city-link'
  }
])

const bannerSwipeRef = ref(null)
const bannerHover = ref(false)

function prevBanner() { bannerSwipeRef.value?.prev() }
function nextBanner() { bannerSwipeRef.value?.next() }

const videos = ref([
  {
    id: 1,
    title: '三书六礼 · 凤冠霞帔',
    cover: 'https://images.unsplash.com/photo-1520854221256-17451cc331d4?w=640&q=80',
    tag: '乐见'
  },
  {
    id: 2,
    title: '明制汉婚 · 红妆入梦',
    cover: 'https://images.unsplash.com/photo-1604017011826-d48b4a5ec185?w=640&q=80',
    tag: '乐见'
  }
])

// 沐燊 7/7 · 喜阅大轮播图数据 (复刻设计稿 section 9「喜册 Horizontal」 · 22:17 截图确认)
const xiceCards = ref([
  { id: 1, title: '结发为夫妻', tag: '喜册', cover: '/assets/card-hanwedding.jpg' },
  { id: 2, title: '百年好合', tag: '喜册', cover: '/assets/card-couple.jpg' },
  { id: 3, title: '花轿迎亲', tag: '喜册', cover: '/assets/card-market.jpg' },
  { id: 4, title: '合卺交杯', tag: '喜册', cover: '/assets/card-baby.jpg' },
  { id: 5, title: '明制大婚', tag: '乐见', cover: '/assets/card-hanwedding.jpg' },
  { id: 6, title: '凤冠霞帧', tag: '乐见', cover: '/assets/card-couple.jpg' }
])

const eventList = ref([
  { id: 1, date: '02-14', name: '情人节 · 浪漫告白专场', reminded: false },
  { id: 2, date: '05-20', name: '世界告白日 · 南阳集体婚礼仪式', reminded: false },
  { id: 3, date: '05-30', name: '「想见你」主题 · 专属约会企划', reminded: false },
  { id: 4, date: '07-07', name: '七夕节 · 中式浪漫盛典', reminded: false }
])

// 计算「还有 X 天」/ 「今天」/ 「已过 X 天」
// 用今年；已过则跨到明年
const today = new Date()
function daysLeftOf(dateStr) {
  const [m, d] = dateStr.split('-').map(Number)
  let target = new Date(today.getFullYear(), m - 1, d)
  if (target < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
    target = new Date(today.getFullYear() + 1, m - 1, d)
  }
  return Math.round((target - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / (1000 * 60 * 60 * 24))
}
eventList.value.forEach(e => { e.daysLeft = daysLeftOf(e.date) })
// 按剩余天数升序排，让最近的节日排前面
eventList.value.sort((a, b) => a.daysLeft - b.daysLeft)

// 沐燊 7/7 · 甜蜜喜事 · 6 大服务入口 (复刻设计稿 section 6 service-card · 整合原 section 6 6 个 emoji 入口)
// 2026-11-05 沐燊拍板 · 喜盟 · 生态联动(5 张横滑卡片 · 增值拓展品牌)
// 原 blissServices 6 卡拆分: 世界告白 + 头条情侣 → 沉浸社区(/community);
// 甜蜜集市 / 宝贝计划 → banner 下方主线入口; 匿名情书 / 白首契约 → 保留甜蜜服务 3D 轮播
// ecoBrands 已抽到 src/data/ecoBrands.js（首页与占位详情页共用同一份数据）

// 未央 2026-11-05 · Day 3：先用静态数据渲染首屏，接口成功后用后端 eco_brands 覆盖
const ecoBrands = ref(ecoBrandsStatic.slice())
const ecoLoaded = ref(false)
async function loadEcoBrands() {
  if (ecoLoaded.value) return
  try {
    const env = await ecoBrandsApi.list()
    if (env && Array.isArray(env.data) && env.data.length) {
      ecoBrands.value = env.data
      ecoLoaded.value = true
    }
  } catch (e) {
    console.warn('[home] 生态品牌后端不可用，保持静态数据', e && e.message)
  }
}

function onEcoClick(b) {
  // 沐燊 2026-11-05 19:01 · 喜途掘金已有完整版块(/lab-static/)，点卡片直接进完整版块，不做占位详情页
  if (b && b.direct) {
    window.location.href = b.direct
    return
  }
  // 2026-11-05 19:48 · 520.baby 喜事文化甜蜜经济产业联盟是主办方本身，不是加盟商，不进占位页
  if (b && b.noDetail) {
    showToast(`${b.title} · ${b.sub}`)
    return
  }
  // 其余 4 张生态卡进占位详情页 /eco/:slug（外链放在详情页里给）
  if (b && b.slug) {
    router.push(`/eco/${b.slug}`)
    return
  }
  showToast(`${b && b.title ? b.title : '生态伙伴'} · 敬请期待`)
}

function onEcoMore() {
  router.push('/bliss')
}

function onServiceClick(s) {
  showToast(`进入 ${s.title}`)
  router.push(s.route)
}

// 沐燊 7/8 11:54 · 甜蜜服务 3D 堆叠轮播 · 4张卡片 (顺序固定, 以 diff 公式表位 s3d-0/1/2/3)
const stack3dCards = ref([
  // id:0 → 当 active=0 时处于 s3d-0 (中间最前)
  { id: 0, title: '520全城告白盛典',     sub: '南阳首届集体婚礼 · 万人为爱发声', tag: '盛典', cover: '/assets/banner-wedding.jpg', route: '/event/group-wedding' },
  // id:1 → 当 active=0 时处于 s3d-1 (右侧后方)
  { id: 1, title: '头条情侣',            sub: '记录每一对恋人的高光时刻',         tag: '头条', cover: '/assets/3d-couple.jpg',     route: '/couple' },
  // id:2 → 当 active=0 时处于 s3d-2 (最后方, 几乎隐身)
  { id: 2, title: '匿名情书',            sub: '把爱藏进字里行间',                tag: '情书', cover: '/assets/3d-letter.jpg',     route: '/letter' },
  // id:3 → 当 active=0 时处于 s3d-3 (左侧后方)
  { id: 3, title: '世界告白',            sub: '让全世界听见你的心意',            tag: '告白', cover: '/assets/3d-confess.jpg',    route: '/confession' }
])

const stack3dActive = ref(0)
let stack3dTimer = null

function getStack3dClass(idx) {
  const total = stack3dCards.value.length
  const diff = ((idx - stack3dActive.value) % total + total) % total
  return diff
}

function setStack3dActive(i) {
  const total = stack3dCards.value.length
  stack3dActive.value = ((i % total) + total) % total
}

function stack3dNext() {
  setStack3dActive(stack3dActive.value + 1)
}

function stack3dPrev() {
  setStack3dActive(stack3dActive.value - 1)
}

function startStack3dAuto() {
  stack3dTimer = setInterval(stack3dNext, 4000)
}

function stopStack3dAuto() {
  clearInterval(stack3dTimer)
}

// 3D轮播触摸/拖拽
const stack3dWrap = ref(null)
let stack3dStartX = 0

// 沐燊 7/7 20:44 新增轮播 · 3D 下方 210px · 原四宫位置
const subCarouselSlides = ref([
  { id: 1, tag: '精选', title: '喜事百科', sub: '南阳首届集体婚礼 · 万人为爱发声', cover: '/assets/banner-wedding.jpg', route: '/event/group-wedding' },
  { id: 2, tag: '热门', title: '喜帖定制季', sub: '金箔手写送专属祝福', cover: '/assets/product-invitation.jpg', route: '/invitation/templates' },
  { id: 3, tag: '推荐', title: '锦绣嫁衣专场', sub: '龙凤褂/秀禾服/明制大婚', cover: '/assets/banner-dress.jpg', route: '/wedding-dress' },
  { id: 4, tag: '活动', title: '宝贝计划启航', sub: '记录孕育每一刻', cover: '/assets/service-baby.jpg', route: '/baby' }
])

function onSubCarouselClick(slide) {
  showToast(`进入 ${slide.title}`)
  router.push(slide.route)
}

onMounted(() => {
  maybeShowNewYearPopup()
  startStack3dAuto()
  
  if (stack3dWrap.value) {
    stack3dWrap.value.addEventListener('pointerdown', (e) => {
      stack3dStartX = e.clientX
      stopStack3dAuto()
      stack3dWrap.value.setPointerCapture(e.pointerId)
    })
    stack3dWrap.value.addEventListener('pointerup', (e) => {
      const dx = e.clientX - stack3dStartX
      if (Math.abs(dx) > 40) {
        dx > 0 ? stack3dPrev() : stack3dNext()
      }
      startStack3dAuto()
    })
  }
})

// 沐燊 7/7 · 甜蜜集市横滚卡片 (复刻设计稿 section 11 · 6+ 商品横滚)
const marketProducts = ref([
  { id: 1, title: '定制喜帖 · 金箔手写', tag: '热门', tagType: 'hot', sold: 328, cover: '/assets/product-invitation.jpg' },
  { id: 2, title: '520 告白气球套装', tag: '新品', tagType: 'new', sold: 562, cover: '/assets/product-home.jpg' },
  { id: 3, title: '锦绣嫁衣 · 龙凤褂', tag: '推荐', tagType: 'rec', sold: 215, cover: '/assets/product-dress1.jpg' },
  { id: 4, title: '福满喜宴 · 十大碗', tag: '套餐', tagType: 'set', sold: 184, cover: '/assets/product-banquet.jpg' },
  { id: 5, title: '金玉满堂 · 三金套装', tag: '热卖', tagType: 'hot', sold: 421, cover: '/assets/product-jewelry.jpg' },
  { id: 6, title: '十里红妆 · 婚品箱', tag: '套装', tagType: 'set', sold: 156, cover: '/assets/product-dowry.jpg' },
  { id: 7, title: '时光顾影 · 跟拍套餐', tag: '服务', tagType: 'rec', sold: 289, cover: '/assets/product-photo.jpg' },
  { id: 8, title: '爱溢满屋 · 喜糖礼盒', tag: '新品', tagType: 'new', sold: 198, cover: '/assets/product-home.jpg' }
])

function onMarketItemClick(p) {
  showToast(`${p.title} · 查看详情`)
  // Phase 2.5: 跳商品详情页
  // router.push(`/product/${p.id}`)
}

const onCityConfirm = ({ selectedOptions }) => {
  setCity({ name: selectedOptions[0].text, code: selectedOptions[0].value })
  showCityPicker.value = false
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
  await loadCities()
  loadEcoBrands()  // 不阻塞首屏：静态数据已在模板里

  setInterval(() => {
    currentNoticeIndex.value = (currentNoticeIndex.value + 1) % notices.value.length
  }, 4000)
})
</script>

<style scoped>
.home {
  background: #faf7f5;
  min-height: 100vh;
  padding-bottom: 5.625rem;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

/* 1. 顶部导航区 */
.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: #fff;
  border-bottom: 1px solid #f0e8e5;
  position: sticky;
  top: 0;
  z-index: 100;
}
.city-select {
  display: flex;
  align-items: center;
  gap: var(--xi-gap-xs);
  font-size: var(--xi-text-base);
  color: #666;
  cursor: pointer;
  min-width: 4.375rem;
}
.platform-title {
  font-size: var(--xi-text-base);
  color: #e85d75;
  font-weight: 700;
  text-align: center;
  flex: 1;
}
.news-entry {
  display: flex;
  align-items: center;
  gap: var(--xi-gap-xs);
  cursor: pointer;
  position: relative;
}
.news-label { font-size: var(--xi-text-base); color: #e85d75; }
.news-icon { font-size: var(--xi-text-xl); }
.unread-dot {
  position: absolute;
  top: -0.25rem;
  right: -0.25rem;
  width: 0.5rem;
  height: 0.5rem;
  background: #e85d75;
  border-radius: 50%;
  border: 2px solid #fff;
}

/* 2. 滚动公告区 */
.notice-bar {
  display: flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  background: transparent;
  gap: var(--xi-gap-md);
  cursor: pointer;
}
.notice-left { color: #e85d75; display: flex; align-items: center; }
.notice-scroll-wrapper { flex: 1; overflow: hidden; max-height: 1.5rem; }
.notice-text {
  font-size: var(--xi-text-base);
  color: #666;
  white-space: nowrap;
  display: inline-block;
  width: max-content;
  animation: noticeScroll 20s linear infinite;
}
@keyframes noticeScroll {
  0% { transform: translateX(100%); }
  100% { transform: translateX(-100%); }
}

/* 3. 用户登录区 */
.user-zone {
  display: flex;
  align-items: center;
  gap: var(--xi-gap-md);
  padding: 0.5rem 1rem;
  background: #fff;
  cursor: pointer;
}
.user-avatar .avatar-placeholder {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}
.user-info-row { display: flex; align-items: center; gap: var(--xi-gap-sm); flex: 1; min-width: 0; }
.username { font-size: var(--xi-text-md); font-weight: 600; color: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 7rem; }
.greeting { font-size: var(--xi-text-sm); color: #999; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.user-zone-arrow { flex-shrink: 0; opacity: 0.6; }

/* 4. 一级功能按钮区 · 沐燊 7/7 20:55 还原 (挑喜服/择吉日/发喜帖/订婚书) */
/* 2026-12-17 · 顶部喜事工具标签栏（7 项，可横滑） */
.wedding-tools {
  display: flex;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  background: #fff;
  border-top: 1px solid #f0e8e5;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.wedding-tools::-webkit-scrollbar { display: none; }
.wtool {
  flex: 0 0 auto;
  min-width: 3.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.4rem 0.35rem;
  border: 0;
  background: transparent;
  border-radius: 0.75rem;
  cursor: pointer;
  transition: transform 0.15s ease;
}
.wtool:active { transform: scale(0.94); }
/* 2026-12-17 19:03 沐燊：改为镂空线稿图标（默认空心 / 选中实心），去掉彩色底块 */
.wtool-icon {
  width: 2.25rem;
  height: 2.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.75rem;
  background: transparent;
  transition: transform 0.15s ease;
}
.wtool-label { font-size: var(--xi-text-sm); color: var(--ink, #333); font-weight: 500; white-space: nowrap; transition: color 0.15s ease; }
.wtool--on .wtool-label { color: var(--primary, #d2403c); font-weight: 600; }

.primary-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--xi-gap-sm);
  padding: 0.625rem 1rem;
  background: #fff;
  border-top: 1px solid #f0e8e5;
}
.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--xi-gap-xs);
  padding: 0.625rem 0;
  background: transparent;
  border-radius: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
}
.action-btn:active { transform: scale(0.96); }
.action-icon {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.625rem;
  background: var(--primary-light);
  color: var(--primary);
  transition: all 0.2s ease;
}
.action-icon svg { width: 1.375rem; height: 1.375rem; display: block; }
.action-btn span { font-size: var(--xi-text-sm); color: var(--ink, #333); font-weight: 500; }

/* 四种色彩变体 */
.action-btn--pink .action-icon   { background: var(--primary-light); color: var(--primary); }
.action-btn--orange .action-icon { background: var(--accent-light); color: #F5A623; }
.action-btn--red .action-icon    { background: #FEE2E8; color: #D63066; }
.action-btn--gold .action-icon   { background: #FFF4E0; color: #E69500; }
.action-btn--pink:active .action-icon   { background: var(--primary); color: #fff; }
.action-btn--orange:active .action-icon { background: #F5A623; color: #fff; }
.action-btn--red:active .action-icon    { background: #D63066; color: #fff; }
.action-btn--gold:active .action-icon   { background: #E69500; color: #fff; }

/* 4b. 功能标签栏 · 沐燊 7/11 新增 · 7/13 15:18 恢复 5 大板块 · 可滑动 · 世界告白日 5 字完整 */
.function-tags {
  display: flex;
  gap: 8px;
  padding: 0.5rem 0.6rem;
  background: #fff;
  border-top: 1px solid #f0e8e5;
  overflow-x: auto;
  scroll-snap-type: x proximity;
}
.function-tags::-webkit-scrollbar { display: none; }
.ftag-btn {
  flex-shrink: 0;
  min-width: 92px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1.5px solid #f0ece8;
  background: #fff;
  font-family: inherit;
  scroll-snap-align: start;
}
.ftag-btn:active { transform: scale(0.95); }
/* 沐燊 15:28 · 统一所有 icon 容器高度为 38px（与 v5 SVG 高度一致），保证 emoji 与 SVG 视觉等大 */
.ftag-icon {
  font-size: 24px;
  height: 38px;
  line-height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
}
/* 2026-07-12 沐燊 · 世界告白日标签图标:心形+信封 → 520 心形边框(红→粉红渐变) */
/* 沐燊 7/12 v5 保留 44×38px + 高度与其他 emoji 容器一致 (38px) → 主标题完美对齐 */
/* 2026-12-17 20:47 沐燊：摆摊货架 / 月亮 / 星星 线稿图标，尺寸与 emoji 容器对齐 */
.ftag-icon-svg {
  width: 30px;
  height: 30px;
  padding: 4px;
  box-sizing: content-box;
}
.ftag-icon-heart-520 {
  width: 44px;
  height: 38px;
  display: block;
  filter: drop-shadow(0 2px 4px rgba(233, 30, 99, 0.25));
}
.ftag-label {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  letter-spacing: 0.3px;
  white-space: nowrap;    /* 沐燊 15:18：世界告白日 5 字不能换行 */
}
.ftag-desc {
  font-size: 10px;
  color: #999;
  margin-top: 2px;
}
.ftag-market { border-color: #ffe0e6; }
.ftag-market .ftag-label { color: #C41E3A; }
.ftag-confess { border-color: #e0f0ff; }
.ftag-confess .ftag-label { color: #3b82f6; }
.ftag-journey { border-color: #fff0d0; }
.ftag-journey .ftag-label { color: #f59e0b; }
/* 沐燊 7/13 15:18 · 蜜月宇宙 + 喜事星球配色 */
.ftag-honeymoon { border-color: #d0eaff; }
.ftag-honeymoon .ftag-label { color: #0284c7; }
.ftag-planet { border-color: #e0d0ff; }
.ftag-planet .ftag-label { color: #6b21a8; }
/* 2026-11-05 · 主线 8 入口新增配色: 备婚百科 / 甜蜜地图 / 沉浸社区 / 宝贝计划 */
.ftag-guide { border-color: #e6f0e0; }
.ftag-guide .ftag-label { color: #4b7c2f; }
/* 2026-12-17 20:47 沐燊：甜蜜地图并入蜜月宇宙、沉浸社区入口已删除 */
.ftag-baby-plan { border-color: #fde8f3; }
.ftag-baby-plan .ftag-label { color: #d1478c; }
/* 沐燊 7/13 14:57 · 5 大板块入口增加蜜月宇宙 + 喜事星球 */

/* 5. 活动轮播Banner区 · 沐燊 7/7 21:40 完整规范全参数调整 */
.banner-section { padding: 0.75rem 0 0; }
.banner-swipe {
  width: 100%;
  height: 220px;              /* 规范: 固定高度 220px */
  position: relative;
}
.banner-item {
  position: relative;
  width: 100%;
  height: 220px;
  overflow: hidden;
  cursor: pointer;
}
.banner-item__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.banner-item__overlay {
  position: absolute;
  inset: 0;
  padding: 18px 22px 26px;    /* 规范: 上下50px, 底部18px */
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: linear-gradient(transparent 35%, rgba(0,0,0,0.6) 100%);
  color: #fff;
}
.banner-tag {
  display: inline-block;
  align-self: flex-start;
  padding: 3px 10px;           /* 规范: 标签内边距 3px 10px */
  border-radius: 12px;         /* 规范: 圆角 12px */
  background: rgba(255,255,255,0.18);
  backdrop-filter: blur(8px);
  font-size: 11px;             /* 规范: 标签文字 11px */
  font-weight: 500;
  margin-bottom: 8px;
  border: 0.5px solid rgba(255,255,255,0.3);
}
.banner-title {
  font-size: 22px;             /* 规范: 主标题 22px / 加粗 700 */
  font-weight: 700;
  margin-bottom: 4px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.4);
  line-height: 1.2;
}
.banner-sub {
  font-size: 14px;             /* 规范: 副标题 14px */
  opacity: 0.9;
  line-height: 1.4;
  text-shadow: 0 1px 3px rgba(0,0,0,0.35);
}

/* 圆点指示器 · 沐燊 7/7 21:40 从右下改到底部居中 */
.banner-swipe .van-swipe__indicators,
.banner-dots {
  display: flex;
  justify-content: center;     /* 规范: 底部居中 */
  align-items: center;
  gap: 4px;
  position: absolute;
  bottom: 12px;
  left: 0;
  right: 0;
}
.banner-swipe .van-swipe__indicator {
  width: 16px;                 /* 规范: 常态 16px */
  height: 3px;
  border-radius: 2px;
  background: rgba(255,255,255,0.4);
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
.banner-swipe .van-swipe__indicator--active {
  width: 20px;                 /* 规范: 激活态 20px */
  background: #fff;
}

/* 左右切换箭头 · 沐燊 7/7 21:40 规范 hover 显示 */
.banner-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(0,0,0,0.25);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 5;
  transition: all 0.2s ease;
  opacity: 0.8;
}
.banner-arrow:active { background: rgba(0,0,0,0.45); opacity: 1; }
.banner-arrow--left { left: 12px; }
.banner-arrow--right { right: 12px; }
/* hover 显示 · desktop 体验 */
@media (hover: hover) {
  .banner-section:hover .banner-arrow { opacity: 0.8; }
  .banner-arrow { opacity: 0; }
}

/* 6. 六大核心业务导航区 · 沐燊 7/7 拆除 · 整合进 section 10「甜蜜喜事」轮播区 */

/* 7. 喜闻板块 · 沐燊 7/7 22:10 删除含小猫咪的喜阅大轮播图 · 喜闻视频块占满整行 */
.content-section {
  display: grid;
  grid-template-columns: 1fr;       /* 单列·视频块占满整行 */
  gap: var(--xi-gap-md);
  padding: 0.75rem 1rem;
  background: #fff;
  margin-top: 0;
  width: 100%;
  box-sizing: border-box;
}
.content-video-side {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.sub-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  flex-shrink: 0;
}
/* 沐燊 7/8 06:47 · 字号统一 17px + 自动加粉红竖条 */
.sub-section-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--xi-ink-900, #1a1a1a);
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.sub-section-title::before {
  content: '';
  width: 3px;
  height: 16px;
  border-radius: 2px;
  background: var(--xi-gradient-primary, linear-gradient(135deg, #e8477c 0%, #c2185b 100%));
  flex-shrink: 0;
}
/* more-ellipsis · 7/8 沐燊统一为 xi-section-header__more 后删除 */
.video-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.video-swipe {
  flex: 1;
  height: 100% !important;
  min-height: 0;
}
.video-card { padding: 0 0.125rem; }
.video-cover {
  position: relative;
  border-radius: 0.5rem;
  overflow: hidden;
  background: #f0e8e5;
  width: 100%;
  aspect-ratio: 16 / 9;
}
.video-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  background: rgba(232,93,117,0.85);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--xi-text-md);
}
.video-tag {
  position: absolute;
  bottom: 0.375rem;
  left: auto;
  right: 0.5rem;
  background: rgba(232,93,117,0.85);
  color: #fff;
  font-size: var(--xi-text-xxs);
  padding: 0.125rem 0.5rem;
  border-radius: 0.5rem;
}
.video-title {
  font-size: var(--xi-text-sm);
  color: #333;
  margin-top: 0.5rem;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex-shrink: 0;
}

/* 7b. 喜阅大轮播图 · 沐燊 7/7 22:17 截图还原 · 复用设计稿 section 9 */
.xice-section {
  background: #fff;
  margin-top: 0;
  padding: var(--xi-gap-sm, 6px) 0 var(--xi-gap-md, 8px);  /* 沐燊 22:30 上下 padding 紧凑 */
}
.xice-item {
  flex: 0 0 140px;            /* 沐燊 22:30 减小: 180→140px */
  background: #fff;
  border-radius: var(--xi-radius-lg, 12px);
  overflow: hidden;
  cursor: pointer;
  scroll-snap-align: start;
  transition: transform 0.2s ease;
}
.xice-item:active { transform: scale(0.97); }
.xice-item__img {
  position: relative;
  width: 100%;
  aspect-ratio: 2 / 3;        /* 沐燊 22:30 减小: 3:4 → 2:3 · 高度更紧凑 */
  border-radius: var(--xi-radius-lg, 12px);
  overflow: hidden;
  background: var(--bg, #F7F5F3);
}
.xice-item__img img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.xice-item__tag {
  position: absolute; top: var(--xi-gap-xs, 4px); left: var(--xi-gap-xs, 4px);
  padding: 2px 6px;
  background: rgba(255,255,255,0.92);
  color: var(--primary, #E8567F);
  font-size: var(--xi-text-xxs, 10px);
  font-weight: 600;
  border-radius: var(--xi-radius-xs, 4px);
  backdrop-filter: blur(4px);
}
.xice-item__title {
  margin-top: var(--xi-gap-xs, 4px);
  font-size: var(--xi-text-sm, 12px);
  color: var(--ink, #2D2926);
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 8. 喜庆日历板块 · 横向卡片轨道（沐燊 7/7 设计 · 未央 7/7 落地） */
.calendar-section {
  padding: 0.75rem 0;
  background: #fff;
  margin-top: 0.75rem;
  width: 100%;
  box-sizing: border-box;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1rem;
  margin-bottom: 0.625rem;
}

/* 沐燊 7/7 20:44 · 喜闻/日历/集市 三双列板块内部间距统一 */
.xi-list-section {
  background: #fff;
  margin-top: 0;
  padding: 0.75rem 0 1rem;
  width: 100%;
  box-sizing: border-box;
}
.xi-list-section .section-header {
  /* 复用原有 .section-header + 加 18px 10px 上下间距按规范 */
  padding: 0 1rem 0.625rem;
}
/* 沐燊 7/8 06:47 · 标题统一改造 · 字号对齐甜蜜服务 (17px) + 自动加粉红竖条 */
.section-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--xi-ink-900);
  letter-spacing: 0.5px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.section-title::before {
  content: '';
  width: 3px;
  height: 16px;
  border-radius: 2px;
  background: var(--xi-gradient-primary, linear-gradient(135deg, #e8477c 0%, #c2185b 100%));
  flex-shrink: 0;
}

/* 横向滚动容器 */
.calendar-scroll {
  padding: 0 1rem;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  scroll-snap-type: x mandatory; /* 卡到边会自动吸附 */
}
.calendar-scroll::-webkit-scrollbar { display: none; }

/* 卡片轨道 */
.calendar-track {
  display: flex;
  gap: var(--xi-gap-md);
  padding-bottom: 0.25rem;
  /* 首卡加 padding-left 让用户知道「还能往左滑」— 沐燊原 CSS 缺这个 */
  padding-left: 0;
}

/* 单个日历卡片 */
.cal-item {
  flex: 0 0 140px;          /* 固定宽度，保证滑动手感 */
  background: var(--xi-pink-50); /* 浅粉底，柔和喜庆 */
  border-radius: var(--xi-radius-lg);
  padding: 0.875rem;
  box-shadow: var(--xi-shadow-sm);
  cursor: pointer;
  border-left: 3px solid var(--xi-pink-500); /* 左侧玫瑰粉线条 */
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  scroll-snap-align: start;  /* 配合 scroll-snap-type */
  display: flex;
  flex-direction: column;
  gap: var(--xi-gap-sm);
  min-height: 96px;          /* 统一高度，避免跳动 */
}
.cal-item:active {
  transform: scale(0.97);
  box-shadow: var(--xi-shadow-press);
}
/* selected/highlight 状态（首卡默认为「下一个」） */
.cal-item--today {
  background: linear-gradient(135deg, #fff5f7 0%, #fff0f5 100%);
  border-left-color: var(--xi-pink-600);
  box-shadow: var(--xi-shadow-md);
}

.cal-item__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.cal-item__date {
  font-size: var(--xi-text-lg);
  font-weight: 700;
  color: var(--xi-pink-500);
  letter-spacing: 0.5px;
}
.cal-item__bell {
  cursor: pointer;
  padding: var(--xi-gap-xs);
  border-radius: var(--xi-radius-sm);
  transition: background 0.2s;
}
.cal-item__bell:active { background: rgba(0,0,0,0.04); }
.cal-item__bell--on {
  animation: xi-bell-shake 0.5s ease;
}
@keyframes xi-bell-shake {
  0%, 100% { transform: rotate(0); }
  20% { transform: rotate(15deg); }
  40% { transform: rotate(-10deg); }
  60% { transform: rotate(8deg); }
  80% { transform: rotate(-5deg); }
}

.cal-item__name {
  font-size: var(--xi-text-md);
  font-weight: 600;
  color: var(--xi-ink-900);
  line-height: var(--xi-leading-tight);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}
.cal-item__days {
  font-size: var(--xi-text-xs);
  color: var(--xi-ink-400);
  display: flex;
  align-items: center;
  gap: var(--xi-gap-xs);
}
.cal-item__days b {
  color: var(--xi-pink-500);
  font-weight: 700;
  font-size: var(--xi-text-sm);
}
.cal-item__days--today {
  color: var(--xi-pink-600);
  font-weight: 600;
}

/* Skeleton loading (事件还没加载时) */
.calendar-skeleton-row {
  display: flex;
  gap: var(--xi-gap-md);
  padding: 0 1rem;
}
.calendar-skeleton-card {
  flex: 0 0 140px;
  height: 96px;
  border-radius: var(--xi-radius-lg);
  background: linear-gradient(90deg, #f5f5f5 25%, #ececec 50%, #f5f5f5 75%);
  background-size: 200% 100%;
  animation: xi-shimmer 1.4s ease-in-out infinite;
}
@keyframes xi-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* 10. 甜蜜喜事轮播区 · 沐燊 7/7 整合原 section 6 + 设计稿 service-card 横滚 */
.bliss-section {
  background: #fff;
  margin-top: var(--xi-gap-md, 8px);
}
.market-section-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: var(--xi-gap-md, 8px) 1rem var(--xi-gap-sm, 6px);
}
/* 沐燊 7/8 06:47 · 字号统一 17px + 自动加粉红竖条 */
.section-title-sm {
  font-size: 17px;
  font-weight: 700;
  color: var(--xi-ink-900, #1a1a1a);
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.section-title-sm::before {
  content: '';
  width: 3px;
  height: 16px;
  border-radius: 2px;
  background: var(--xi-gradient-primary, linear-gradient(135deg, #e8477c 0%, #c2185b 100%));
  flex-shrink: 0;
}

/* service-card · 6 大服务入口 · 设计稿 service-card 复刻 */
.service-card {
  flex: 0 0 200px;
  height: 110px;
  position: relative;
  border-radius: var(--xi-radius-lg, 12px);
  overflow: hidden;
  cursor: pointer;
  scroll-snap-align: start;
  transition: transform 0.2s ease;
  box-shadow: var(--xi-shadow-sm, 0 1px 2px rgba(232,71,124,0.06));
}
.service-card:active { transform: scale(0.97); }
.service-card__img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.service-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.65) 100%);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: var(--xi-gap-sm, 6px) var(--xi-gap-md, 8px);
  color: #fff;
}
.service-overlay__title {
  font-size: var(--xi-text-base, 13px);
  font-weight: 700;
  margin: 0 0 2px;
  text-shadow: 0 1px 2px rgba(0,0,0,0.3);
}
.service-overlay__sub {
  font-size: var(--xi-text-xxs, 10px);
  opacity: 0.92;
  margin: 0 0 var(--xi-gap-xs, 4px);
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.service-tag {
  position: absolute;
  top: var(--xi-gap-xs, 4px);
  left: var(--xi-gap-xs, 4px);
  padding: 2px 6px;
  background: rgba(255,255,255,0.92);
  color: var(--primary, #E8567F);
  font-size: var(--xi-text-xxs, 10px);
  font-weight: 600;
  border-radius: var(--xi-radius-xs, 4px);
  backdrop-filter: blur(4px);
}
/* 2026-11-05 · 喜盟 · 生态联动 · 5 张横滑卡片(无实拍图, 用品牌色块 + 印章字) */
.bliss-eco__lead {
  margin: 0 1rem var(--xi-gap-sm, 6px);
  font-size: 11.5px;
  line-height: 1.6;
  color: #8a7a78;
  letter-spacing: 0.2px;
}
.eco-card {
  flex: 0 0 156px;
  border-radius: var(--xi-radius-lg, 12px);
  overflow: hidden;
  background: #fff;
  cursor: pointer;
  scroll-snap-align: start;
  box-shadow: var(--xi-shadow-sm, 0 1px 3px rgba(232,71,124,0.10));
  border: 1px solid #f4ece9;
  transition: transform 0.2s ease;
}
.eco-card:active { transform: scale(0.97); }
.eco-card__cover {
  position: relative;
  /* 2026-11-05 19:35 沐燊反馈"没之前好看" -> 回退到首版画法：
     封面区 88px + logo 完整不裁剪 + 各张填满同一 600x360 画布
     (画布一致 => 5 张卡视觉中轴线一致, 但不靠压小 logo 来做等高) */
  height: 88px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  overflow: hidden;
}
/* 品牌 logo 封面：合作方提供图，脚本统一为 600x360 白底画布 */
.eco-card__logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  padding: 8px 8px 9px;
  box-sizing: border-box;
}
/* 底部品牌色条：用 gradient 字段做视觉系属区分 */
.eco-card__cover::after {
  content: '';
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 3px;
  background: var(--eco-accent, #f0d9df);
}
.eco-card__seal {
  font-family: 'Noto Serif SC', 'STSong', serif;
  font-size: 34px;
  font-weight: 900;
  color: rgba(255,255,255,0.95);
  text-shadow: 0 2px 6px rgba(0,0,0,0.18);
  letter-spacing: 2px;
}
/* 角标移到卡片正文行, 不再压在 logo 上(2026-11-05 19:48) */
.eco-card__badge {
  flex: 0 0 auto;
  padding: 1px 6px;
  border-radius: 8px;
  background: #fdf0f4;
  color: #a45a72;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.5;
}
.eco-card__body { padding: 8px 10px 10px; }
.eco-card__head {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 3px;
}
.eco-card__title {
  font-size: 13.5px;
  font-weight: 700;
  color: #2a2224;
  letter-spacing: 0.4px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.eco-card__sub {
  font-size: 10.5px;
  line-height: 1.5;
  color: #9a8b88;
  height: 32px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* 10b. 甜蜜集市商品横滚 · 设计稿 section 11 + F 横滚升级 */
.market-cards-section {
  background: #fff;
  padding-bottom: var(--xi-gap-md, 8px);
}
.market-item {
  flex: 0 0 150px;
  background: #fff;
  border-radius: var(--xi-radius-lg, 12px);
  overflow: hidden;
  cursor: pointer;
  scroll-snap-align: start;
  transition: transform 0.2s ease;
  border: 1px solid var(--rule, #EDE9E6);
}
.market-item:active { transform: scale(0.97); }
.market-item__img {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  background: var(--bg, #F7F5F3);
  overflow: hidden;
}
.market-item__img img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.market-item__tag {
  position: absolute; top: var(--xi-gap-xs, 4px); left: var(--xi-gap-xs, 4px);
  padding: 2px 6px;
  font-size: var(--xi-text-xxs, 10px);
  font-weight: 600;
  border-radius: var(--xi-radius-xs, 4px);
  backdrop-filter: blur(4px);
}
.market-item__tag--hot { background: rgba(232, 86, 127, 0.92); color: #fff; }
.market-item__tag--new { background: rgba(76, 175, 80, 0.92); color: #fff; }
.market-item__tag--rec { background: rgba(245, 166, 35, 0.92); color: #fff; }
.market-item__tag--set { background: rgba(156, 39, 176, 0.92); color: #fff; }
.market-item__title {
  margin-top: var(--xi-gap-sm, 6px);
  padding: 0 var(--xi-gap-sm, 6px);
  font-size: var(--xi-text-sm, 12px);
  color: var(--ink, #2D2926);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.market-item__meta {
  padding: 2px var(--xi-gap-sm, 6px) var(--xi-gap-sm, 6px);
  font-size: var(--xi-text-xxs, 10px);
  color: var(--muted, #9B9490);
}

/* 9. 底部导航栏 */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-around;
  height: 56px;             /* 沐燊 7/8 00:23 规范：导航底色容器固定 56px · 贴屏幕底 */
  background: var(--surface, #FFFFFF);
  border-top: 1px solid var(--rule, #EDE9E6);
  z-index: 200;
  padding: 6px 0 env(safe-area-inset-bottom, 0); /* 仅安全区适配 · 不再预留 28px */
  box-shadow: 0 -2px 8px rgba(232, 86, 127, 0.04);
}
.bottom-nav .nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;                   /* 设计稿标准 gap */
  flex: 1;
  height: 100%;
  cursor: pointer;
  padding: 4px 10px;
  color: var(--muted, #9B9490);
  font-size: var(--xi-text-xxs, 10px);   /* 设计稿底部 nav label 标准 10px */
  text-decoration: none;
  transition: color 0.2s;
}
.bottom-nav .nav-item:active { opacity: 0.6; }
.nav-svg {
  width: 22px;                /* 沐燊 7/8 00:00 规范：SVG 22×22px */
  height: 22px;
  color: currentColor;
  display: block;
  transition: color 0.2s;
}
.bottom-nav .nav-item:hover .nav-svg,
.bottom-nav .nav-item.router-link-active .nav-svg {
  color: var(--nav-active, #E8567F);
}
.nav-label {
  font-size: var(--xi-text-xxs, 10px);
  color: currentColor;
  white-space: nowrap;
  transition: color 0.2s;
}
.bottom-nav .nav-item:hover .nav-label,
.bottom-nav .nav-item.router-link-active .nav-label {
  color: var(--nav-active, #E8567F);
}
/* 沐燊 7/8 00:23 · 中央六边形悬浮主按钮（优化版本） */
.nav-center-slot {
  flex: 1;
  padding: 0;
  /* 占位 item 不响应点击，但中央按钮浮在上面 */
  pointer-events: none;
  position: relative;
}
.nav-center-btn {
  /* 固定 56×56 六边形 · 上下各 28px 双向偏移 */
  position: absolute;
  left: 50%;
  bottom: 0;       /* 贴导航栏底边 */
  /* 向上推 28px (按钮一半高度) → ·六边形上半翻探出导航栏 */
  transform: translate(-50%, -28px);
  width: 56px;
  height: 56px;
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
  background: linear-gradient(135deg, #E8567E, #C2185B);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 沐燊 7/8 00:23 规范：阴影 0 6px 20px rgba(232,86,127,0.4) */
  box-shadow: 0 6px 20px rgba(232, 86, 127, 0.4);
  /* 按压：scale(0.96) 弹跳缩放 */
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
  pointer-events: auto;
  z-index: 10;
  outline: none;
  padding: 0;
}
.nav-center-btn:active {
  transform: translate(-50%, -28px) scale(0.96);
  box-shadow: 0 4px 14px rgba(232, 86, 127, 0.45);
}
.nav-center-btn__char {
  /* 沐燊 7/8 00:23 修正：囍字 38px · 不是 32px */
  font-size: 38px;
  font-weight: 900;
  line-height: 1;
  color: #FFFFFF;
  font-family: 'Noto Serif SC', 'STSong', 'SimSun', serif;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  user-select: none;
}

/* 选中 tab 小圆点 · 沐燊 7/8 00:00 */
.nav-dot {
  display: block;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--nav-active, #E8567F);
  margin-top: 2px;
  transition: opacity 0.2s ease;
}

/* 底部公示区 */
.footer-zone {
  padding: 0.75rem 1rem 1rem;
  background: #faf7f5;
  text-align: center;
}
.footer-line {
  font-size: var(--xi-text-xxs);
  color: #bbb;
  line-height: 1.8;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--xi-gap-xs);
}
.footer-line a { color: #bbb; text-decoration: none; }
.footer-line a:hover { color: #e85d75; }
.sep { color: #ddd; }

/* 旧兼容 */
.sub-swipe, .sub-card, .card-cover, .card-tag, .card-title { display: none; }

/* ============================================================
   手机端全模块自适应 (<= 480px)
   ============================================================ */
@media (max-width: 480px) {
  .home { padding-bottom: 5.625rem; }

  /* 顶部导航 */
  .top-nav { padding: 0.625rem 0.75rem; }
  .platform-title { font-size: var(--xi-text-xs); }
  .city-select { font-size: var(--xi-text-sm); min-width: 0; gap: var(--xi-gap-xs); }
  .news-label { font-size: var(--xi-text-sm); }

  /* 滚动公告 */
  .notice-bar { padding: 0.25rem 0.75rem; }
  .notice-text { font-size: var(--xi-text-sm); }

  /* 用户区 */
  .user-zone { padding: 0.5rem 0.75rem; gap: var(--xi-gap-sm); }
  .username { font-size: var(--xi-text-base); }
  .greeting { font-size: var(--xi-text-xs); }

  /* 一级功能按钮 */
  .primary-actions { gap: var(--xi-gap-xs); padding: 0.5rem 0.75rem; }
  .action-btn { padding: 0.375rem 0; }
  .action-icon { font-size: var(--xi-text-3xl); }
  .action-btn span { font-size: var(--xi-text-xxs); }

  /* Banner · 沐燊 22:34 修复: 响应式断点不应覆盖 220px */
  .banner-section { padding: 0.5rem 0 0; }
  /* 不覆盖高度 · 与 220px 一致 */
  .banner-content { padding: 0; }
  .banner-left { gap: var(--xi-gap-xs); }
  .banner-title { font-size: var(--xi-text-xl); }
  .banner-sub { font-size: var(--xi-text-xs); }
  .banner-right { font-size: var(--xi-text-5xl); }
  .banner-eye { display: none; }

  /* 六大核心业务 */
  .nav-grid { padding: 0.75rem 0 0.5rem; margin-top: 0.5rem; }
  .nav-icon { font-size: var(--xi-text-4xl); }
  .nav-item span { font-size: var(--xi-text-xs); }
  .nav-item { padding: 0.5rem 0; gap: var(--xi-gap-xs); }

  /* 喜阅：双栏 -> 单栏 */
  .content-section {
    grid-template-columns: 1fr;
    gap: var(--xi-gap-lg);
    padding: 0.75rem 0.75rem;
  }
  .sub-section-header { margin-bottom: 0.375rem; }
  /* 沐燊 7/8 06:47 · 同步调整 mobile 标题字号 (17px不变,不要被 cover) */
  .sub-section-title { font-size: 17px; }
  .video-cover { aspect-ratio: 16 / 9; }
  .play-icon { width: 1.75rem; height: 1.75rem; font-size: var(--xi-text-sm); }
  .video-tag { font-size: var(--xi-text-xxs); }
  .video-title { font-size: var(--xi-text-xs); }
  .photo-cover { aspect-ratio: 4 / 3; }
  .photo-tag { font-size: var(--xi-text-xxs); }
  .photo-title { font-size: var(--xi-text-xxs); }

  /* 喜庆日历 */
  .calendar-section { padding: 0.75rem 0.75rem 5rem; }
  /* 沐燊 7/8 06:47 · mobile 标题仍保持 17px 统一 */
  .section-title { font-size: 17px; }
  .event-list { gap: var(--xi-gap-xs); }
  .event-item { padding: 0.375rem 0; }
  .event-date { font-size: var(--xi-text-xs); min-width: 2rem; }
  .event-name { font-size: var(--xi-text-sm); }
  .event-bell { padding: var(--xi-gap-xs); }

  /* 底部公示 */
  .footer-zone { padding: 0.5rem 0.75rem 0.75rem; }
  .footer-line { font-size: var(--xi-text-xxs); line-height: 1.6; }

  /* 底部导航 */
  .bottom-nav { height: 2.75rem; }
  .nav-label { font-size: var(--xi-text-xxs); }
  .center-hex { width: 2.75rem; height: 2.75rem; top: -1.375rem; font-size: var(--xi-text-md); }
}

/* ============================================================
   沐燊 7/8 07:03 · 横竖屏差异化适配
   - landscape (横屏): 默认样式 (56px 六边形 + 28px 探出)
   - portrait (竖屏): 六边形 48px + 探出 24px, Tab 最小宽度, 左右留白
   ============================================================ */
@media (orientation: portrait) and (max-width: 900px) {
  /* 1. 容器: 左右 12px 安全留白 (含 safe-area) */
  .bottom-nav {
    padding-left:  max(env(safe-area-inset-left, 0),  12px);
    padding-right: max(env(safe-area-inset-right, 0), 12px);
    padding-top:    0;
    padding-bottom: env(safe-area-inset-bottom, 0);
    height: 52px;
    align-items: stretch;
  }

  /* 2. 侧边 Tab · 锁定最小宽度 + 居中基线对齐 */
  .bottom-nav .nav-item {
    min-width: 60px;
    flex: 1 1 60px;
    padding: 6px 4px 8px;
    gap: 4px;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  /* 3. SVG / 文字 · 锁尺寸不压缩 */
  .nav-svg { width: 20px; height: 20px; flex-shrink: 0; }
  .nav-label {
    font-size: var(--xi-text-xxs, 10px);
    line-height: 1.2;
    flex-shrink: 0;
    letter-spacing: 0.5px;
  }

  /* 4. 中央六边形 · 竖屏缩小到 48px + 探出 24px */
  .nav-center-btn {
    width: 48px;
    height: 48px;
    transform: translate(-50%, -24px);
    box-shadow: 0 4px 14px rgba(232, 86, 127, 0.32);
  }
  .nav-center-btn:active {
    transform: translate(-50%, -24px) scale(0.96);
    box-shadow: 0 3px 10px rgba(232, 86, 127, 0.38);
  }
  .nav-center-btn__char { font-size: 32px; }
}

/* ============================================================
   🔒 手机端内容消失修复补丁
   ============================================================ */

/* 1. 强制 .van-overlay 全屏覆盖，禁止滚动穿透 */
.van-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  max-width: 100vw !important;
  max-height: 100vh !important;
  overflow: hidden !important;
  z-index: 999 !important;
}

/* 2. van-popup--center 手机端安全边界，禁止溢出 */
.van-popup--center {
  max-width: min(calc(100vw - 32px), 448px) !important;
  left: 16px !important;
  right: 16px !important;
  width: auto !important;
  margin: 0 auto !important;
  transform: translateY(-50%) !important;
}

/* 3. body/html 强制全宽，消除所有偏移根因 */
html, body {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  overflow-x: hidden !important;
  overflow-y: scroll !important;
}

/* 4. #app 强制全宽，撑满屏幕 */
#app {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  overflow-x: hidden !important;
}

/* 5. .home 主容器强制安全边界 */
.home {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  margin: 0 !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  overflow-x: hidden !important;
}

/* 6. 手机端 (<=480px) 绝对安全边界 */
@media (max-width: 480px) {
  html, body, #app, .home {
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    overflow-x: hidden !important;
  }

  /* 禁止任何元素产生横向溢出 */
  *, *::before, *::after {
    max-width: 100% !important;
    box-sizing: border-box !important;
  }

  /* 确保底部导航不被内容撑开 */
  .bottom-nav {
    left: 0 !important;
    right: 0 !important;
    width: 100% !important;
  }
}
/* 6. 甜蜜服务 3D 堆叠轮播 · 沐燊 7/8 11:54 · 4 个位置槽 (s3d-0/1/2/3) 4 张卡片无缝循环 */
.stack3d-section {
  background: #fff;
  margin-top: 0;
}
.stack3d-wrap {
  margin: 0 16px 34px;
  height: 210px;                                              /* 轮播区域高度 */
  position: relative;
  perspective: 900px;                                         /* 3D 透视距离, 数值越小透视越强 */
  perspective-origin: 50% 50%;                                /* 透视中心点 */
  -webkit-perspective: 900px;
  user-select: none;                                          /* 禁止选中文字 */
  -webkit-user-select: none;
  touch-action: pan-y;                                        /* 允许垂直滚动, 拦截水平滑动 */
}
.stack3d {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;                               /* 开启 3D 变换空间 */
  -webkit-transform-style: preserve-3d;
}
.stack3d-card {
  position: absolute;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(0,0,0,0.18);
  transition: all 0.55s cubic-bezier(0.25, 0.46, 0.45, 0.94); /* 切换动画 */
  cursor: pointer;
  backface-visibility: hidden;                                /* 背面不可见 */
  -webkit-backface-visibility: hidden;
}
.stack3d-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.stack3d-card__overlay {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  padding: 44px 16px 14px;
  background: linear-gradient(transparent 0%, rgba(0,0,0,0.55) 100%);
  color: white;
}
.stack3d-card__title {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 3px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.35);
}
.stack3d-card__sub {
  font-size: 12px;
  opacity: 0.9;
}
.stack3d-card__tag {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 10px;
  background: linear-gradient(135deg, #F5A623, #E8567F);     /* 暖金 → 玫瑰粉 */
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 6px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

/* ========== 4 个位置的 3D 变换参数 ========== */
/* s3d-0 = 最前面（当前激活卡片） */
.stack3d-card.s3d-0 {
  transform: translateZ(50px) scale(1);
  opacity: 1;
  z-index: 4;
  filter: brightness(1);
}
/* s3d-1 = 右侧后方 */
.stack3d-card.s3d-1 {
  transform: translateX(24%) translateZ(-25px) rotateY(-14deg) scale(0.84);
  opacity: 0.55;
  z-index: 2;
  filter: brightness(0.9);
}
/* s3d-2 = 最后方（最远最小最透明） */
.stack3d-card.s3d-2 {
  transform: translateZ(-60px) scale(0.74);
  opacity: 0.2;
  z-index: 1;
  filter: brightness(0.75);
}
/* s3d-3 = 左侧后方 */
.stack3d-card.s3d-3 {
  transform: translateX(-24%) translateZ(-25px) rotateY(14deg) scale(0.84);
  opacity: 0.55;
  z-index: 2;
  filter: brightness(0.9);
}

/* 3D 圆点指示器 */
.stack3d-dots {
  display: flex;
  justify-content: center;
  gap: 6px;
  position: absolute;
  bottom: -26px;
  left: 0; right: 0;
}
.stack3d-dots .dot {
  width: 6px;
  height: 6px;
  border-radius: 3px;
  background: #ddd;
  transition: all 0.3s;
  cursor: pointer;
}
.stack3d-dots .dot.active {
  width: 18px;
  background: linear-gradient(90deg, var(--gradient-start, #F5A623), var(--gradient-end, #E8567F));
  border-radius: 3px;
}

/* 6b. 喜事百科轮播 · 沐燊 7/9 14:09 改 尺寸与甜蜜服务 3D 堆叠完全一致 */
.sub-carousel-section {
  background: #fff;
}
.sub-carousel-wrap {
  margin: 0 16px 34px;       /* 与 3D 堆叠同样: 左右 16px / 下 34px */
  height: 210px;              /* 与 .stack3d-wrap 一致 */
}
.sub-carousel-swipe {
  width: 100%;
  height: 210px;
  border-radius: 16px;
  overflow: hidden;
}
.sub-carousel-card {
  width: 100%;
  height: 210px;
  position: relative;
  cursor: pointer;
}
.sub-carousel-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.sub-carousel-card__overlay {
  position: absolute;
  inset: 0;
  padding: 0 16px 26px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: linear-gradient(transparent 40%, rgba(0,0,0,0.55) 100%);
  color: #fff;
}
.sub-carousel-card__tag {
  display: inline-block;
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--gradient-start, #F5A623), var(--gradient-end, #E8567F));
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 6px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}
.sub-carousel-card__title {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 3px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.35);
}
.sub-carousel-card__sub {
  font-size: 12px;
  opacity: 0.9;
}
/* van-swipe 圆点位置 · 沐燊 7/7 21:17 规范与 3D 堆叠一致 · 距离卡片底部 26px */
.sub-carousel-swipe .van-swipe__indicators {
  bottom: 26px;
}
.sub-carousel-swipe .van-swipe__indicator {
  background: rgba(255,255,255,0.6);
}
.sub-carousel-swipe .van-swipe__indicator--active {
  background: var(--xi-pink-500, #e8477c);
}

</style>
