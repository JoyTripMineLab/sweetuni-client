<script setup>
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
      <linearGradient id="xi-hex-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#E8567F" />
        <stop offset="100%" stop-color="#C2185B" />
      </linearGradient>
    </defs>
    <!-- 六边形底 -->
    <polygon
      points="32,2 60,18 60,46 32,62 4,46 4,18"
      fill="url(#xi-hex-bg)"
    />
    <!-- 囍字居中 -->
    <text
      x="32" y="44"
      text-anchor="middle"
      dominant-baseline="middle"
      font-size="30"
      font-weight="900"
      font-family="'Noto Serif SC','STSong','SimSun','Songti SC',serif"
      fill="white"
    >囍</text>
  </svg>
</template>

<style scoped>
.app-logo {
  display: inline-block;
  filter: drop-shadow(0 2px 6px rgba(194, 24, 91, 0.3));
  transition: transform 0.2s ease;
}
.app-logo:active { transform: scale(0.95); }
</style>