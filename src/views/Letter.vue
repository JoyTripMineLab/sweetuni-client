<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getJoyEvents } from '../api/joy.js'
import { safeBack } from '../utils/safeStorage'

const router = useRouter()
const STORAGE_KEY = 'letters_v1'

// 收件箱 + 发件箱
const allLetters = ref([])
const showComposer = ref(false)
const mode = ref('write') // 'write' = 写信, 'box' = 收件箱

function load() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) allLetters.value = JSON.parse(raw)
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allLetters.value))
}

// 收到的信（系统/陌生人寄来的）
function seedReceived() {
  const now = Date.now()
  return [
    { id: 1001, type: 'received', fromName: '一个陌生读者', text: '你好，我叫小桃。我很羡慕你们这样能勇敢在一起的人。我曾经很想要一个婚礼，但那个人失约了。希望你们的幸福是真实的。能回我一句吗？', receivedAt: now - 3 * 3600_000, read: false, mood: '💌' },
    { id: 1002, type: 'received', fromName: '外婆', text: '亲爱的孩子，外婆那天没能到。但外婆把传家的镯子托你妈给你了。出嫁那天记得戴上。外婆永远想你。', receivedAt: now - 86_400_000, read: true, mood: '💍' },
    { id: 1003, type: 'received', fromName: '闺蜜 · 苗苗', text: '宝宝！我看到你的喜帖了，我哭死！！！终于等到你！我们十年的约定，一起走进那个门。从今天起，你是我永远的新娘，也是我永远的女孩。', receivedAt: now - 2 * 86_400_000, read: true, mood: '🌸' }
  ]
}

const receivedLetters = computed(() => allLetters.value.filter(l => l.type === 'received'))
const sentLetters = computed(() => allLetters.value.filter(l => l.type === 'sent').sort((a, b) => b.sentAt - a.sentAt))

const draft = ref({ toName: '', text: '' })
const unreadCount = computed(() => receivedLetters.value.filter(l => !l.read).length)

function send() {
  if (!draft.value.toName || !draft.value.text) {
    showToast('请写下收件人和您的信')
    return
  }
  if (draft.value.text.length < 10) {
    showToast('至少 10 个字')
    return
  }
  allLetters.value.unshift({
    id: Date.now(),
    type: 'sent',
    toName: draft.value.toName,
    text: draft.value.text,
    sentAt: Date.now()
  })
  save()
  showComposer.value = false
  draft.value = { toName: '', text: '' }
  mode.value = 'box'
  showToast({ message: '信已寄出，TA 会收到的 💌', duration: 2000 })
}

const openLetter = ref(null)
function readLetter(l) {
  openLetter.value = l
  if (!l.read && l.type === 'received') {
    l.read = true
    save()
  }
}

function fmtDate(t) {
  const now = Date.now()
  const diff = now - t
  if (diff < 60_000) return '刚刚'
  if (diff < 3600_000) return Math.floor(diff / 60_000) + ' 分钟前'
  if (diff < 86_400_000) return Math.floor(diff / 3600_000) + ' 小时前'
  if (diff < 7 * 86_400_000) return Math.floor(diff / 86_400_000) + ' 天前'
  return new Date(t).toLocaleDateString('zh-CN')
}

// 抽签：随机看一封收到的信
function shuffleRead() {
  if (!receivedLetters.value.length) {
    showToast('暂时还没信，等一等')
    return
  }
  const idx = Math.floor(Math.random() * receivedLetters.value.length)
  readLetter(receivedLetters.value[idx])
}

async function fetchFromApi() {
  try {
    const res = await getJoyEvents({ joy_type: 'letter', sort: 'latest', limit: 50 })
    if (res.code === 0 && res.data.list && res.data.list.length > 0) {
      allLetters.value = res.data.list.map(j => ({
        id: j.id, type: 'received', fromName: '陌生人 #' + j.id,
        text: j.content || j.title,
        receivedAt: new Date(j.created_at).getTime(),
        read: false, mood: '💌'
      }))
      return true
    }
  } catch (e) { console.log('letter feed fetch failed, fallback to local:', e.message) }
  return false
}

onMounted(async () => {
  const apiOk = await fetchFromApi()
  if (!apiOk) {
    if (!localStorage.getItem(STORAGE_KEY)) {
      allLetters.value = seedReceived()
      save()
    } else {
      load()
    }
  }
  document.title = '匿名情书 · 甜蜜联盟'
})
</script>

<template>
  <div class="letter-page">
    <van-nav-bar title="匿名情书" left-arrow @click-left="safeBack(router)" />

    <!-- 模式切换 -->
    <div class="mode-switch">
      <div class="mode-item" :class="{ active: mode === 'box' }" @click="mode = 'box'">
        收件箱 <span v-if="unreadCount > 0" class="dot">{{ unreadCount }}</span>
      </div>
      <div class="mode-item" :class="{ active: mode === 'write' }" @click="mode = 'write'">
        写信
      </div>
    </div>

    <!-- 收件箱模式 -->
    <div v-if="mode === 'box'" class="box-view">
      <div class="hero-card" @click="shuffleRead">
        <div class="hero-icon">🎲</div>
        <div class="hero-text">随机抽一封信</div>
        <div class="hero-sub">点一下，看一封此刻该读的</div>
      </div>

      <div v-if="receivedLetters.length === 0" class="empty">
        <div style="font-size: 56px; opacity: 0.4;">📭</div>
        <div>暂时没信，再等等</div>
      </div>

      <div v-else class="letter-list">
        <div
          v-for="l in receivedLetters" :key="l.id"
          class="letter-card"
          :class="{ unread: !l.read }"
          @click="readLetter(l)"
        >
          <div class="letter-icon">{{ l.mood || '💌' }}</div>
          <div class="letter-content">
            <div class="letter-from">
              来自 {{ l.fromName }}
              <span v-if="!l.read" class="new-dot">NEW</span>
            </div>
            <div class="letter-preview">{{ l.text.slice(0, 60) }}{{ l.text.length > 60 ? '...' : '' }}</div>
            <div class="letter-time">{{ fmtDate(l.receivedAt) }}</div>
          </div>
        </div>
      </div>

      <div v-if="sentLetters.length" class="section-divider">📮 我寄出的 ({{ sentLetters.length }})</div>
      <div v-if="sentLetters.length" class="letter-list">
        <div v-for="l in sentLetters" :key="l.id" class="letter-card sent" @click="readLetter(l)">
          <div class="letter-icon">📮</div>
          <div class="letter-content">
            <div class="letter-from">寄给 {{ l.toName }}</div>
            <div class="letter-preview">{{ l.text.slice(0, 60) }}{{ l.text.length > 60 ? '...' : '' }}</div>
            <div class="letter-time">{{ fmtDate(l.sentAt) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 写信模式 -->
    <div v-else class="write-view">
      <div class="write-card">
        <div class="write-title">💌 写一封信</div>
        <p class="write-tip">把心里放了很久的话，写给 TA。平台会把您的信珍藏起来，TA 会在合适的时候看见。</p>
        <van-cell-group inset class="form">
          <van-field v-model="draft.toName" label="收件人" placeholder="TA 的名字，或一个称呼" />
        </van-cell-group>
        <van-field
          v-model="draft.text" type="textarea" rows="8"
          placeholder="亲爱的..." maxlength="500"
          show-word-limit class="form-text"
        />
        <van-button type="primary" block round @click="send" class="send-btn">📮 寄出</van-button>
      </div>
    </div>

    <!-- 写信浮动按钮 -->
    <div v-if="mode === 'box'" class="float-write" @click="mode = 'write'">✍️ 写一封</div>

    <!-- 信件详情弹层 -->
    <van-popup v-model:show="openLetter" :style="{ width: '90%', maxWidth: '420px', borderRadius: '12px' }">
      <div v-if="openLetter" class="letter-detail">
        <div class="detail-header">
          <span class="detail-from">
            {{ openLetter.type === 'received' ? '来自' : '寄给' }} {{ openLetter.fromName || openLetter.toName }}
          </span>
          <span class="detail-close" @click="openLetter = null">关闭</span>
        </div>
        <div class="detail-text">{{ openLetter.text }}</div>
        <div class="detail-footer">
          {{ fmtDate(openLetter.receivedAt || openLetter.sentAt) }} · {{ openLetter.type === 'received' ? '陌生人或至亲寄来' : '您寄出的' }}
        </div>
      </div>
    </van-popup>
  </div>

    <div class="float-publish" @click="$router.push('/publish')">📝 我也要记录</div>
</template>

<style scoped>
.letter-page { background: #fff8f3; min-height: 100vh; padding-bottom: 80px; }

.mode-switch {
  display: flex;
  background: white;
  margin: 12px 16px;
  border-radius: 12px;
  padding: 4px;
}
.mode-item {
  flex: 1;
  text-align: center;
  padding: 10px;
  font-size: 14px;
  color: #888;
  border-radius: 10px;
  cursor: pointer;
  position: relative;
}
.mode-item.active {
  background: linear-gradient(135deg, #e8477c, #c2185b);
  color: white;
}
.dot {
  background: white;
  color: #c2185b;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 8px;
  margin-left: 4px;
  font-weight: 600;
}
.mode-item.active .dot { background: white; color: #c2185b; }

.hero-card {
  text-align: center;
  margin: 16px;
  padding: 32px 16px;
  background: linear-gradient(135deg, #fff8e1, #fff3e0);
  border-radius: 14px;
  cursor: pointer;
  border: 2px dashed #e8477c;
}
.hero-icon { font-size: 56px; margin-bottom: 8px; }
.hero-text { font-size: 18px; font-weight: 600; color: #c2185b; margin-bottom: 4px; }
.hero-sub { font-size: 12px; color: #888; }

.empty { text-align: center; padding: 80px 20px; color: #aaa; }

.letter-list { padding: 0 16px; }
.letter-card {
  display: flex;
  background: white;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 10px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  cursor: pointer;
  align-items: flex-start;
}
.letter-card.unread { background: linear-gradient(90deg, #fff5f7, white); border-left: 3px solid #e8477c; }
.letter-card.sent { opacity: 0.85; }
.letter-icon { font-size: 32px; margin-right: 12px; flex-shrink: 0; }
.letter-content { flex: 1; min-width: 0; }
.letter-from {
  font-size: 13px;
  color: #333;
  font-weight: 600;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.new-dot {
  background: #e8477c;
  color: white;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 8px;
}
.letter-preview {
  font-size: 12px;
  color: #888;
  line-height: 1.5;
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.letter-time { font-size: 10px; color: #aaa; }

.section-divider {
  font-size: 13px;
  color: #666;
  padding: 24px 16px 8px;
  font-weight: 600;
}

.write-card {
  background: white;
  margin: 16px;
  border-radius: 14px;
  padding: 20px 0;
}
.write-title {
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #e8477c, #c2185b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 8px;
}
.write-tip {
  padding: 0 16px 16px;
  font-size: 13px;
  color: #888;
  line-height: 1.6;
  text-align: center;
}
.form { margin-bottom: 0; }
.form-text { margin: 16px 16px 20px; }
.send-btn {
  margin: 0 16px;
  width: calc(100% - 32px);
}

.float-write {
  position: fixed;
  bottom: 24px;
  right: 16px;
  background: linear-gradient(135deg, #e8477c, #c2185b);
  color: white;
  padding: 12px 20px;
  border-radius: 24px;
  font-size: 14px;
  box-shadow: 0 4px 16px rgba(232, 71, 124, 0.4);
  z-index: 10;
  cursor: pointer;
}

.letter-detail { padding: 20px; max-height: 70vh; overflow-y: auto; }
.detail-header {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #c2185b;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f5e1e8;
}
.detail-close { color: #888; cursor: pointer; }
.detail-text {
  font-size: 16px;
  color: #333;
  line-height: 1.8;
  white-space: pre-wrap;
  font-family: 'KaiTi', serif;
  padding: 12px 0;
}
.detail-footer {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px dashed #f5e1e8;
  font-size: 11px;
  color: #aaa;
  text-align: right;
}
</style>
