<script setup>
/**
 * TabBar 中央按钮 · v2
 * - 六合外框 + 加粗双喜 (囍) 字
 * - 小尺寸下也一眼识别
 * - 无底部文字（统一其他 tab 视觉节奏）
 * 未央主理 · 2026-06-30
 */
import AppLogo from './AppLogo.vue'
defineProps({
  to: { type: String, default: '/personal' },
  size: { type: Number, default: 52 }
})
</script>

<template>
  <div class="tab-bar-center" @click="$router.push(to)">
    <div class="center-frame">
      <AppLogo :size="size" />
    </div>
  </div>
</template>

<style scoped>
.tab-bar-center {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: 1;
  height: 100%;
  position: relative;
  padding-top: 4px;
}
.center-frame {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: white;
  box-shadow: 0 4px 14px rgba(194, 24, 91, 0.25);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  position: relative;
  margin-top: -6px;
}
.center-frame::after {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: 16px;
  background: linear-gradient(135deg, #e8477c, #c2185b);
  z-index: -1;
  opacity: 0.9;
}
.center-frame:active {
  transform: scale(0.92);
  box-shadow: 0 2px 6px rgba(194, 24, 91, 0.3);
}
</style>
