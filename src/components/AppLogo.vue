<script setup>
/**
 * 喜盟 AppLogo · v3
 * 沐燊 7/7 22:59 设计 · 双喜 + M monogram 融合
 * 上半: 两个"喜"字(红色描边空心)
 * 下半: "M"字母(黄色实心)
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
    <!-- ─── 1. 上半: 双「喜」字 (红色描边空心) ─── -->
    <!-- 左"喜" -->
    <g transform="translate(8 4)">
      <!-- 士: 一 + 士 -->
      <line x1="2" y1="2" x2="14" y2="2" stroke="#c2185b" stroke-width="2.5" stroke-linecap="round" />
      <line x1="3" y1="7" x2="13" y2="7" stroke="#c2185b" stroke-width="2.5" stroke-linecap="round" />
      <line x1="6" y1="5" x2="6" y2="10" stroke="#c2185b" stroke-width="2.5" stroke-linecap="round" />
      <line x1="10" y1="5" x2="10" y2="10" stroke="#c2185b" stroke-width="2.5" stroke-linecap="round" />
      <!-- 口 (上半) -->
      <path d="M2 13 H14 V18 H2 Z" fill="none" stroke="#c2185b" stroke-width="2.5" stroke-linejoin="round" />
      <!-- 口 (下半, 更宽) -->
      <path d="M1 22 H15 V30 H1 Z" fill="none" stroke="#c2185b" stroke-width="2.5" stroke-linejoin="round" />
    </g>
    <!-- 右"喜" -->
    <g transform="translate(34 4)">
      <line x1="2" y1="2" x2="14" y2="2" stroke="#c2185b" stroke-width="2.5" stroke-linecap="round" />
      <line x1="3" y1="7" x2="13" y2="7" stroke="#c2185b" stroke-width="2.5" stroke-linecap="round" />
      <line x1="6" y1="5" x2="6" y2="10" stroke="#c2185b" stroke-width="2.5" stroke-linecap="round" />
      <line x1="10" y1="5" x2="10" y2="10" stroke="#c2185b" stroke-width="2.5" stroke-linecap="round" />
      <path d="M2 13 H14 V18 H2 Z" fill="none" stroke="#c2185b" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M1 22 H15 V30 H1 Z" fill="none" stroke="#c2185b" stroke-width="2.5" stroke-linejoin="round" />
    </g>

    <!-- ─── 2. 下半: "M" monogram (黄色实心) ─── -->
    <!-- M 字形 · 黄底实心 · 居中 -->
    <path
      d="M 18 60
         L 18 40
         L 24 40
         L 32 54
         L 40 40
         L 46 40
         L 46 60
         L 41 60
         L 41 47
         L 34 60
         L 30 60
         L 23 47
         L 23 60
         Z"
      fill="#ffd54f"
      stroke="#e69500"
      stroke-width="0.5"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
.app-logo {
  display: inline-block;
  filter: drop-shadow(0 2px 6px rgba(194, 24, 91, 0.25));
  transition: transform 0.2s ease;
}
.app-logo:active {
  transform: scale(0.95);
}
</style>