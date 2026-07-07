<script setup>
/**
 * 喜盟 AppLogo · v4
 * 沐燊 7/7 22:59 设计 · 双 M + 红横杠 复古徽章
 * 用 PNG 位图替换 SVG (minimax image-01 生成 + 待通明/同舟精确还原)
 */
defineProps({
  size: { type: [Number, String], default: 52 },
  variant: { type: String, default: 'tabbar' }
})
</script>

<template>
  <img
    :width="size" :height="size"
    src="/assets/app-logo-jm.png"
    alt="喜盟"
    class="app-logo"
    draggable="false"
  />
</template>

<style scoped>
.app-logo {
  display: inline-block;
  object-fit: contain;
  filter: drop-shadow(0 2px 6px rgba(194, 24, 91, 0.25));
  transition: transform 0.2s ease;
}
.app-logo:active {
  transform: scale(0.95);
}
</style>