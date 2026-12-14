<!--
  EmptyState · 通用空状态组件（2026-07-09 未央）
  用法:
    <EmptyState v-if="events.length === 0 && !loading" type="events" />
    <EmptyState v-if="!loading" type="orders" title="还没有订单" tip="去逛逛商家挑一家" />
  类型预设:
    - events:   「还没有喜事」
    - orders:   「还没有订单」
    - favorites:「还没有收藏」
    - generic:  默认文案
-->
<template>
  <div class="empty-state">
    <div class="empty-emoji">{{ emoji }}</div>
    <div class="empty-title">{{ title }}</div>
    <div class="empty-tip">{{ tip }}</div>
    <div class="empty-actions" v-if="$slots.default">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: { type: String, default: 'generic' },
  title: { type: String, default: '' },
  tip: { type: String, default: '' }
})

const presets = {
  events:    { emoji: '🎉', title: '还没有喜事',     tip: '去喜事宇宙发布你的第一条喜事吧' },
  orders:    { emoji: '📋', title: '还没有订单',     tip: '去市场逛逛,挑一家心仪的商家' },
  favorites: { emoji: '⭐', title: '还没有收藏',     tip: '看到喜欢的可以点个收藏哦' },
  merchants: { emoji: '🏪', title: '该业态暂无商家', tip: '换个城市或业态试试' },
  dress:     { emoji: '👗', title: '还没找到喜欢的喜服', tip: '试试其他风格' },
  general:   { emoji: '🌸', title: '空空如也',       tip: '内容正在路上' },
  generic:   { emoji: '🌸', title: '空空如也',       tip: '稍后再来看看吧' }
}

const emoji = computed(() => presets[props.type]?.emoji || '🌸')
const title = computed(() => props.title || presets[props.type]?.title || '空空如也')
const tip   = computed(() => props.tip   || presets[props.type]?.tip   || '稍后再来看看吧')
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px 40px;
  text-align: center;
}
.empty-emoji {
  font-size: 56px;
  line-height: 1;
  margin-bottom: 16px;
  opacity: 0.8;
  /* 让 emoji 看起来"会呼吸" */
  animation: float 3s ease-in-out infinite;
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-6px); }
}
.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: #555;
  margin-bottom: 8px;
}
.empty-tip {
  font-size: 13px;
  color: #999;
  margin-bottom: 20px;
  line-height: 1.6;
  max-width: 240px;
}
.empty-actions :deep(.van-button) {
  min-width: 140px;
}
</style>