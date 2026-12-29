<!--
  MarketStyleModal.vue
  沐燊 7/11 19:14 · 严格按设计稿 v3 (4efa0181) 样式复刻
  - sheet: border-radius 20px 20px 0 0 / padding 20/16/40 / max-height 60vh
  - chip: 默认 background #f5f0eb (米色) / font 13px / padding 8px 18px / radius 20px
  - chip.selected: color #C41E3A / bg #FFF0F0 / border #C41E3A
  - sheet 由 v-show + .show class 切换 (transform translateY)
-->
<template>
  <div v-if="show" class="modal-mask" @click.self="$emit('close')">
    <div class="modal-overlay" @click="$emit('close')"></div>
    <div class="modal-sheet show">
      <button class="modal-close" aria-label="关闭" @click="$emit('close')">×</button>
      <div class="modal-title">{{ title }}</div>
      <div class="style-grid">
        <button
          v-for="(opt, idx) in options"
          :key="idx"
          class="style-chip"
          :class="{ selected: selected === opt }"
          @click="$emit('select', opt)"
        >{{ opt }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  show: { type: Boolean, default: false },
  type: { type: String, default: 'style' },
  title: { type: String, default: '选择' },
  options: { type: Array, default: () => [] },
  selected: { type: String, default: '' }
})
defineEmits(['select', 'close'])
</script>

<style scoped>
/* ========== Modal Mask (semi-transparent backdrop) ========== */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.4);
  z-index: 1;
}

/* ========== Modal Sheet (design v3) ========== */
.modal-sheet {
  position: relative;
  width: 100%;
  background: #fff;
  border-radius: 20px 20px 0 0;
  padding: 20px 16px 40px;
  max-height: 60vh;
  overflow-y: auto;
  z-index: 2;
}

/* 关闭按钮 */
.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 28px;
  height: 28px;
  border: none;
  background: #f0f0f0;
  border-radius: 50%;
  font-size: 16px;
  color: #999;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  padding: 0;
}
.modal-close:active { background: #e0e0e0; }

/* 标题 */
.modal-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  text-align: center;
  margin-bottom: 20px;
}

/* ========== Style Grid ========== */
.style-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

/* ========== Style Chip (design v3) ========== */
.style-chip {
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 13px;
  color: #666;
  background: #f5f0eb;             /* 设计稿 v3: 米色 */
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}
.style-chip:active { transform: scale(0.95); }
.style-chip.selected {
  color: #C41E3A;
  background: #FFF0F0;             /* 设计稿 v3: 浅红 */
  border-color: #C41E3A;
  font-weight: 500;
}
</style>