<script setup>
// 沉浸社区 · 2026-11-05 沐燊主页改版
// 承接原「喜盟」服务卡里的「世界告白」「头条情侣」两张卡(迁入本页, 不再放在首页生态联动区)
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { safeBack } from '../utils/safeStorage'

const router = useRouter()

// 两大主入口(迁移自首页喜盟服务卡)
const featured = [
  {
    id: 'confess',
    title: '世界告白',
    sub: '与万人一起为爱发声',
    desc: '写一封公开的心事，让整座城市替你转达。',
    tag: '万人共鸣',
    route: '/confession',
    gradient: 'linear-gradient(135deg, #ffd3e0 0%, #e8567f 100%)',
    seal: '白'
  },
  {
    id: 'couple',
    title: '头条情侣',
    sub: '分享你们的甜蜜故事',
    desc: '把两个人的日常写进头条，让幸福被看见。',
    tag: '甜蜜头条',
    route: '/couple',
    gradient: 'linear-gradient(135deg, #ffe2c4 0%, #d98324 100%)',
    seal: '侣'
  }
]

// 社区其它玩法
const moreEntries = [
  { id: 'letter', icon: '✉️', title: '匿名情书', sub: '写给心里的那个人', route: '/letter' },
  { id: 'feed', icon: '🌟', title: '喜事宇宙', sub: '大大小小的喜事都记下来', route: '/feed' },
  { id: 'planet', icon: '🪐', title: '喜事星球', sub: '沉浸式喜事社区', route: '/planet' },
  { id: '520', icon: '💗', title: '世界告白日', sub: '520 全球告白 IP', route: '/520' }
]

function go(route) {
  router.push(route)
}

function onMore(route) {
  if (!route) {
    showToast('敬请期待')
    return
  }
  go(route)
}

function back() {
  safeBack(router)
}
</script>

<template>
  <div class="community-page">
    <div class="cm-header">
      <button class="cm-back" aria-label="返回" @click="back">‹</button>
      <span class="cm-title">沉浸社区</span>
      <span class="cm-back cm-back--ghost"></span>
    </div>

    <div class="cm-hero">
      <div class="cm-hero__mark">囍</div>
      <div class="cm-hero__text">
        <h1 class="cm-hero__title">沉浸社区</h1>
        <p class="cm-hero__sub">把心事放进人海，让万人替你见证。</p>
      </div>
    </div>

    <!-- 两大主入口: 世界告白 / 头条情侣 (2026-11-05 从首页喜盟迁入) -->
    <div class="cm-block">
      <div class="cm-block__title"><i></i>社区主场景</div>
      <div class="cm-featured">
        <div
          v-for="f in featured"
          :key="f.id"
          class="cm-card"
          @click="go(f.route)"
        >
          <div class="cm-card__cover" :style="{ background: f.gradient }">
            <span class="cm-card__seal">{{ f.seal }}</span>
            <span class="cm-card__tag">{{ f.tag }}</span>
          </div>
          <div class="cm-card__body">
            <div class="cm-card__title">{{ f.title }}</div>
            <div class="cm-card__sub">{{ f.sub }}</div>
            <p class="cm-card__desc">{{ f.desc }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 其它玩法 -->
    <div class="cm-block">
      <div class="cm-block__title"><i></i>更多社区玩法</div>
      <div class="cm-grid">
        <button
          v-for="m in moreEntries"
          :key="m.id"
          class="cm-grid__item"
          @click="onMore(m.route)"
        >
          <span class="cm-grid__icon">{{ m.icon }}</span>
          <span class="cm-grid__title">{{ m.title }}</span>
          <span class="cm-grid__sub">{{ m.sub }}</span>
        </button>
      </div>
    </div>

    <div class="cm-footer">520.baby · 甜蜜联盟 · 沉浸社区</div>
  </div>
</template>

<style scoped>
.community-page {
  min-height: 100vh;
  background: #fdf7f4;
  padding-bottom: 2rem;
}
.cm-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 46px;
  padding: 0 10px;
  background: #fff;
  border-bottom: 1px solid #f2e7e3;
}
.cm-title {
  font-size: 16px;
  font-weight: 700;
  color: #2a2224;
  letter-spacing: 0.5px;
}
.cm-back {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  font-size: 24px;
  line-height: 1;
  color: #8a4b5e;
  cursor: pointer;
}
.cm-back--ghost {
  pointer-events: none;
}
.cm-hero {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 18px 18px;
  background: linear-gradient(135deg, #fff3f6 0%, #fde7ec 100%);
  border-bottom: 1px solid #f6e2e6;
}
.cm-hero__mark {
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  border-radius: 14px;
  background: linear-gradient(135deg, #e8477c 0%, #c2185b 100%);
  color: #fff;
  font-family: 'Noto Serif SC', 'STSong', serif;
  font-size: 30px;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(200, 32, 90, 0.22);
}
.cm-hero__title {
  margin: 0 0 4px;
  font-family: 'Noto Serif SC', 'STSong', serif;
  font-size: 20px;
  font-weight: 700;
  color: #2a2224;
  letter-spacing: 1px;
}
.cm-hero__sub {
  margin: 0;
  font-size: 12px;
  color: #96797d;
  letter-spacing: 0.3px;
}
.cm-block {
  margin-top: 10px;
  background: #fff;
  padding: 12px 0 14px;
}
.cm-block__title {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 14px 10px;
  font-size: 15px;
  font-weight: 700;
  color: #2a2224;
}
.cm-block__title i {
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: linear-gradient(135deg, #e8477c 0%, #c2185b 100%);
}
.cm-featured {
  display: flex;
  gap: 10px;
  padding: 0 14px;
  overflow-x: auto;
}
.cm-featured { scrollbar-width: none; -ms-overflow-style: none; }
.cm-featured::-webkit-scrollbar { display: none; }
.cm-card {
  flex: 0 0 220px;
  border: 1px solid #f2e7e3;
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s ease;
  background: #fff;
}
.cm-card:active { transform: scale(0.98); }
.cm-card__cover {
  position: relative;
  height: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cm-card__seal {
  font-family: 'Noto Serif SC', 'STSong', serif;
  font-size: 40px;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.96);
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
}
.cm-card__tag {
  position: absolute;
  top: 7px;
  right: 7px;
  padding: 1px 7px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.92);
  color: #a44a63;
  font-size: 10px;
  font-weight: 600;
}
.cm-card__body { padding: 9px 11px 11px; }
.cm-card__title {
  font-size: 14.5px;
  font-weight: 700;
  color: #2a2224;
  letter-spacing: 0.5px;
}
.cm-card__sub {
  margin-top: 2px;
  font-size: 11px;
  color: #b3949a;
}
.cm-card__desc {
  margin: 7px 0 0;
  font-size: 11px;
  line-height: 1.55;
  color: #8e7b7d;
}
.cm-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 0 14px;
}
.cm-grid__item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 12px 12px 13px;
  border: 1px solid #f3eae6;
  border-radius: 12px;
  background: #fffdfc;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  transition: transform 0.2s ease;
}
.cm-grid__item:active { transform: scale(0.97); }
.cm-grid__icon { font-size: 20px; line-height: 1; }
.cm-grid__title {
  font-size: 13px;
  font-weight: 600;
  color: #332a2c;
}
.cm-grid__sub {
  font-size: 10.5px;
  color: #a3938f;
  line-height: 1.4;
}
.cm-footer {
  margin-top: 18px;
  text-align: center;
  font-size: 10.5px;
  color: #c1b0ac;
  letter-spacing: 0.6px;
}
</style>
