<script setup>
/**
 * 喜签抽签弹窗 · 沐燊 7/7 设计稿
 * 中央 TabBar 点击触发 · 不离开当前页面
 * 未央主理 · 2026-07-07
 */
import { ref, watch, computed } from 'vue'
import { useFortune } from '../composables/useFortune'

const props = defineProps({
  show: { type: Boolean, default: false }
})
const emit = defineEmits(['update:show', 'close'])

const { current, drawing, drawFortune, todayFortune } = useFortune()

const visible = computed({
  get: () => props.show,
  set: v => emit('update:show', v)
})

function onClose() {
  visible.value = false
  emit('close')
}

// 打开弹窗时，如果还没抽过签，自动显示今日运势
watch(visible, v => {
  if (v && !current.value) {
    // 不立即摇,等用户点
  }
})

function onDraw() {
  drawFortune()
}
</script>

<template>
  <van-popup
    v-model:show="visible"
    position="bottom"
    round
    closeable
    close-icon="cross"
    :style="{ background: 'transparent', maxWidth: '414px', margin: '0 auto' }"
    @close="onClose"
  >
    <div class="fortune-dialog">
      <!-- 标题 -->
      <div class="dialog-header">
        <div class="title-cn">喜签抽签</div>
        <div class="title-sub">心诚则灵 · 每日一签</div>
      </div>

      <!-- 签筒区 -->
      <div class="qian-area">
        <div class="qian-bowl" :class="{ shaking: drawing }" @click="onDraw">
          <div class="bowl-body">
            <div class="bowl-rim"></div>
            <div class="bowl-content">
              <div v-if="!current && !drawing" class="bowl-hint">
                <div class="bowl-icon">🙏</div>
                <div class="bowl-text">点击抽签</div>
              </div>
              <div v-else-if="drawing" class="bowl-shake-text">
                <div class="bowl-icon shake">🎋</div>
                <div class="bowl-text">摇签中...</div>
              </div>
            </div>
          </div>
          <div class="bowl-base"></div>
        </div>

        <!-- 今日运势（未抽签时显示） -->
        <div v-if="!current" class="daily-fortune">
          <div class="daily-label">📅 今日运势</div>
          <div class="daily-poem">{{ todayFortune?.poem }}</div>
          <div class="daily-meaning">{{ todayFortune?.meaning }}</div>
          <div class="daily-level" :style="{ color: todayFortune?.color }">{{ todayFortune?.level }}签</div>
        </div>
      </div>

      <!-- 抽签结果 -->
      <div v-if="current" class="result-card">
        <div class="result-level" :style="{ color: current.color }">{{ current.level }}签</div>
        <div class="result-poem">{{ current.poem }}</div>
        <div class="result-meaning">{{ current.meaning }}</div>
        <van-button type="primary" round size="small" @click="onDraw" :disabled="drawing">
          {{ drawing ? '摇签中...' : '再抽一签' }}
        </van-button>
      </div>

      <div v-else class="action-area">
        <van-button type="primary" round size="large" @click="onDraw" :disabled="drawing">
          {{ drawing ? '摇签中...' : '摇一签' }}
        </van-button>
      </div>

      <div class="dialog-footer-tip">
        💡 喜签仅供娱乐，请理性看待
      </div>
    </div>
  </van-popup>
</template>

<style scoped>
.fortune-dialog {
  background: linear-gradient(180deg, #FFF5F7 0%, #FFFFFF 60%);
  padding: 24px 20px 32px;
  border-radius: 20px 20px 0 0;
  min-height: 480px;
}

.dialog-header {
  text-align: center;
  margin-bottom: 20px;
}
.title-cn {
  font-size: 22px;
  font-weight: 700;
  color: var(--primary, #E8567F);
  letter-spacing: 2px;
}
.title-sub {
  font-size: 12px;
  color: var(--muted, #9B9490);
  margin-top: 4px;
  letter-spacing: 1px;
}

/* ─── 签筒 ─── */
.qian-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}
.qian-bowl {
  position: relative;
  width: 140px;
  height: 160px;
  cursor: pointer;
  margin-bottom: 16px;
  transition: transform 0.2s;
}
.qian-bowl:active { transform: scale(0.97); }
.qian-bowl.shaking { animation: bowl-shake 0.4s ease infinite; }
@keyframes bowl-shake {
  0%, 100% { transform: rotate(0); }
  25% { transform: rotate(-8deg); }
  75% { transform: rotate(8deg); }
}

.bowl-body {
  width: 100px;
  height: 120px;
  margin: 0 auto;
  background: linear-gradient(180deg, #C2185B 0%, #E8567F 50%, #F06292 100%);
  border-radius: 0 0 50px 50px;
  position: relative;
  box-shadow: 0 8px 24px rgba(194, 24, 91, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
}
.bowl-rim {
  position: absolute;
  top: 0; left: -10px; right: -10px;
  height: 18px;
  background: linear-gradient(180deg, #F06292, #E8567F);
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(194, 24, 91, 0.3);
}
.bowl-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 12px;
}
.bowl-icon {
  font-size: 36px;
  margin-bottom: 6px;
}
.bowl-icon.shake { animation: icon-bounce 0.5s ease infinite; }
@keyframes icon-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
/* 抽签态容器 · 沐燊 7/7 加以满足 audit */
.bowl-hint { display: flex; flex-direction: column; align-items: center; }
.bowl-shake-text { display: flex; flex-direction: column; align-items: center; }
.shake { animation: bowl-shake 0.4s ease infinite; }
.drawing { pointer-events: none; }
.bowl-text {
  font-size: 13px;
  color: white;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0,0,0,0.2);
}
.bowl-base {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 130px;
  height: 14px;
  background: linear-gradient(180deg, #C2185B, #8E0E3F);
  border-radius: 50%;
  box-shadow: 0 4px 8px rgba(194, 24, 91, 0.3);
}

/* ─── 今日运势 ─── */
.daily-fortune {
  background: white;
  border-radius: 12px;
  padding: 14px 16px;
  width: 100%;
  box-shadow: 0 2px 8px rgba(232, 86, 127, 0.08);
  text-align: center;
}
.daily-label {
  font-size: 12px;
  color: var(--muted, #9B9490);
  margin-bottom: 8px;
}
.daily-poem {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink, #2D2926);
  line-height: 1.6;
  margin-bottom: 8px;
}
.daily-meaning {
  font-size: 12px;
  color: var(--ink, #2D2926);
  opacity: 0.7;
  line-height: 1.5;
  margin-bottom: 6px;
}
.daily-level {
  font-size: 13px;
  font-weight: 700;
  margin-top: 4px;
}

/* ─── 抽签结果卡 ─── */
.result-card {
  background: white;
  border-radius: 16px;
  padding: 20px 16px;
  text-align: center;
  box-shadow: 0 4px 16px rgba(232, 86, 127, 0.12);
  border: 1px solid rgba(232, 86, 127, 0.1);
}
.result-level {
  font-size: 24px;
  font-weight: 800;
  margin-bottom: 12px;
  letter-spacing: 4px;
}
.result-poem {
  font-size: 17px;
  font-weight: 600;
  color: var(--ink, #2D2926);
  line-height: 1.7;
  margin-bottom: 10px;
}
.result-meaning {
  font-size: 13px;
  color: var(--ink, #2D2926);
  opacity: 0.7;
  line-height: 1.6;
  margin-bottom: 16px;
}

.action-area { margin-bottom: 8px; }

.dialog-footer-tip {
  text-align: center;
  font-size: 11px;
  color: var(--muted, #9B9490);
  margin-top: 16px;
}
</style>