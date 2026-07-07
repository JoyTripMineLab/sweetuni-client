<script setup>
/**
 * 喜盟 AppLogo
 * 主体：双喜 (囍) 字 · 加粗居中 · 六边形外框 (寓意六合：东南西北上下)
 * 未央主理 · 2026-06-30 v2
 */
defineProps({
  size: { type: [Number, String], default: 52 },
  variant: { type: String, default: 'tabbar' }  // 'tabbar'(首选，中央按钮用)
})
</script>

<template>
  <svg
    :width="size" :height="size" viewBox="0 0 64 64"
    xmlns="http://www.w3.org/2000/svg"
    class="app-logo"
  >
    <!-- ─── 1. 六边形外框 (六合：东南西北 + 上下) ─── -->
    <!-- 平顶六边形，点 (8,32) (24,8) (56,8) ... 实际用标准六边形 -->
    <polygon points="20,4 44,4 60,32 44,60 20,60 4,32"
      fill="white"
      stroke="#c2185b"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <!-- 内描边：六边形里再画一圈淡的，形成"框中框" -->
    <polygon points="22,8 42,8 56,32 42,56 22,56 8,32"
      fill="none"
      stroke="#e8477c"
      stroke-width="1"
      stroke-opacity="0.5"
    />

    <!-- ─── 2. 主体 "囍" 字 ─── -->
    <!-- 真实中文"囍"字：上下结构，上面一个"喜"，下面一个"喜" -->
    <!-- 用嵌入的彩色 SVG 文字 -->
    <text
      x="32" y="46"
      text-anchor="middle"
      font-family="'Songti SC', 'STSong', 'SimSun', 'Noto Serif CJK SC', serif"
      font-size="36"
      font-weight="900"
      fill="url(#xiGradient)"
      style="letter-spacing: -2px;"
    >囍</text>

    <!-- ─── 3. 渐变定义 ─── -->
    <defs>
      <linearGradient id="xiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e8477c" />
        <stop offset="100%" stop-color="#c2185b" />
      </linearGradient>
    </defs>

    <!-- ─── 4. 顶部装饰：四瓣花（喜庆点缀） ─── -->
    <g transform="translate(32 9)">
      <circle r="2" fill="#e8477c" />
      <circle r="1.2" cx="-3" cy="0" fill="#ffd54f" />
      <circle r="1.2" cx="3" cy="0" fill="#ffd54f" />
      <circle r="1.2" cx="0" cy="-3" fill="#ffd54f" />
      <circle r="1.2" cx="0" cy="3" fill="#ffd54f" />
    </g>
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
