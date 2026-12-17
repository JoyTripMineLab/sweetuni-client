<!-- WeddingToolIcon.vue · 顶部喜事工具栏图标（未央 2026-12-17 19:03 初版 / 20:52 按沐燊提供的参考图重绘）
     参考版：暖红 + 米金扁平圆角造型，只保留核心识别元素（日历17+吉、礼盒三金、妆奁箱、喜服、喜帖、圆桌灯笼、婚书印章、遮阳伞、伴手礼）。
     默认镂空线稿，选中态实心填充（.wti--on）。
-->
<template>
  <svg class="wti" :class="{ 'wti--on': active }" :width="size" :height="size" viewBox="0 0 32 32"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <!-- 1 择吉日：日历 + 17 + 吉 -->
    <g v-if="name === 'lucky'">
      <g class="line">
        <rect class="s-red" x="3.5" y="6" width="25" height="23" rx="3.5" />
        <line class="s-red" x1="3.5" y1="12.4" x2="28.5" y2="12.4" />
        <line class="s-red" x1="9.5" y1="2.8" x2="9.5" y2="7.4" />
        <line class="s-red" x1="22.5" y1="2.8" x2="22.5" y2="7.4" />
        <text class="t-red t-day" x="12" y="25">{{ day }}</text>
        <circle class="s-red" cx="23.4" cy="22.6" r="5.1" />
        <text class="t-red t-han" x="23.4" y="25.5">吉</text>
      </g>
      <g class="solid">
        <rect class="f-cream" x="3.5" y="6" width="25" height="23" rx="3.5" />
        <path class="f-red" d="M3.5 9.5a3.5 3.5 0 0 1 3.5-3.5h18a3.5 3.5 0 0 1 3.5 3.5v3.4H3.5Z" />
        <rect class="f-gold" x="7.9" y="3.2" width="3.4" height="5" rx="1.7" />
        <rect class="f-gold" x="20.9" y="3.2" width="3.4" height="5" rx="1.7" />
        <text class="t-red t-day" x="12" y="25.2">{{ day }}</text>
        <circle class="f-cream" stroke="#d2403c" stroke-width="1.4" cx="23.4" cy="22.6" r="5.1" />
        <text class="t-red t-han" x="23.4" y="25.5">吉</text>
      </g>
    </g>

    <!-- 2 备聘礼：礼盒 + 三金 -->
    <g v-else-if="name === 'betro'">
      <g class="line">
        <rect class="s-red" x="2.8" y="11" width="20" height="5.6" rx="1.8" />
        <rect class="s-red" x="4.6" y="16.6" width="16.4" height="11" rx="2" />
        <line class="s-gold" x1="12.8" y1="11" x2="12.8" y2="27.4" />
        <path class="s-gold" d="M12.8 11c-3.2-4.2-8-2.4-6.4 0 1.2 1.9 4.2 1.6 6.4 0Z" />
        <path class="s-gold" d="M12.8 11c3.2-4.2 8-2.4 6.4 0-1.2 1.9-4.2 1.6-6.4 0Z" />
        <ellipse class="s-gold" cx="24.6" cy="22.2" rx="4.2" ry="1.9" />
        <circle class="s-gold" cx="24.6" cy="22.2" r="1.1" />
        <ellipse class="s-gold" cx="20.4" cy="25.2" rx="4.2" ry="1.9" />
        <circle class="s-gold" cx="20.4" cy="25.2" r="1.1" />
        <ellipse class="s-gold" cx="25.2" cy="26" rx="3.6" ry="1.7" />
      </g>
      <g class="solid">
        <rect class="f-red" x="2.8" y="11" width="20" height="5.6" rx="1.8" />
        <rect class="f-red" x="4.6" y="16.6" width="16.4" height="11" rx="2" />
        <rect class="f-cream" x="11.3" y="11" width="3" height="16.6" />
        <path class="f-cream" d="M12.8 11c-3.2-4.2-8-2.4-6.4 0 1.2 1.9 4.2 1.6 6.4 0Z" />
        <path class="f-cream" d="M12.8 11c3.2-4.2 8-2.4 6.4 0-1.2 1.9-4.2 1.6-6.4 0Z" />
        <ellipse class="f-gold" cx="24.6" cy="22.2" rx="4.2" ry="1.9" />
        <ellipse class="f-light" cx="24.6" cy="22.2" rx="2.8" ry="1" />
        <ellipse class="f-gold" cx="20.4" cy="25.2" rx="4.2" ry="1.9" />
        <ellipse class="f-light" cx="20.4" cy="25.2" rx="2.8" ry="1" />
        <ellipse class="f-gold" cx="25.2" cy="26" rx="3.6" ry="1.7" />
        <ellipse class="f-light" cx="25.2" cy="26" rx="2.3" ry="0.9" />
      </g>
    </g>

    <!-- 3 置嫁妆：妆奁箱 -->
    <g v-else-if="name === 'dowry'">
      <g class="line">
        <path class="s-red" d="M10 10.5V6.8a3.2 3.2 0 0 1 3.2-3.2h5.6a3.2 3.2 0 0 1 3.2 3.2v3.7" />
        <rect class="s-cream" x="6.6" y="10.5" width="18.8" height="6.2" rx="2.4" />
        <rect class="s-red" x="3.6" y="16" width="24.8" height="11.4" rx="3" />
        <line class="s-gold" x1="4.4" y1="20.4" x2="27.6" y2="20.4" />
        <circle class="s-gold" cx="16" cy="20.4" r="2.4" />
      </g>
      <g class="solid">
        <path d="M10 10.5V6.8a3.2 3.2 0 0 1 3.2-3.2h5.6a3.2 3.2 0 0 1 3.2 3.2v3.7" stroke="#d2403c" stroke-width="2.6" fill="none" />
        <rect class="f-cream" x="6.6" y="10.5" width="18.8" height="6.2" rx="2.4" />
        <rect class="f-red" x="3.6" y="16" width="24.8" height="11.4" rx="3" />
        <line class="s-gold" x1="4.4" y1="20.4" x2="27.6" y2="20.4" stroke-width="1.6" stroke="#d9b47e" />
        <circle class="f-gold" cx="16" cy="20.4" r="2.4" />
        <circle class="f-cream" cx="16" cy="20.4" r="1.1" />
      </g>
    </g>

    <!-- 4 挑喜服：喜服 -->
    <g v-else-if="name === 'dress'">
      <g class="line">
        <path class="s-red" d="M12.4 4.6 16 8.4l3.6-3.8 4 2.4 2.3 6.4-3.8 1.9-1.2-2.4v4.1H10.9v-4.1l-1.2 2.4-3.8-1.9 2.3-6.4Z" />
        <path class="s-red" d="M11 17h10l4.8 9.6c-6.5 1.7-13.1 1.7-19.6 0Z" />
        <path class="s-gold" d="M12.4 4.6 16 8.4l3.6-3.8" />
        <line class="s-gold" x1="10.8" y1="17" x2="21.2" y2="17" />
        <path class="s-gold" d="M13.6 19.4 11.6 27.6M18.4 19.4l2 8.2" />
      </g>
      <g class="solid">
        <path class="f-red" d="M12.4 4.6 16 8.4l3.6-3.8 4 2.4 2.3 6.4-3.8 1.9-1.2-2.4v4.1H10.9v-4.1l-1.2 2.4-3.8-1.9 2.3-6.6Z" />
        <path class="f-red" d="M11 16.6h10l4.9 10c-6.5 1.8-13.3 1.8-19.8 0Z" />
        <path d="M12.4 4.6 16 8.4l3.6-3.8" stroke="#f6e3c8" stroke-width="1.7" fill="none" />
        <line x1="10.8" y1="17" x2="21.2" y2="17" stroke="#d9b47e" stroke-width="1.8" />
        <path d="M13.6 19.4 11.9 27.3M18.4 19.4l1.7 7.9" stroke="#f6e3c8" stroke-width="1.6" />
      </g>
    </g>

    <!-- 5 发喜帖：信封 + 爱心 + 喜 -->
    <g v-else-if="name === 'invite'">
      <g class="line">
        <path class="s-red" d="M16 4.2c-2.6-3.4-7.2-1.6-7.2 1.9 0 3.4 7.2 7.4 7.2 7.4s7.2-4 7.2-7.4c0-3.5-4.6-5.3-7.2-1.9Z" />
        <rect class="s-red" x="3" y="12" width="26" height="15.4" rx="3" />
        <path class="s-gold" d="M3.4 14.4 16 23.4l12.6-9" />
        <rect class="s-cream" x="21.6" y="20" width="7" height="7" rx="1.6" />
        <text class="t-red t-han2" x="25.1" y="25.4">喜</text>
      </g>
      <g class="solid">
        <path class="f-red" d="M16 4.2c-2.6-3.4-7.2-1.6-7.2 1.9 0 3.4 7.2 7.4 7.2 7.4s7.2-4 7.2-7.4c0-3.5-4.6-5.3-7.2-1.9Z" />
        <rect class="f-red" x="3" y="12" width="26" height="15.4" rx="3" />
        <path class="f-cream" d="M5.4 12.8 16 21l10.6-8.2c.6.5 1 .1 1 1.2L16 22.8 4.4 14c0-.9.4-.7 1-1.2Z" />
        <rect class="f-cream" x="21.6" y="20" width="7" height="7" rx="1.6" />
        <text class="t-red t-han2" x="25.1" y="25.4">喜</text>
      </g>
    </g>

    <!-- 6 订婚宴：圆桌 + 拱门 + 灯笼 -->
    <g v-else-if="name === 'banquet'">
      <g class="line">
        <path class="s-red" d="M5.6 24.6V14.2a9.4 9.4 0 0 1 18.8 0v10.4" />
        <circle class="s-gold" cx="27" cy="8.4" r="3" />
        <line class="s-gold" x1="27" y1="1.6" x2="27" y2="5.4" />
        <line class="s-gold" x1="27" y1="11.4" x2="27" y2="14" />
        <ellipse class="s-cream" cx="16" cy="21.4" rx="12" ry="3.6" />
        <path class="s-red" d="M7 22.4h18v5.8H7Z" />
        <line class="s-red" x1="15.2" y1="22.4" x2="15.2" y2="28.2" />
      </g>
      <g class="solid">
        <path d="M5.6 24.6V14.2a9.4 9.4 0 0 1 18.8 0v10.4" stroke="#d2403c" stroke-width="3" fill="none" />
        <line x1="27" y1="1.8" x2="27" y2="5.2" stroke="#c9a063" stroke-width="1.4" />
        <ellipse class="f-red" cx="27" cy="8.4" rx="2.9" ry="3.2" />
        <line x1="24.3" y1="8.4" x2="29.7" y2="8.4" stroke="#f6e3c8" stroke-width="1" />
        <line x1="27" y1="11.6" x2="27" y2="14" stroke="#c9a063" stroke-width="1.4" />
        <path class="f-red" d="M6 22h20v6H6Z" />
        <rect class="f-cream" x="4" y="19.2" width="24" height="4.6" rx="2.3" />
        <path d="M6 27.8h20" stroke="#a52a27" stroke-width="1.4" />
      </g>
    </g>

    <!-- 7 制婚书：展开婚书 + 印章 -->
    <g v-else-if="name === 'deed'">
      <g class="line">
        <path class="s-cream" d="M16 8.6C12.4 5.4 7.4 4.2 3 5.6v19c4.4-1.4 9.4-.2 13 3 3.6-3.2 8.6-4.4 13-3v-19c-4.4-1.4-9.4-.2-13 3Z" />
        <line class="s-cream" x1="16" y1="8.6" x2="16" y2="27.6" />
        <path class="s-gold" d="M6.6 11.2c1.6-.2 2.8 0 4 .4M6.6 15c1.6-.2 2.8 0 4 .4M6.6 18.8c1.6-.2 2.8 0 4 .4" />
        <circle class="s-red" cx="24.2" cy="22.6" r="4.6" />
        <circle class="s-red" cx="24.2" cy="22.6" r="2.6" />
      </g>
      <g class="solid">
        <path class="f-cream" d="M16 8.6C12.4 5.4 7.4 4.2 3 5.6v19c4.4-1.4 9.4-.2 13 3 3.6-3.2 8.6-4.4 13-3v-19c-4.4-1.4-9.4-.2-13 3Z" />
        <path d="M16 8.6v19" stroke="#e6d0b4" stroke-width="1.4" />
        <path d="M6.6 11.2c1.6-.2 2.8 0 4 .4M6.6 15c1.6-.2 2.8 0 4 .4M6.6 18.8c1.6-.2 2.8 0 4 .4M21.4 11.6c1.2-.4 2.4-.6 4-.4M21.4 15.4c1.2-.4 2.4-.6 4-.4" stroke="#e2c9ab" stroke-width="1.3" fill="none" />
        <circle class="f-red" cx="24.2" cy="22.6" r="4.6" />
        <circle cx="24.2" cy="22.6" r="2.6" fill="none" stroke="#f6e3c8" stroke-width="1.1" />
        <path d="M24.2 23.2v4.2" stroke="#d2403c" stroke-width="1.6" />
      </g>
    </g>

    <!-- 8 度蜜月：遮阳伞 + 行李箱 + 爱心 -->
    <g v-else-if="name === 'honeymoon'">
      <g class="line">
        <path class="s-red" d="M2.8 13.2C5.4 4.4 26.6 4.4 29.2 13.2Z" />
        <line class="s-gold" x1="16" y1="4.6" x2="16" y2="27.2" />
        <path class="s-red" d="M3.6 27.8c4-3 8.4-4.4 12.4-4.4s8.4 1.4 12.4 4.4Z" />
        <rect class="s-red" x="5.4" y="20" width="6.4" height="6.8" rx="1.6" />
        <line class="s-gold" x1="5.4" y1="23.4" x2="11.8" y2="23.4" />
        <path class="s-red" d="M22.4 16.6c-1.6-2-4.2-.9-4.2 1.1 0 2 4.2 4.3 4.2 4.3s4.2-2.3 4.2-4.3c0-2-2.6-3.1-4.2-1.1Z" />
      </g>
      <g class="solid">
        <path class="f-red" d="M2.8 13.2C5.4 4.4 26.6 4.4 29.2 13.2Z" />
        <path class="f-cream" d="M12.4 6.6c1.1-.4 2.4-.6 3.6-.6v7.2h-6.6c.4-2.6 1.4-5 3-6.6Z" />
        <rect class="f-gold" x="15.2" y="4.2" width="1.6" height="23" rx="0.8" />
        <path class="f-cream" d="M3.6 27.8c4-3 8.4-4.4 12.4-4.4s8.4 1.4 12.4 4.4Z" />
        <rect class="f-red" x="5.4" y="20" width="6.4" height="6.8" rx="1.6" />
        <rect class="f-cream" x="5.4" y="22.8" width="6.4" height="1.5" />
        <path class="f-red" d="M22.4 16.6c-1.6-2-4.2-.9-4.2 1.1 0 2 4.2 4.3 4.2 4.3s4.2-2.3 4.2-4.3c0-2-2.6-3.1-4.2-1.1Z" />
      </g>
    </g>

    <!-- 9 伴手礼：礼盒 + 礼袋 + 蝴蝶结 -->
    <g v-else-if="name === 'souvenir'">
      <g class="line">
        <rect class="s-red" x="3.8" y="13.6" width="11.2" height="13.4" rx="1.8" />
        <line class="s-gold" x1="9.4" y1="13.6" x2="9.4" y2="27" />
        <line class="s-gold" x1="3.8" y1="18.6" x2="15" y2="18.6" />
        <path class="s-gold" d="M9.4 13.6c-2.2-3-5.8-1.8-4.6 0 .9 1.5 3 1.2 4.6 0Zm0 0c2.2-3 5.8-1.8 4.6 0-.9 1.5-3 1.2-4.6 0Z" />
        <path class="s-red" d="M16.6 12.4h10.2l2 14.6H15.2Z" />
        <path class="s-gold" d="M19.4 12.4c0-3.6 5.8-3.6 5.8 0" />
        <path class="s-gold" d="M24.8 5.6c-1.3-1.8-4-1-4 1 0 1.6 4 3.4 4 3.4s4-1.8 4-3.4c0-2-2.7-2.8-4-1Z" />
      </g>
      <g class="solid">
        <rect class="f-red" x="5.6" y="13.8" width="11.4" height="13.2" rx="1.6" />
        <rect class="f-cream" x="9.3" y="13.8" width="2.8" height="13.2" />
        <rect class="f-cream" x="5.6" y="18.6" width="11.4" height="2.6" />
        <path class="f-red" d="M17.2 12h10l2.4 15H16.2Z" />
        <path class="f-cream" d="M21.6 12c-2-3.2-5.6-2.2-4.6 0 .8 1.8 3.2 1.4 4.6 0Zm0 0c2-3.2 5.6-2.2 4.6 0-.8 1.8-3.2 1.4-4.6 0Z" />
        <path class="f-gold" d="M24.8 5.6c-1.3-1.8-4-1-4 1 0 1.6 4 3.4 4 3.4s4-1.8 4-3.4c0-2-2.7-2.8-4-1Z" />
      </g>
    </g>
  </svg>
</template>

<script setup>
const props = defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 30 },
  active: { type: Boolean, default: false },
  // 择吉日日历上的日期数字（= 今天几号）
  day: { type: [Number, String], default: 17 },
})
</script>

<style scoped>
.wti {
  --red: #d2403c;
  --deep: #a52a27;
  --gold: #c9a063;
  --light: #f6e3c8;
  --cream: #f8ecdd;
  display: block;
}
/* 默认镂空线稿，选中态实心填充 */
.wti .line { display: block; }
.wti .solid { display: none; }
.wti--on .line { display: none; }
.wti--on .solid { display: block; }

.wti .s-red { stroke: var(--red); fill: none; }
.wti .s-gold { stroke: var(--gold); fill: none; }
.wti .s-cream { stroke: #d9b48a; fill: none; }
.wti .t-red { fill: var(--red); stroke: none; font-weight: 700; }
.wti .t-day { font-size: 8.8px; text-anchor: middle; }
.wti .t-han { font-size: 6.2px; text-anchor: middle; }
.wti .t-han2 { font-size: 5.2px; text-anchor: middle; }

.wti .f-red { fill: var(--red); stroke: none; }
.wti .f-deep { fill: var(--deep); stroke: none; }
.wti .f-gold { fill: #e3bf85; stroke: none; }
.wti .f-light { fill: #f3d9bd; stroke: none; }
.wti .f-cream { fill: var(--cream); stroke: none; }
.wti .t-white { fill: #fff; stroke: none; }

.wti :is(rect, circle, path, line, ellipse) { stroke-width: 1.8; }
</style>
