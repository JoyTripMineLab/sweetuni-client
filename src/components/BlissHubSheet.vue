<script setup>
/**
 * 喜盟抽屉 · BlissHubSheet
 * 2026-07-12 未央主理
 *
 * 功能:
 *   - 底部 Tab【喜盟】点击后弹出本抽屉
 *   - 7 个入口: 6 大子板块 + 1 个"返回首页"
 *   - 任意页面可唤起,真正"打通底部Tab和页面上方喜盟主板块关联"
 *
 * 用法:
 *   <BlissHubSheet v-model:show="showHub" />
 */
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const show = defineModel('show', { type: Boolean, default: false })

// 7 个入口 · 第 7 个是"返回首页"(任意子页面一键回主页)
const entries = [
  // 沐燊 7/12 21:45 优先级 B：好物发布入口（首要）
  { id: 'good-item',   icon: '🌱', title: '好物发布', sub: '发布你的喜事好物好物', tag: '新', route: '/good-item-publish', isHome: false },
  // 沐燊 7/12 22:05 优先级 D：草稿箱
  { id: 'drafts',     icon: '📭', title: '草稿箱', sub: '查看未完成的好物', tag: '本地', route: '/good-item-drafts', isHome: false },
  // P2（2026-11-06）：我的发布 + 审核通知（驳回原因 / 重投）
  { id: 'my-posts',   icon: '📮', title: '我的发布', sub: '查看审核状态与通知', tag: '新', route: '/my-posts', isHome: false },
  { id: 'market',     icon: '🏪', title: '甜蜜集市', sub: '婚庆好物一站购齐', tag: '热门', route: '/market',     isHome: false },
  { id: 'confession', icon: '💌', title: '世界告白', sub: '与万人一起为爱发声', tag: '浪漫', route: '/confession', isHome: false },
  { id: 'couple',     icon: '💑', title: '头条情侣', sub: '分享你们的甜蜜故事', tag: '社区', route: '/couple',     isHome: false },
  { id: 'letter',     icon: '✉️', title: '匿名情书', sub: '写给心里的那个人', tag: '私密', route: '/letter',     isHome: false },
  { id: 'baby',       icon: '👶', title: '宝贝计划', sub: '孕育新生记录点滴', tag: '孕育', route: '/baby',       isHome: false },
  { id: 'vow',        icon: '💍', title: '白首契约', sub: '订立婚书见证终身', tag: '仪式', route: '/vow',        isHome: false },
  // 第 7 项:返回首页
  { id: 'home',       icon: '🏠', title: '返回首页', sub: '回到喜盟主板块',     tag: '导航', route: '/',           isHome: true  }
]

function onPick(entry) {
  show.value = false
  // 延迟一下避免动画闪烁
  setTimeout(() => {
    if (entry.isHome && router.currentRoute.value.path === '/') {
      // 已经在首页:滚动到上方"喜盟"板块(需要 Home.vue 监听)
      window.dispatchEvent(new CustomEvent('bliss-hub:scroll-to-bliss'))
    } else {
      router.push(entry.route)
    }
  }, 120)
}
</script>

<template>
  <van-popup
    v-model:show="show"
    round
    position="bottom"
    :style="{ background: 'transparent', maxWidth: '414px', margin: '0 auto' }"
    closeable
    close-icon-position="top-right"
  >
    <div class="bliss-hub-sheet">
      <!-- 顶部标题 -->
      <div class="hub-header">
        <div class="hub-header__deco">囍</div>
        <div class="hub-header__title">喜盟</div>
        <div class="hub-header__sub">六大子板块 · 一键通达</div>
      </div>

      <!-- 7 入口网格 -->
      <div class="hub-grid">
        <div
          v-for="entry in entries"
          :key="entry.id"
          class="hub-entry"
          :class="{ 'hub-entry--home': entry.isHome }"
          @click="onPick(entry)"
        >
          <div class="hub-entry__icon">{{ entry.icon }}</div>
          <div class="hub-entry__title">{{ entry.title }}</div>
          <div class="hub-entry__sub">{{ entry.sub }}</div>
          <span class="hub-entry__tag">{{ entry.tag }}</span>
        </div>
      </div>

      <!-- 底部安全区 -->
      <div class="hub-safe"></div>
    </div>
  </van-popup>
</template>

<style scoped>
.bliss-hub-sheet {
  background: linear-gradient(180deg, #FFF5F7 0%, #FFFFFF 30%);
  border-radius: 24px 24px 0 0;
  padding: 20px 18px 0;
  max-height: 80vh;
  overflow-y: auto;
}

.hub-header {
  text-align: center;
  padding: 8px 0 20px;
  position: relative;
}
.hub-header__deco {
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 38px;
  height: 38px;
  background: linear-gradient(135deg, #E8567F, #C2185B);
  color: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(194, 24, 91, 0.3);
}
.hub-header__title {
  font-size: 20px;
  font-weight: 700;
  color: #2D2D2D;
  margin-top: 38px;
  letter-spacing: 2px;
}
.hub-header__sub {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
  letter-spacing: 1px;
}

.hub-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.hub-entry {
  position: relative;
  background: white;
  border-radius: 14px;
  padding: 16px 14px 14px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(232, 86, 127, 0.08);
}
.hub-entry:active {
  transform: scale(0.97);
}
.hub-entry--home {
  grid-column: span 2;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4EC 100%);
  border-color: rgba(232, 86, 127, 0.2);
  display: flex;
  align-items: center;
  text-align: left;
  padding: 14px 16px;
}
.hub-entry--home .hub-entry__icon {
  font-size: 26px;
  margin-right: 12px;
  margin-bottom: 0;
}
.hub-entry--home .hub-entry__title {
  font-size: 15px;
  margin-bottom: 2px;
}
.hub-entry--home .hub-entry__sub {
  font-size: 11px;
}
.hub-entry--home .hub-entry__tag {
  margin-left: auto;
}

.hub-entry__icon {
  font-size: 28px;
  margin-bottom: 6px;
}
.hub-entry__title {
  font-size: 13px;
  font-weight: 600;
  color: #2D2D2D;
  margin-bottom: 2px;
}
.hub-entry__sub {
  font-size: 10px;
  color: #999;
  line-height: 1.3;
  margin-bottom: 6px;
}
.hub-entry__tag {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(232, 86, 127, 0.1);
  color: #C2185B;
  font-size: 10px;
  font-weight: 500;
}

.hub-safe {
  height: 24px;
}
</style>