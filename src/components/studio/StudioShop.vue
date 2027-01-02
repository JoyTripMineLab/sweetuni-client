<!-- 喜事片场 · 商城（专业创作包） -->
<template>
  <div class="shop">
    <div class="shop-hero">
      <div class="sh-title">专业创作包</div>
      <div class="sh-desc">成套分镜方案 + 角色 + 提示词模板，婚礼大屏 3–5 分钟长片专用。</div>
    </div>
    <div v-for="p in packs" :key="p.id" class="pack" @click="tip(p)">
      <div class="pack-head">
        <div class="pack-name">{{ p.name }}</div>
        <van-icon name="lock" size="15" color="#c9a35a" />
      </div>
      <div class="pack-desc">{{ p.desc }}</div>
      <div class="pack-foot">
        <span class="pack-meta">含 {{ p.count }} 套方案</span>
        <span class="pack-state">P1 开放</span>
      </div>
    </div>
    <div class="foot">P0 阶段全部专业包未开放，先用 12 套免费模板；开放后按登录 / 会员解锁。</div>
  </div>
</template>

<script setup>
import { showToast } from 'vant'
import { FILM_PRO_PACKS } from '../../data/film-templates'

const packs = FILM_PRO_PACKS
function tip(p) { showToast({ message: '「' + p.name + '」P1 开放，敬请期待', duration: 1500 }) }
</script>

<style scoped>
.shop-hero { background: linear-gradient(140deg, #7a4a35, #c08a5a); color: #fff; border-radius: 14px; padding: 16px; margin-bottom: 14px; }
.sh-title { font-size: 16px; font-weight: 800; }
.sh-desc { font-size: 12px; opacity: .9; margin-top: 6px; line-height: 1.6; }
.pack { background: #fff; border: 1px solid #f2e7e2; border-radius: 12px; padding: 13px; margin-bottom: 10px; }
.pack-head { display: flex; align-items: center; justify-content: space-between; }
.pack-name { font-size: 14px; font-weight: 700; color: #3a2b26; }
.pack-desc { font-size: 12px; color: #8d7a72; margin-top: 5px; line-height: 1.55; }
.pack-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 9px; }
.pack-meta { font-size: 11px; color: #b3a096; }
.pack-state { font-size: 11px; color: #b3832f; background: #fdf3e2; padding: 2px 8px; border-radius: 8px; }
.foot { font-size: 11px; color: #a08d85; text-align: center; padding: 10px 6px; line-height: 1.6; }
</style>
