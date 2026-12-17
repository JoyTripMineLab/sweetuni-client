<!-- WeddingToolIcon.vue · 顶部喜事工具栏图标（未央 2026-12-17 19:03 沐燊拍板）
     风格：镂空线稿，统一线宽，暖红 + 香槟金；默认空心描边，选中态实心填充。
     只保留核心识别元素；择吉日历写「17」（当天日期）与「吉」章。
-->
<template>
  <svg class="wti" :class="{ 'wti--on': active }" :width="size" :height="size" viewBox="0 0 32 32"
       fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <!-- 1 择吉日：日历 + 17 + 吉 -->
    <g v-if="name === 'lucky'">
      <g class="line">
        <rect class="s-red" x="3" y="6" width="20" height="22" rx="3" />
        <line class="s-red" x1="3" y1="12.5" x2="23" y2="12.5" />
        <line class="s-red" x1="8.5" y1="2.5" x2="8.5" y2="7" />
        <line class="s-red" x1="17.5" y1="2.5" x2="17.5" y2="7" />
        <text class="t-red" x="8" y="25">{{ day }}</text>
        <circle class="s-gold" cx="25" cy="22.5" r="5.5" />
        <text class="t-gold" x="25" y="25.6">吉</text>
      </g>
      <g class="solid">
        <rect class="f-red" x="3" y="6" width="20" height="22" rx="3" />
        <rect class="f-deep" x="3" y="6" width="20" height="6.5" rx="3" />
        <text class="t-white" x="8" y="25">{{ day }}</text>
        <circle class="f-gold" cx="25" cy="22.5" r="5.5" />
        <text class="t-white" x="25" y="25.6">吉</text>
      </g>
    </g>

    <!-- 2 备聘礼：礼盒 + 三金 -->
    <g v-else-if="name === 'betro'">
      <g class="line">
        <rect class="s-red" x="2" y="11.5" width="19" height="14.5" rx="2" />
        <rect class="s-red" x="1" y="7.5" width="21" height="4.5" rx="1.6" />
        <line class="s-gold" x1="11.5" y1="7.5" x2="11.5" y2="26" />
        <path class="s-gold" d="M11.5 7.5 C 8.5 3.5 4.5 4.5 5.5 7.5 C 4.5 10.5 8.5 11 11.5 7.5 Z" />
        <path class="s-gold" d="M11.5 7.5 C 14.5 3.5 18.5 4.5 17.5 7.5 C 18.5 10.5 14.5 11 11.5 7.5 Z" />
        <circle class="s-gold" cx="25" cy="21" r="4.6" />
        <circle class="s-gold" cx="25" cy="21" r="1.9" />
        <circle class="s-gold" cx="19.5" cy="25" r="3" />
      </g>
      <g class="solid">
        <rect class="f-red" x="2" y="11.5" width="19" height="14.5" rx="2" />
        <rect class="f-red" x="1" y="7.5" width="21" height="4.5" rx="1.6" />
        <rect class="f-gold" x="10" y="7.5" width="3" height="18.5" />
        <path class="f-gold" d="M11.5 7.5 C 8.5 3.5 4.5 4.5 5.5 7.5 C 4.5 10.5 8.5 11 11.5 7.5 Z" />
        <path class="f-gold" d="M11.5 7.5 C 14.5 3.5 18.5 4.5 17.5 7.5 C 18.5 10.5 14.5 11 11.5 7.5 Z" />
        <circle class="f-gold" cx="25" cy="21" r="4.6" />
        <circle class="f-deep" cx="25" cy="21" r="1.9" />
        <circle class="f-gold" cx="19.5" cy="25" r="3" />
      </g>
    </g>

    <!-- 3 置嫁妆：妆奁箱 -->
    <g v-else-if="name === 'dowry'">
      <g class="line">
        <path class="s-red" d="M4 11.5 L7 4.5 H25 L28 11.5" />
        <rect class="s-red" x="4" y="11.5" width="24" height="15" rx="2.5" />
        <line class="s-gold" x1="12" y1="4.5" x2="20" y2="4.5" />
        <circle class="s-gold" cx="16" cy="19" r="3.4" />
        <line class="s-gold" x1="16" y1="17.2" x2="16" y2="20.8" />
      </g>
      <g class="solid">
        <path class="f-red" d="M4 11.5 L7 4.5 H25 L28 11.5 Z" />
        <rect class="f-red" x="4" y="11.5" width="24" height="15" rx="2.5" />
        <rect class="f-gold" x="11" y="3" width="10" height="3" rx="1.5" />
        <circle class="f-gold" cx="16" cy="19" r="3.4" />
        <line class="f-deep" x1="16" y1="17.2" x2="16" y2="20.8" />
      </g>
    </g>

    <!-- 4 挑喜服：喜服 -->
    <g v-else-if="name === 'dress'">
      <g class="line">
        <path class="s-red" d="M11 4 C 8 8, 6 14, 6 20 L 6 27.5 H 26 V 20 C 26 14, 24 8, 21 4" />
        <path class="s-gold" d="M11 4 L 16 9 L 21 4" />
        <line class="s-gold" x1="16" y1="9" x2="16" y2="27.5" />
        <line class="s-gold" x1="6" y1="19" x2="26" y2="19" />
      </g>
      <g class="solid">
        <path class="f-red" d="M11 4 C 8 8, 6 14, 6 20 L 6 27.5 H 26 V 20 C 26 14, 24 8, 21 4 Z" />
        <path class="f-gold" d="M11 4 L 16 9 L 21 4 L 19 3 L 16 6.5 L 13 3 Z" />
        <rect class="f-gold" x="14.8" y="9" width="2.4" height="18.5" />
        <rect class="f-gold" x="6" y="18" width="20" height="2" />
      </g>
    </g>

    <!-- 5 发喜帖：信封 + 爱心 -->
    <g v-else-if="name === 'invite'">
      <g class="line">
        <path class="s-red" d="M16 4.5 C 13.2 1.4, 8.8 3, 8.8 6.6 C 8.8 10.2, 16 14.2, 16 14.2 C 16 14.2, 23.2 10.2, 23.2 6.6 C 23.2 3, 18.8 1.4, 16 4.5 Z" />
        <rect class="s-red" x="3" y="11" width="26" height="17" rx="3" />
        <path class="s-gold" d="M3.5 14 L 16 22 L 28.5 14" />
        <rect class="s-gold" x="23.5" y="21" width="6" height="6" rx="1" />
      </g>
      <g class="solid">
        <path class="f-red" d="M16 4.5 C 13.2 1.4, 8.8 3, 8.8 6.6 C 8.8 10.2, 16 14.2, 16 14.2 C 16 14.2, 23.2 10.2, 23.2 6.6 C 23.2 3, 18.8 1.4, 16 4.5 Z" />
        <rect class="f-red" x="3" y="11" width="26" height="17" rx="3" />
        <path class="f-gold" d="M3.5 14 L 16 22 L 28.5 14 L 28.5 12 L 16 19.4 L 3.5 12 Z" />
        <rect class="f-gold" x="23.5" y="21" width="6" height="6" rx="1" />
      </g>
    </g>

    <!-- 6 订婚宴：喜宴圆桌 + 红灯笼 -->
    <g v-else-if="name === 'banquet'">
      <g class="line">
        <line class="s-gold" x1="16" y1="2" x2="16" y2="6.5" />
        <circle class="s-gold" cx="16" cy="9.5" r="3.4" />
        <line class="s-gold" x1="12.6" y1="9.5" x2="19.4" y2="9.5" />
        <ellipse class="s-red" cx="16" cy="21" rx="11.5" ry="4.2" />
        <line class="s-red" x1="4.5" y1="21" x2="4.5" y2="27" />
        <line class="s-red" x1="27.5" y1="21" x2="27.5" y2="27" />
        <line class="s-red" x1="16" y1="13.6" x2="16" y2="17" />
      </g>
      <g class="solid">
        <circle class="f-red" cx="16" cy="9.5" r="3.4" />
        <rect class="f-gold" x="12.4" y="1" width="7.2" height="1.8" rx="0.9" />
        <rect class="f-gold" x="15.4" y="12.9" width="1.2" height="4.6" />
        <ellipse class="f-red" cx="16" cy="21" rx="11.5" ry="4.2" />
        <rect class="f-red" x="3.6" y="21" width="1.8" height="6" />
        <rect class="f-red" x="26.6" y="21" width="1.8" height="6" />
      </g>
    </g>

    <!-- 7 制婚书：展开的婚书 + 印章 -->
    <g v-else-if="name === 'deed'">
      <g class="line">
        <path class="s-gold" d="M16 8.5 C 12 4.5, 6 3.5, 2 5.5 V 26.5 C 6 24.5, 12 25.5, 16 29.5 C 20 25.5, 26 24.5, 30 26.5 V 5.5 C 26 3.5, 20 4.5, 16 8.5 Z" />
        <line class="s-red" x1="16" y1="8.5" x2="16" y2="29.5" />
        <circle class="s-red" cx="25" cy="21" r="4.2" />
        <line class="s-red" x1="23.4" y1="21" x2="26.6" y2="21" />
        <line class="s-red" x1="25" y1="19.4" x2="25" y2="22.6" />
      </g>
      <g class="solid">
        <path class="f-light" d="M16 8.5 C 12 4.5, 6 3.5, 2 5.5 V 26.5 C 6 24.5, 12 25.5, 16 29.5 C 20 25.5, 26 24.5, 30 26.5 V 5.5 C 26 3.5, 20 4.5, 16 8.5 Z" />
        <rect class="f-red" x="15" y="8.5" width="2" height="21" />
        <circle class="f-red" cx="25" cy="21" r="4.2" />
        <line class="f-light" x1="23.4" y1="21" x2="26.6" y2="21" />
        <line class="f-light" x1="25" y1="19.4" x2="25" y2="22.6" />
      </g>
    </g>

    <!-- 8 度蜜月：遮阳伞 + 鸡尾酒 -->
    <g v-else-if="name === 'honeymoon'">
      <g class="line">
        <path class="s-red" d="M2.5 16.5 A 13.5 13.5 0 0 1 29.5 16.5 Z" />
        <line class="s-gold" x1="16" y1="3" x2="16" y2="16.5" />
        <path class="s-red" d="M16 3 C 10.5 6.5, 9.5 12, 9.2 16.5" />
        <path class="s-red" d="M16 3 C 21.5 6.5, 22.5 12, 22.8 16.5" />
        <line class="s-gold" x1="16" y1="16.5" x2="16" y2="28" />
        <path class="s-gold" d="M21.5 20 L 22.6 27 H 28.4 L 26.5 20 Z" />
        <line class="s-gold" x1="21.5" y1="20" x2="26.5" y2="20" />
      </g>
      <g class="solid">
        <path class="f-red" d="M2.5 16.5 A 13.5 13.5 0 0 1 29.5 16.5 Z" />
        <path class="f-light" d="M16 3 C 10.5 6.5, 9.5 12, 9.2 16.5 L 16 16.5 Z" />
        <path class="f-light" d="M16 3 C 21.5 6.5, 22.5 12, 22.8 16.5 L 16 16.5 Z" />
        <rect class="f-gold" x="15.2" y="16.5" width="1.6" height="11.5" />
        <path class="f-gold" d="M21.5 20 L 22.6 27 H 28.4 L 26.5 20 Z" />
        <rect class="f-deep" x="21.2" y="19.2" width="5.8" height="1.2" />
      </g>
    </g>

    <!-- 9 伴手礼：礼盒 + 蝴蝶结 -->
    <g v-else-if="name === 'souvenir'">
      <g class="line">
        <rect class="s-red" x="3" y="13" width="26" height="14" rx="2.5" />
        <rect class="s-red" x="2" y="9" width="28" height="4.5" rx="1.6" />
        <line class="s-gold" x1="16" y1="9" x2="16" y2="27" />
        <path class="s-gold" d="M16 9 C 12.5 4, 7 5, 9 9 C 7 13, 12.5 14, 16 9 Z" />
        <path class="s-gold" d="M16 9 C 19.5 4, 25 5, 23 9 C 25 13, 19.5 14, 16 9 Z" />
      </g>
      <g class="solid">
        <rect class="f-red" x="3" y="13" width="26" height="14" rx="2.5" />
        <rect class="f-red" x="2" y="9" width="28" height="4.5" rx="1.6" />
        <rect class="f-gold" x="14.4" y="9" width="3.2" height="18" />
        <path class="f-gold" d="M16 9 C 12.5 4, 7 5, 9 9 C 7 13, 12.5 14, 16 9 Z" />
        <path class="f-gold" d="M16 9 C 19.5 4, 25 5, 23 9 C 25 13, 19.5 14, 16 9 Z" />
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
  display: block;
}
/* 默认镂空线稿，选中态实心填充 */
.wti .line { display: block; }
.wti .solid { display: none; }
.wti--on .line { display: none; }
.wti--on .solid { display: block; }

.wti .s-red { stroke: var(--red); }
.wti .s-gold { stroke: var(--gold); }
.wti .t-red { fill: var(--red); stroke: none; font-size: 10px; font-weight: 700; }
.wti .t-gold { fill: var(--gold); stroke: none; font-size: 8.5px; font-weight: 700; }

.wti .f-red { fill: var(--red); stroke: none; }
.wti .f-deep { fill: var(--deep); stroke: none; }
.wti .f-gold { fill: var(--gold); stroke: none; }
.wti .f-light { fill: var(--light); stroke: none; }
.wti .t-white { fill: #fff; stroke: none; font-size: 10px; font-weight: 700; }
.wti .t-white.t-gold-size { font-size: 8.5px; }

.wti :is(rect, circle, path, line, ellipse) { stroke-width: 1.8; }
</style>
