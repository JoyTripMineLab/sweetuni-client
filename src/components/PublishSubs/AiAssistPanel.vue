<!--
  AiAssistPanel.vue · 发布页 AI 智能助手子组件
  未央 2026-10-12 · P2-4-3c: AI 辅助发布按钮组件提取
  
  包含: AI 面板(可折叠) + 聊天历史 + 输入框 + 推荐标题快捷按钮 + AI 确认弹窗
  
  Props:
    messages        聊天历史 [{role: 'user'|'bot', text: string}]
    expanded        面板是否展开
    taskState       AI 任务状态('idle'|'running'|'done'|'failed')
    inputText       输入框内容(双向绑定)
    showConfirm     是否显示 AI 确认弹窗
    confirmShown    本次会话是否已弹过确认(防重复)
  
  Emits:
    toggle          点击面板头部(展开/折叠)
    send            发送消息(inputText 不为空时)
    quick-suggest   点击"推荐标题"按钮
    update:inputText 输入框内容变化
    confirm-generate 确认弹窗 → "确认生成"
    confirm-skip    确认弹窗 → "跳过 AI"
    close-confirm   关闭确认弹窗(点击遮罩)
-->
<template>
  <!-- AI 智能助手面板 -->
  <div class="gi-ai-panel">
    <div class="gi-ai-header" @click="emit('toggle')">
      <div class="gi-ai-status">
        <span class="gi-ai-pulse"></span>
        <span class="gi-ai-name">AI 智能助手</span>
      </div>
      <span class="gi-ai-toggle">{{ expanded ? '收起' : '展开' }}</span>
    </div>
    <div v-show="expanded" class="gi-ai-body">
      <div class="gi-ai-chat" ref="chatRef">
        <div v-if="messages.length === 0" class="gi-ai-empty">
          <span class="gi-ai-empty-icon">🤖</span>
          <p class="gi-ai-empty-text">你好,我是 520.baby AI 助手</p>
          <p class="gi-ai-empty-hint">可以帮你:写文案 / 生成标签 / 优化标题</p>
          <button class="gi-ai-quick-btn" @click="emit('quick-suggest')">推荐标题</button>
        </div>
        <div v-for="(msg, idx) in messages" :key="idx" class="gi-ai-msg" :class="msg.role">
          <span class="gi-ai-avatar">{{ msg.role === 'bot' ? '🤖' : '💕' }}</span>
          <div class="gi-ai-bubble">{{ msg.text }}</div>
        </div>
      </div>
      <div class="gi-ai-input-row">
        <input
          :value="inputText"
          @input="emit('update:inputText', $event.target.value)"
          @keyup.enter="handleSend"
          class="gi-ai-input"
          placeholder="问我:推荐标题 / 写文案 / 加标签..."
        />
        <button class="gi-ai-send-btn" @click="handleSend" :disabled="!inputText.trim()">发送</button>
      </div>
    </div>
  </div>

  <!-- AI 确认弹窗(沐燊 07:33 拍板) -->
  <transition name="gi-fade">
    <div v-if="showConfirm" class="gi-ai-confirm-overlay" @click.self="emit('close-confirm')">
      <div class="gi-ai-confirm-card">
        <div class="gi-ai-confirm-icon">🤖</div>
        <div class="gi-ai-confirm-title">图片已全部加载完成</div>
        <div class="gi-ai-confirm-desc">是否使用 AI 一键生成标题、正文、联盟点评、话题标签?</div>
        <div class="gi-ai-confirm-actions">
          <button class="gi-ai-confirm-btn primary" @click="emit('confirm-generate')">✨ 确认上传并 AI 生成文案</button>
          <button class="gi-ai-confirm-btn secondary" @click="emit('confirm-skip')">跳过 AI 直接发布</button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  messages: { type: Array, default: () => [] },
  expanded: { type: Boolean, default: true },
  taskState: { type: String, default: 'idle' },
  inputText: { type: String, default: '' },
  showConfirm: { type: Boolean, default: false },
  confirmShown: { type: Boolean, default: false }
})

const emit = defineEmits([
  'toggle',
  'send',
  'quick-suggest',
  'update:inputText',
  'confirm-generate',
  'confirm-skip',
  'close-confirm'
])

const chatRef = ref(null)

function handleSend() {
  if (props.inputText.trim()) {
    emit('send')
  }
}

// 暴露 chat ref 给父组件(用于 scroll to bottom)
defineExpose({ chatRef })
</script>
