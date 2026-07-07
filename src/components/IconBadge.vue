<script setup>
defineProps({
  icon: { type: String, default: '' },     // emoji 字符串
  iconType: { type: String, default: 'emoji' },  // 'emoji' | 'vant' | 'svg'
  size: { type: String, default: 'md' },   // 'sm' | 'md' | 'lg' | 'xl'
  variant: { type: String, default: 'pink' }, // 'pink' | 'gold' | 'jade' | 'gray'
  shadow: { type: Boolean, default: true }
})
</script>

<template>
  <div
    class="xi-icon-badge"
    :class="[
      `xi-icon-badge--${size}`,
      `xi-icon-badge--${variant}`,
      shadow ? 'with-shadow' : ''
    ]"
  >
    <van-icon v-if="iconType === 'vant'" :name="icon" size="20" />
    <span v-else>{{ icon }}</span>
  </div>
</template>

<style scoped>
.xi-icon-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--xi-radius-lg);
  transition: transform 0.2s ease;
  user-select: none;
}
.xi-icon-badge.with-shadow { box-shadow: var(--xi-shadow-sm); }

.xi-icon-badge--sm { width: 36px; height: 36px; font-size: 18px; }
.xi-icon-badge--md { width: 48px; height: 48px; font-size: 22px; }
.xi-icon-badge--lg { width: 56px; height: 56px; font-size: 28px; }
.xi-icon-badge--xl { width: 72px; height: 72px; font-size: 36px; }

.xi-icon-badge--pink {
  background: linear-gradient(135deg, #fff5f7 0%, #ffeef3 100%);
  border: 1px solid rgba(232, 71, 124, 0.08);
}
.xi-icon-badge--gold {
  background: linear-gradient(135deg, #fff8e1 0%, #fff3cd 100%);
  border: 1px solid rgba(255, 213, 79, 0.15);
}
.xi-icon-badge--jade {
  background: linear-gradient(135deg, #e8f5e9 0%, #d7eedb 100%);
  border: 1px solid rgba(76, 175, 80, 0.12);
}
.xi-icon-badge--gray {
  background: linear-gradient(135deg, #f5f5f5 0%, #fafafa 100%);
  border: 1px solid var(--xi-ink-100);
}

.xi-icon-badge :deep(.van-icon) { color: var(--xi-pink-500); }
.xi-icon-badge--gold :deep(.van-icon) { color: #f5a623; }
.xi-icon-badge--jade :deep(.van-icon) { color: var(--xi-jade-500); }
.xi-icon-badge--gray :deep(.van-icon) { color: var(--xi-ink-500); }
</style>
