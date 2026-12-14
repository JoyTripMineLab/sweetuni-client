<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getJoyEvents } from '../api/joy.js'
import { safeJsonParse, safeJsonSet, safeBack } from '../utils/safeStorage'

// 世界告白墙 · 520.baby 核心场景
// 存储在 localStorage，key: `confessions_v1`

const router = useRouter()

const STORAGE_KEY = 'confessions_v1'

const confessions = ref([])

function load() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) {
    confessions.value = JSON.parse(raw)
  } else {
    // 首次进入 · seed 7 条示例
    confessions.value = seedData()
    save()
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(confessions.value))
}

function seedData() {
  const now = Date.now()
  return [
    { id: 1, text: '从三年前的外卖小哥，到今天的新郎官。谢谢你看见我所有的普通，又把它过成了不普通。', author: '小雨', city: '南阳', likes: 8923, timeAgo: '刚刚', icon: '💐', mood: '感恩', createdAt: now - 60_000 },
    { id: 2, text: '在一起 1800 天，没说过一次分手。他说 "吵架可以，别过夜"。这是我们的默契。', author: '老周 & 苗苗', city: '深圳', likes: 5621, timeAgo: '2 小时前', icon: '🌿', mood: '默契', createdAt: now - 7200_000 },
    { id: 3, text: '我爸第一次见我妈外公，叫了一声"外爷"。我妈说，光这一句，就把心交了一半。', author: '阿宁', city: '郑州', likes: 4302, timeAgo: '5 小时前', icon: '🏮', mood: '传承', createdAt: now - 18_000_000 },
    { id: 4, text: '异地第 1096 天。她飞过来陪我过生日，手里攥着一束快蔫了的玫瑰。她说"等了太久"。', author: '七七', city: '上海', likes: 7821, timeAgo: '今天 09:14', icon: '🌹', mood: '思念', createdAt: now - 9 * 3600_000 },
    { id: 5, text: '他求婚时说的话我没记住，只记得戒指是外婆留下来的那一枚。三代人的爱。', author: '婉婉', city: '杭州', likes: 6702, timeAgo: '昨天', icon: '💍', mood: '信物', createdAt: now - 86_400_000 },
    { id: 6, text: '婚礼上没哭。但听到女儿喊我"妈妈"那一刻，眼泪掉下来。', author: '念念', city: '成都', likes: 11_207, timeAgo: '昨天', icon: '🥹', mood: '感动', createdAt: now - 90_000_000 },
    { id: 7, text: '明制汉婚那天，全城路过的游客都停下拍照。三书六礼不是表演，是我们自己的根。', author: '喜盟 · 集体婚礼', city: '南阳', likes: 18_293, timeAgo: '3 天前', icon: '🏯', mood: '仪式', createdAt: now - 3 * 86_400_000 }
  ]
}

const showComposer = ref(false)
const draft = ref({ text: '', author: '', city: '南阳', mood: '感恩', icon: '💐' })
const moods = [
  { label: '感恩', icon: '💐' }, { label: '默契', icon: '🌿' }, { label: '传承', icon: '🏮' },
  { label: '思念', icon: '🌹' }, { label: '信物', icon: '💍' }, { label: '感动', icon: '🥹' },
  { label: '仪式', icon: '🏯' }, { label: '日常', icon: '☕' }
]

// 2026-07-12 修白屏:顶层 JSON.parse 用 safeJsonParse 兜底,localStorage 污染不再 SyntaxError
const likedSet = ref(new Set(safeJsonParse('confession_likes', [])))

function toggleLike(item) {
  const key = `${item.id}`
  const s = new Set(likedSet.value)
  if (s.has(key)) {
    s.delete(key)
    item.likes--
  } else {
    s.add(key)
    item.likes++
  }
  likedSet.value = s
  safeJsonSet('confession_likes', [...s])
}

function publish() {
  if (!draft.value.text || !draft.value.author) {
    showToast('请写下您的话，留下您的名字')
    return
  }
  if (draft.value.text.length < 5) {
    showToast('至少 5 个字，告白太短会被淹没')
    return
  }
  const now = Date.now()
  confessions.value.unshift({
    id: now,
    text: draft.value.text,
    author: draft.value.author,
    city: draft.value.city,
    likes: 0,
    timeAgo: '刚刚',
    icon: draft.value.icon,
    mood: draft.value.mood,
    createdAt: now
  })
  save()
  showComposer.value = false
  draft.value = { text: '', author: '', city: '南阳', mood: '感恩', icon: '💐' }
  showToast({ message: '告白已上墙，世界看见了您 💕', duration: 2000 })
}

const sortedConfessions = computed(() =>
  [...confessions.value].sort((a, b) => b.likes - a.likes)
)

function fmtNum(n) {
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

async function fetchFromApi() {
  try {
    const res = await getJoyEvents({ joy_type: 'confession', sort: 'hot', limit: 50 })
    if (res.code === 0 && res.data.list && res.data.list.length > 0) {
      confessions.value = res.data.list.map(j => ({
        id: j.id, text: j.content || j.title, author: '匿名告白者',
        city: j.location_city || '未知', likes: j.like_count || 0,
        timeAgo: '刚刚', icon: '💐', mood: '告白',
        createdAt: new Date(j.created_at).getTime()
      }))
      return true
    }
  } catch (e) { console.log('confession feed fetch failed, fallback to local:', e.message) }
  return false
}

onMounted(async () => {
  const apiOk = await fetchFromApi()
  if (!apiOk) load()
  document.title = '世界告白 · 甜蜜联盟'
})
</script>

<template>
  <div class="confession-page">
    <van-nav-bar title="世界告白墙" left-arrow @click-left="safeBack(router)">
      <template #right>
        <van-icon name="edit" size="18" @click="showComposer = true" />
      </template>
    </van-nav-bar>

    <!-- 顶部引导 -->
    <div class="hero-banner">
      <div class="hero-title">💌 你敢写，世界就敢听</div>
      <div class="hero-sub">{{ confessions.length }} 条告白 · {{ sortedConfessions.reduce((s, c) => s + c.likes, 0) }} 次心动</div>
    </div>

    <!-- 告白卡片 -->
    <div v-if="sortedConfessions.length === 0" class="empty-confession">
      <div class="empty-icon">💌</div>
      <div class="empty-title">还没人告白</div>
      <div class="empty-tip">写下第一句，让世界听见你</div>
      <van-button round type="primary" size="small" @click="showComposer = true">大胆告白</van-button>
    </div>
    <div v-else class="card-list">
      <div v-for="c in sortedConfessions" :key="c.id" class="confession-card">
        <div class="card-top">
          <div class="mood-badge">{{ c.icon }} {{ c.mood }}</div>
          <div class="time">{{ c.timeAgo }}</div>
        </div>
        <div class="card-text">{{ c.text }}</div>
        <div class="card-bottom">
          <div class="author">
            <span class="author-name">{{ c.author }}</span>
            <span class="author-city">📍 {{ c.city }}</span>
          </div>
          <div class="like-btn" :class="{ liked: likedSet.has(String(c.id)) }" @click="toggleLike(c)">
            <span class="like-icon">{{ likedSet.has(String(c.id)) ? '❤️' : '🤍' }}</span>
            <span class="like-num">{{ fmtNum(c.likes) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="float-write" @click="showComposer = true">✍️ 我也想告白</div>

    <!-- 发布弹层 -->
    <van-popup v-model:show="showComposer" position="bottom" round :style="{ maxHeight: '85vh' }">
      <div class="composer">
        <div class="composer-header">
          <span class="cancel" @click="showComposer = false">取消</span>
          <span class="title">写下告白</span>
          <span class="publish" @click="publish">发布</span>
        </div>

        <van-field
          v-model="draft.text" type="textarea" rows="5"
          placeholder="说点真心话吧，从心里流淌出来的话..." maxlength="200"
          show-word-limit class="composer-text"
        />

        <van-cell-group inset class="meta-form">
          <van-field v-model="draft.author" label="署名" placeholder="您的名字或昵称" />
          <van-field v-model="draft.city" label="城市" placeholder="您所在的城市" />
        </van-cell-group>

        <div class="mood-picker">
          <div class="mood-label">选一种心情</div>
          <div class="mood-grid">
            <div
              v-for="m in moods" :key="m.label"
              class="mood-item"
              :class="{ active: draft.mood === m.label }"
              @click="draft.mood = m.label; draft.icon = m.icon"
            >
              <div class="mood-icon">{{ m.icon }}</div>
              <div class="mood-name">{{ m.label }}</div>
            </div>
          </div>
        </div>
      </div>
    </van-popup>
  </div>

    <div class="float-publish" @click="$router.push('/publish')">📝 我也要记录</div>
</template>

<style scoped>
.confession-page { background: linear-gradient(180deg, #fff5f7 0%, #fafafa 100%); min-height: 100vh; padding-bottom: 80px; }
.hero-banner {
  text-align: center;
  padding: 20px 16px 24px;
  background: linear-gradient(135deg, #fce4ec, #fff0f5);
}
.hero-title {
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #e8477c, #c2185b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 6px;
}
.hero-sub { font-size: 13px; color: #888; }
.card-list { padding: 12px 16px; display: flex; flex-direction: column; gap: 12px; }
.confession-card {
  background: white;
  border-radius: 14px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(232, 71, 124, 0.08);
  border: 1px solid #fce4ec;
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.mood-badge {
  font-size: 12px;
  padding: 3px 10px;
  background: #fce4ec;
  color: #c2185b;
  border-radius: 12px;
}
.time { font-size: 11px; color: #aaa; }
.card-text {
  font-size: 15px;
  color: #333;
  line-height: 1.7;
  padding: 4px 0 14px;
}
.card-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px dashed #f5e1e8;
}
.author { display: flex; flex-direction: column; gap: 2px; }
.author-name { font-size: 13px; color: #666; font-weight: 600; }
.author-city { font-size: 11px; color: #aaa; }
.like-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: 16px;
  background: #f5f5f5;
  transition: all 0.2s;
  cursor: pointer;
}
.like-btn.liked { background: #fce4ec; }
.like-icon { font-size: 14px; }
.like-num { font-size: 12px; color: #666; }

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

.composer { background: white; padding-bottom: 20px; }
.composer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f5f5f5;
}
.cancel, .publish { font-size: 14px; color: #666; cursor: pointer; }
.publish { color: #e8477c; font-weight: 600; }
.title { font-size: 15px; font-weight: 600; color: #333; }
.composer-text { padding: 16px; }
.meta-form { margin: 0; }
.mood-picker { padding: 16px; }
.mood-label { font-size: 13px; color: #666; margin-bottom: 10px; }
.mood-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.mood-item {
  text-align: center;
  padding: 10px 4px;
  border: 1px solid #f0f0f0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}
.mood-item.active {
  background: linear-gradient(135deg, #fce4ec, #fff);
  border-color: #e8477c;
}
.mood-icon { font-size: 24px; margin-bottom: 4px; }
.mood-name { font-size: 11px; color: #666; }
</style>

/* 空态样式(2026-07-09 未央加) */
.empty-confession {
  text-align: center;
  padding: 60px 20px;
  color: #888;
}
.empty-confession .empty-icon { font-size: 72px; opacity: 0.6; margin-bottom: 12px; }
.empty-confession .empty-title { font-size: 16px; color: #555; margin-bottom: 6px; }
.empty-confession .empty-tip { font-size: 13px; color: #999; margin-bottom: 16px; }
