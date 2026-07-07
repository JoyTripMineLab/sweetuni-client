<script setup>
/**
 * 喜盟 AppLogo · v5
 * 沐燊 7/7 23:32: 直接生成创意囍字
 * 双喜字 + 圆角方框 + 渐变粉底
 */
defineProps({
  size: { type: [Number, String], default: 52 },
  variant: { type: String, default: 'tabbar' }
})
</script>

<template>
  <svg
    :width="size" :height="size" viewBox="0 0 64 64"
    xmlns="http://www.w3.org/2000/svg"
    class="app-logo"
  >
    <defs>
      <linearGradient id="xi-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#E8567F" />
        <stop offset="100%" stop-color="#C2185B" />
      </linearGradient>
    </defs>
    <!-- 背景圆角方框 -->
    <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#xi-bg)" />
    <!-- 囍字 (白色手写体) -->
    <text
      x="32" y="44"
      text-anchor="middle"
      font-size="32"
      font-weight="900"
      font-family="'Noto Serif SC','STSong','SimSun','Songti SC',serif"
      fill="white"
      stroke="rgba(255,255,255,0.3)"
      stroke-width="0.5"
    >囍</text>
  </svg>
</template>

<style scoped>
.app-logo {
  display: inline-block;
  filter: drop-shadow(0 2px 6px rgba(194, 24, 91, 0.3));
  transition: transform 0.2s ease;
}
.app-logo:active {
  transform: scale(0.95);
}
</style>