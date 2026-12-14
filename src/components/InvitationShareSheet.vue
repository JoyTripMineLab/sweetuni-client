<!--
  InvitationShareSheet.vue · 喜帖分享面板
  未央 2026-12-04 · 对齐沐燊需求 5：① 微信分享 ② 手机号短信推送 ③ 复制链接
  分发出去的成品喜帖只发给指定宾客，不进公共瀑布流；记录落 invitation_sends →「我的喜帖 · 我发出的喜帖」
-->
<template>
  <van-popup
    :show="show"
    position="bottom"
    round
    :style="{ paddingBottom: 'env(safe-area-inset-bottom)' }"
    @update:show="v => emit('update:show', v)"
  >
    <div class="share-panel">
      <div class="share-head">
        <span class="share-title">分享喜帖</span>
        <van-icon name="cross" class="share-close" @click="emit('update:show', false)" />
      </div>
      <p class="share-sub">发给指定宾客 · 不进公共模板瀑布流</p>

      <!-- 三个分享方式 -->
      <div class="share-ways">
        <button class="way" @click="onWechat">
          <span class="way-ico way-wechat"><van-icon name="chat" /></span>
          <span class="way-label">微信</span>
        </button>
        <button class="way" @click="mode = 'sms'">
          <span class="way-ico way-sms"><van-icon name="phone" /></span>
          <span class="way-label">短信</span>
        </button>
        <button class="way" @click="onCopy">
          <span class="way-ico way-link"><van-icon name="link-o" /></span>
          <span class="way-label">复制链接</span>
        </button>
      </div>

      <!-- 微信引导 -->
      <div v-if="mode === 'wechat'" class="way-body">
        <p v-if="inWechat" class="body-tip">
          点击右上角 <b>···</b> → 发送给朋友 / 分享到朋友圈
        </p>
        <p v-else class="body-tip">
          链接已复制，打开微信粘贴给好友或发到群聊即可
        </p>
        <van-button block round type="primary" color="#C41E3A" @click="finish('wechat')">
          我已分享
        </van-button>
      </div>

      <!-- 短信推送 -->
      <div v-if="mode === 'sms'" class="way-body">
        <van-field
          v-model="phones"
          type="textarea"
          rows="2"
          autosize
          maxlength="200"
          placeholder="输入宾客手机号，多个用逗号分隔"
          class="phone-field"
        />
        <p class="body-tip">最多 20 位 · 短信通道审批通过后自动发送链接</p>
        <van-button block round type="primary" color="#C41E3A" :loading="saving" @click="onSms">
          发送短信
        </van-button>
      </div>

      <!-- 任务机制提示 -->
      <div class="task-tip">
        <van-icon name="gift-o" />
        <span>转发模板到群聊或朋友圈，可解锁模板使用权并获积分/喜糖</span>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { ref, computed } from 'vue'
import { showToast } from 'vant'
import api from '../api/index.js'

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '我的喜帖' },
  templateId: { type: [Number, String], default: null },
  coverUrl: { type: String, default: '' },
  payload: { type: [Object, Array], default: null }
})
const emit = defineEmits(['update:show', 'sent'])

const mode = ref('')
const phones = ref('')
const saving = ref(false)
const inWechat = computed(() => /MicroMessenger/i.test(navigator.userAgent))

function shareUrl() {
  return window.location.href
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  }
}

async function onCopy() {
  const ok = await copyText(shareUrl())
  if (!ok) return showToast('复制失败，请长按页面链接')
  await finish('link')
}

async function onWechat() {
  mode.value = 'wechat'
  if (!inWechat.value) {
    const ok = await copyText(shareUrl())
    showToast(ok ? '链接已复制，去微信粘贴发送' : '复制失败，请手动复制')
  }
}

function parsePhones() {
  return phones.value.split(/[,，\s]+/).map(s => s.trim())
    .filter(p => /^1\d{10}$/.test(p))
}

async function onSms() {
  const list = parsePhones()
  if (!list.length) return showToast('请输入正确的手机号')
  if (list.length > 20) return showToast('一次最多 20 位宾客')
  saving.value = true
  try {
    await finish('sms', list)
  } finally {
    saving.value = false
  }
}

async function finish(channel, guestPhones = []) {
  let recorded = false
  try {
    const res = await api.post('/invitations/sends', {
      template_id: props.templateId,
      title: props.title,
      cover_url: props.coverUrl,
      channel,
      guest_phones: guestPhones,
      payload: props.payload
    })
    if (res.code === 0) {
      recorded = true
      emit('sent', res.data)
    }
  } catch {
    // 未登录 / 网络异常：分享动作本身不阻断，但不谎称已记录
  }
  const done = {
    wechat: '已分享 · 记录已存「我的喜帖」',
    sms: `已记录 ${guestPhones.length} 位宾客 · 短信通道审批后自动发送`,
    link: '链接已复制 · 记录已存「我的喜帖」'
  }[channel]
  const onlyShare = {
    wechat: '已复制链接，去微信粘贴发送',
    sms: `${guestPhones.length} 位宾客已填 · 登录后才会记录`,
    link: '链接已复制（登录后可记录到「我的喜帖」）'
  }[channel]
  showToast(recorded ? done : onlyShare)
  mode.value = ''
  emit('update:show', false)
}
</script>

<style scoped>
.share-panel { padding: 18px 16px 12px; background: #fff; }
.share-head { display: flex; align-items: center; justify-content: space-between; }
.share-title { font-size: 16px; font-weight: 700; color: #2b2b2b; }
.share-close { color: #bbb; font-size: 18px; }
.share-sub { margin: 6px 0 16px; font-size: 12px; color: #a0a0a0; }

.share-ways { display: flex; justify-content: space-around; padding: 4px 0 8px; }
.way {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px;
  background: none; border: none; font-family: inherit; cursor: pointer;
}
.way:active { transform: scale(0.94); }
.way-ico {
  width: 48px; height: 48px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 22px;
}
.way-wechat { background: #09BB07; }
.way-sms { background: #4A90D9; }
.way-link { background: #C41E3A; }
.way-label { font-size: 12px; color: #555; }

.way-body { margin-top: 10px; padding: 12px; border-radius: 12px; background: #faf7f5; }
.body-tip { margin: 0 0 10px; font-size: 12px; color: #8a8a8a; line-height: 1.5; }
.phone-field { border-radius: 8px; background: #fff; margin-bottom: 8px; font-size: 13px; }

.task-tip {
  display: flex; align-items: center; gap: 6px;
  margin-top: 14px; padding-top: 12px; border-top: 1px solid #f2ece9;
  font-size: 11px; color: #b58b6a;
}
</style>
