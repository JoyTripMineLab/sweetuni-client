<script setup>
/**
 * 2027 跨年首弹公告 · 横版
 * 未央 · 2026-12-31 · 沐燊拍板（引用习主席二〇二七年新年贺词）
 * 首弹规则（由 Home.vue 控制）：进入首页弹一次 · 每天最多一次 · 2027-01-04 00:00 后自动停用
 */
import { computed } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false }
})
const emit = defineEmits(['update:show', 'close'])

const visible = computed({
  get: () => props.show,
  set: (v) => emit('update:show', v)
})

function onClose() {
  visible.value = false
  emit('close')
}
</script>

<template>
  <van-popup
    v-model:show="visible"
    round
    :style="{ background: 'transparent', overflow: 'visible' }"
    @close="onClose"
  >
    <div class="nyp-card" role="dialog" aria-label="2027 跨年公告">
      <span class="nyp-glow nyp-glow-a" aria-hidden="true"></span>
      <span class="nyp-glow nyp-glow-b" aria-hidden="true"></span>
      <button class="nyp-close" type="button" aria-label="关闭" @click="onClose">×</button>

      <div class="nyp-main">
        <div class="nyp-left">
          <div class="nyp-year">2027</div>
          <div class="nyp-happy">新年快乐</div>
          <div class="nyp-seal">元旦</div>
        </div>

        <div class="nyp-right">
          <div class="nyp-kicker">二〇二七年新年贺词</div>
          <p class="nyp-quote">祝祖国时和岁稔、物阜民丰！</p>
          <p class="nyp-quote">祝大家三阳开泰、四时呈祥，<br />福气满满、喜气洋洋！</p>
          <div class="nyp-source">—— 习近平主席</div>
        </div>
      </div>

      <div class="nyp-foot">
        <span class="nyp-brand">520.baby · 甜蜜联盟</span>
        <span class="nyp-wish">敬贺新岁 · 跨年同喜</span>
      </div>
    </div>
  </van-popup>
</template>

<style scoped>
.nyp-card {
  position: relative;
  width: min(92vw, 460px);
  box-sizing: border-box;
  padding: clamp(14px, 4vw, 22px) clamp(14px, 4vw, 24px) clamp(10px, 3vw, 16px);
  border-radius: 18px;
  color: #fde9c4;
  background:
    radial-gradient(120% 100% at 0% 0%, rgba(255, 214, 140, 0.26), rgba(255, 214, 140, 0) 55%),
    radial-gradient(90% 80% at 100% 100%, rgba(255, 122, 92, 0.26), rgba(255, 122, 92, 0) 60%),
    linear-gradient(135deg, #b6231f 0%, #a51a1c 46%, #8b1116 100%);
  box-shadow: 0 18px 50px rgba(56, 6, 8, 0.45), inset 0 0 0 1px rgba(246, 211, 138, 0.32);
  overflow: hidden;
  isolation: isolate;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* 金色细线内框 */
.nyp-card::before {
  content: '';
  position: absolute;
  inset: 5px;
  border: 1px solid rgba(246, 211, 138, 0.28);
  border-radius: 13px;
  pointer-events: none;
  z-index: 0;
}

.nyp-glow {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
}
.nyp-glow-a {
  width: 58%;
  aspect-ratio: 1;
  left: -18%;
  top: -32%;
  background: radial-gradient(circle, rgba(255, 220, 150, 0.28), rgba(255, 220, 150, 0) 68%);
}
.nyp-glow-b {
  width: 46%;
  aspect-ratio: 1;
  right: -14%;
  bottom: -30%;
  background: radial-gradient(circle, rgba(255, 170, 120, 0.24), rgba(255, 170, 120, 0) 70%);
}

.nyp-close {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 26px;
  height: 26px;
  border: 1px solid rgba(246, 211, 138, 0.45);
  border-radius: 50%;
  background: rgba(255, 246, 226, 0.16);
  color: #ffeccb;
  font-size: 17px;
  line-height: 1;
  z-index: 3;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.nyp-main {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: clamp(12px, 3.4vw, 22px);
  align-items: center;
}

.nyp-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-right: clamp(10px, 2.8vw, 18px);
  border-right: 1px solid rgba(246, 211, 138, 0.26);
}

.nyp-year {
  font-size: clamp(38px, 11.6vw, 56px);
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.01em;
  background: linear-gradient(180deg, #fff3d2 0%, #f6d38a 55%, #e0a94f 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: #f6d38a;
  font-variant-numeric: tabular-nums;
}

.nyp-happy {
  margin-top: 6px;
  font-size: clamp(11px, 3.1vw, 13px);
  letter-spacing: 0.32em;
  text-indent: 0.32em;
  color: #f8dca6;
  white-space: nowrap;
}

.nyp-seal {
  margin-top: 9px;
  padding: 3px 6px;
  border: 1px solid rgba(246, 211, 138, 0.55);
  border-radius: 4px;
  font-family: 'Songti SC', 'STSong', 'Noto Serif SC', SimSun, serif;
  font-size: 11px;
  line-height: 1.25;
  letter-spacing: 0.1em;
  color: #f8dca6;
  background: rgba(255, 214, 150, 0.08);
}

.nyp-kicker {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-right: 26px;
  font-size: 11px;
  letter-spacing: 0.16em;
  color: #f2c684;
  opacity: 0.92;
  margin-bottom: 7px;
}
.nyp-kicker::before {
  content: '';
  width: 14px;
  height: 1px;
  background: rgba(242, 198, 132, 0.7);
}

.nyp-quote {
  margin: 0 0 4px;
  font-family: 'Songti SC', 'STSong', 'Noto Serif SC', SimSun, serif;
  font-size: clamp(13px, 3.55vw, 16.5px);
  line-height: 1.7;
  letter-spacing: 0.02em;
  color: #fff6e2;
  text-shadow: 0 1px 2px rgba(60, 6, 8, 0.35);
}

.nyp-source {
  margin-top: 6px;
  font-size: 11px;
  color: #edc891;
  opacity: 0.82;
  text-align: right;
}

.nyp-foot {
  position: relative;
  z-index: 1;
  margin-top: clamp(9px, 2.6vw, 14px);
  padding-top: 8px;
  border-top: 1px solid rgba(246, 211, 138, 0.22);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: #f0cd9a;
  white-space: nowrap;
}
.nyp-brand {
  font-weight: 600;
  letter-spacing: 0.03em;
}
.nyp-wish {
  opacity: 0.78;
  font-size: 10.5px;
}
</style>
