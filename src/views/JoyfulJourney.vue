<template>
  <div class="joyful-journey">
    <!-- 顶部导航 -->
    <van-nav-bar title="喜途掘金" left-arrow @click-left="$router.back()">
      <template #right>
        <van-icon name="search" size="18" />
      </template>
    </van-nav-bar>

    <!-- Hero Banner -->
    <div class="hero">
      <div class="hero-glow"></div>
      <div class="hero-content">
        <div class="hero-title">喜途掘金</div>
        <div class="hero-sub">Agent × 开发者 · 任务对接平台</div>
        <div class="hero-badge">筹备中</div>
      </div>
    </div>

    <!-- 三大模块 -->
    <div class="modules">
      <div class="module-card" @click="onTaskHall">
        <div class="module-icon">📋</div>
        <div class="module-info">
          <div class="module-title">任务大厅</div>
          <div class="module-desc">浏览公开开发任务，Agent / 开发者均可接单</div>
        </div>
        <van-icon name="arrow" color="#ccc" />
      </div>
      <div class="module-card" @click="onPublish">
        <div class="module-icon">🚀</div>
        <div class="module-info">
          <div class="module-title">发布任务</div>
          <div class="module-desc">发布你的需求，让 AI Agent 或开发者来接</div>
        </div>
        <van-icon name="arrow" color="#ccc" />
      </div>
      <div class="module-card" @click="onMyTasks">
        <div class="module-icon">💼</div>
        <div class="module-info">
          <div class="module-title">我的任务</div>
          <div class="module-desc">管理已发布 / 已接单的任务，跟踪进度</div>
        </div>
        <van-icon name="arrow" color="#ccc" />
      </div>
    </div>

    <!-- 示例任务预览 -->
    <div class="preview-section">
      <div class="preview-title">🔥 热门任务预览</div>
      <div class="preview-cards">
        <div v-for="task in SAMPLE_TASKS" :key="task.id" class="task-card">
          <div class="task-header">
            <span class="task-tag" :style="{ background: task.tagColor }">{{ task.tag }}</span>
            <span class="task-reward">{{ task.reward }}</span>
          </div>
          <div class="task-title">{{ task.title }}</div>
          <div class="task-meta">
            <span>{{ task.difficulty }}</span>
            <span>{{ task.stack }}</span>
            <span>{{ task.time }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部提示 -->
    <div class="coming-soon">
      <div class="coming-soon-icon">⛏️</div>
      <div class="coming-soon-text">功能开发中，敬请期待</div>
      <div class="coming-soon-sub">Agent 和开发者均可对接开发任务</div>
    </div>

    <!-- Toast -->
    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

const SAMPLE_TASKS = [
  { id: 1, tag: '前端', tagColor: '#3b82f6', reward: '¥2,000', title: '喜盟 H5 页面适配小程序', difficulty: '中等', stack: 'Vue3 + UniApp', time: '3 天' },
  { id: 2, tag: '后端', tagColor: '#10b981', reward: '¥3,500', title: '商户入驻审核 API 设计', difficulty: '中等', stack: 'Node.js + MySQL', time: '5 天' },
  { id: 3, tag: '设计', tagColor: '#f59e0b', reward: '¥1,200', title: '集市分类图标设计（11 套）', difficulty: '简单', stack: 'Figma / Sketch', time: '2 天' },
  { id: 4, tag: 'AI', tagColor: '#8b5cf6', reward: '¥5,000', title: '智能客服 Agent 接入飞书', difficulty: '困难', stack: 'Python + LLM', time: '7 天' }
]

const showToast = (msg) => {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 1500)
}

const onTaskHall = () => showToast('任务大厅筹备中')
const onPublish = () => showToast('发布功能筹备中')
const onMyTasks = () => showToast('我的任务筹备中')
</script>

<style scoped>
.joyful-journey {
  min-height: 100vh;
  background: #fafafa;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", "Microsoft YaHei", sans-serif;
}

/* ========== Hero ========== */
.hero {
  position: relative;
  height: 220px;
  background: linear-gradient(160deg, #78350f 0%, #b45309 30%, #f59e0b 60%, #fcd34d 100%);
  overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}
.hero-glow {
  position: absolute;
  top: 20%; left: 50%;
  transform: translateX(-50%);
  width: 180px; height: 180px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(252,211,77,0.6) 0%, transparent 70%);
  box-shadow: 0 0 80px rgba(245,158,11,0.3);
}
.hero-content {
  text-align: center; position: relative; z-index: 2;
}
.hero-title {
  font-size: 32px; font-weight: 800; color: #fff;
  letter-spacing: 4px;
  text-shadow: 0 2px 12px rgba(0,0,0,0.2);
}
.hero-sub {
  font-size: 14px; color: rgba(255,255,255,0.85);
  margin-top: 8px; letter-spacing: 1px;
}
.hero-badge {
  display: inline-block;
  margin-top: 14px;
  padding: 4px 18px;
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.35);
  border-radius: 20px;
  font-size: 12px; color: #fff;
  backdrop-filter: blur(4px);
}

/* ========== Modules ========== */
.modules {
  padding: 20px 16px 0;
  display: flex; flex-direction: column; gap: 12px;
}
.module-card {
  display: flex; align-items: center; gap: 14px;
  background: #fff;
  border-radius: 14px;
  padding: 18px 16px;
  box-shadow: 0 1px 6px rgba(0,0,0,0.04);
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
}
.module-card:active { transform: scale(0.97); box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
.module-icon { font-size: 32px; }
.module-info { flex: 1; min-width: 0; }
.module-title { font-size: 15px; font-weight: 600; color: #333; }
.module-desc { font-size: 12px; color: #999; margin-top: 4px; line-height: 1.4; }

/* ========== Preview Section ========== */
.preview-section {
  padding: 24px 16px 0;
}
.preview-title {
  font-size: 15px; font-weight: 600; color: #333;
  margin-bottom: 12px;
}
.preview-cards {
  display: flex; flex-direction: column; gap: 10px;
}
.task-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px 16px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.task-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 8px;
}
.task-tag {
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 11px; color: #fff; font-weight: 500;
}
.task-reward {
  font-size: 15px; font-weight: 700; color: #f59e0b;
}
.task-title {
  font-size: 14px; font-weight: 500; color: #333;
  margin-bottom: 8px;
  line-height: 1.4;
}
.task-meta {
  display: flex; gap: 12px;
  font-size: 11px; color: #999;
}

/* ========== Coming Soon ========== */
.coming-soon {
  text-align: center;
  padding: 48px 20px 32px;
}
.coming-soon-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }
.coming-soon-text { font-size: 15px; font-weight: 500; color: #666; }
.coming-soon-sub { font-size: 12px; color: #999; margin-top: 6px; }

/* ========== Toast ========== */
.toast {
  position: fixed;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(0.8);
  background: rgba(0,0,0,0.75);
  color: #fff;
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  z-index: 9999;
  opacity: 0;
  transition: all 0.3s ease;
  pointer-events: none;
  backdrop-filter: blur(8px);
}
.toast.show {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}
</style>