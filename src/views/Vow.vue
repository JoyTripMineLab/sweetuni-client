<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import api, { unwrapData } from '../api'
import { safeJsonParse, safeJsonSet, safeBack } from '../utils/safeStorage'

// 2026-07-06 未央 · 顶部精选誓言接 /api/knowledge?category=speech (item_type=sample)

const router = useRouter()
const STORAGE_KEY = 'vows_v1'

// 婚誓模板
const templates = ref([
  {
    id: 't1', style: '白首契约', era: '明制汉婚',
    text: '从兹缔结，白首之约；二心相许，永结同好。\n愿此契书，长守百年；山盟海誓，琴瑟和鸣。',
    note: '适用于明制汉婚 / 三书六礼场景'
  },
  {
    id: 't2', style: '西式婚誓', era: '教堂婚礼',
    text: 'I take you to be my partner in life.\nTo have and to hold, from this day forward.\nFor better, for worse, for richer, for poorer,\nIn sickness and in health, until death do us part.',
    note: '中文对照：自今日起，结为夫妻；无论贫富、疾病、健康，至死不分离'
  },
  {
    id: 't3', style: '暖心日常', era: '小型家宴',
    text: '我不会说我爱你一万年，\n我只想说，今天起，\n你来做的早餐，我洗碗；\n你加班的夜晚，我等你；\n你累了，我抱你。',
    note: '适用于小型家宴、亲友祝福场景'
  },
  {
    id: 't4', style: '古风誓言', era: '中式传统',
    text: '两姓联姻，一堂缔约；\n良缘永结，匹配同称。\n看此日桃花灼灼，宜室宜家；\n卜他年瓜瓞绵绵，尔昌尔炽。',
    note: '出自民国婚书，典雅而庄重'
  },
  {
    id: 't5', style: '极简浪漫', era: '草坪婚礼',
    text: '我愿成为你的港湾。\n你归来时，灯已亮；\n你远行时，路不黑。\n我们之间，不用说"永远"，\n每一天，都是永远的开始。',
    note: '适用于户外草坪 / 极简风格婚礼'
  },
  {
    id: 't6', style: '诙谐真诚', era: '年轻人小院',
    text: '我不会承诺给你全世界，\n但我会把我世界的你放在最中间。\n你负责貌美如花，\n我负责赚钱养家；\n你负责刁难我，\n我负责永远不认输。',
    note: '适用于轻松幽默的年轻婚礼'
  }
])

// 用户上传的誓言（localStorage）
const userVows = ref([])

function load() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) userVows.value = JSON.parse(raw)
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(userVows.value))
}

// 对某条模板点赞(2026-07-12 修白屏:顶层 JSON.parse 用 safeJsonParse 兜底)
const likedTemplates = ref(new Set(safeJsonParse('vow_likes', [])))
const likeCount = ref(safeJsonParse('vow_likes_count', {}))

function toggleLike(t) {
  const s = new Set(likedTemplates.value)
  const counts = { ...likeCount.value }
  if (s.has(t.id)) {
    s.delete(t.id)
    counts[t.id] = (counts[t.id] || 0) - 1
  } else {
    s.add(t.id)
    counts[t.id] = (counts[t.id] || 0) + 1
  }
  likedTemplates.value = s
  likeCount.value = counts
  safeJsonSet('vow_likes', [...s])
  safeJsonSet('vow_likes_count', counts)
  localStorage.setItem('vow_likes', JSON.stringify([...s]))
  localStorage.setItem('vow_likes_count', JSON.stringify(counts))
}

function likeNum(t) {
  return likeCount.value[t.id] || 0
}

// 发布用户誓言
const showComposer = ref(false)
const draft = ref({ text: '', author: '', era: '中式传统' })

function publish() {
  if (!draft.value.text || !draft.value.author) {
    showToast('请写下您的话，留下您的名字')
    return
  }
  if (draft.value.text.length < 10) {
    showToast('至少 10 个字，誓言太短会被淹没')
    return
  }
  const now = Date.now()
  userVows.value.unshift({
    id: now,
    text: draft.value.text,
    author: draft.value.author,
    era: draft.value.era,
    createdAt: now
  })
  save()
  showComposer.value = false
  draft.value = { text: '', author: '', era: '中式传统' }
  showToast({ message: '您的誓言已铭记 💍', duration: 2000 })
}

const totalCount = computed(() => templates.value.length + userVows.value.length)

function fmtNum(n) {
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

function copyVow(t) {
  navigator.clipboard?.writeText(t.text).then(() => {
    showToast({ message: '誓言已复制，可以粘贴到请柬里了 ✨', duration: 2000 })
  })
}

async function fetchFromApi() {
  // 拉知识库「多角色婚礼致辞库」的 sample 类型项,作为精选誓言源
  try {
    const data = await unwrapData(api.get('/knowledge', { params: { category: 'speech' } }))
    const items = (data?.items || []).filter(it => it.item_type === 'sample').slice(0, 8)
    if (items.length === 0) return false
    // 拼成模板数组
    templates.value = items.map((it, idx) => ({
      id: 'api-' + it.id,
      style: '精选致辞',
      era: '喜盟 · 知识库',
      text: it.content,
      note: '来源:喜盟知识库 / 分类:speech',
      fromApi: true
    }))
    return true
  } catch (e) {
    console.log('vow feed fetch failed, fallback to local:', e.message)
    return false
  }
}

onMounted(async () => {
  const ok = await fetchFromApi()
  if (!ok) load()
  document.title = '白首契约 · 甜蜜联盟'
})
</script>

<template>
  <div class="vow-page">
    <van-nav-bar title="白首契约 · 婚誓墙" left-arrow @click-left="safeBack(router)">
      <template #right>
        <van-icon name="edit" size="18" @click="showComposer = true" />
      </template>
    </van-nav-bar>

    <!-- 顶部引导 -->
    <div class="hero-banner">
      <div class="hero-icon">💍</div>
      <div class="hero-title">写下彼此的承诺</div>
      <div class="hero-sub">{{ totalCount }} 份誓言在此 · 从模板选一句，或写一句属于你的</div>
    </div>

    <!-- 模板誓言 -->
    <div class="section-title">📜 经典婚誓模板</div>
    <div class="card-list">
      <div v-for="t in templates" :key="t.id" class="vow-card">
        <div class="card-top">
          <div class="style-badge">{{ t.style }}</div>
          <div class="era">{{ t.era }}</div>
        </div>
        <div class="vow-text">{{ t.text }}</div>
        <div class="note">{{ t.note }}</div>
        <div class="card-bottom">
          <div class="copy-btn" @click="copyVow(t)">📋 复制全文</div>
          <div class="like-btn" :class="{ liked: likedTemplates.has(t.id) }" @click="toggleLike(t)">
            {{ likedTemplates.has(t.id) ? '❤️' : '🤍' }} {{ fmtNum(likeNum(t)) }}
          </div>
        </div>
      </div>
    </div>

    <!-- 用户誓言 -->
    <div v-if="userVows.length" class="section-title">💕 新人寄誓</div>
    <div v-if="userVows.length" class="card-list">
      <div v-for="v in userVows" :key="v.id" class="user-vow-card">
        <div class="user-vow-text">{{ v.text }}</div>
        <div class="user-vow-meta">
          <span class="user-vow-author">— {{ v.author }}</span>
          <span class="user-vow-era">{{ v.era }}</span>
        </div>
      </div>
    </div>

    <div class="float-write" @click="showComposer = true">✍️ 我也写一句</div>

    <!-- 发布弹层 -->
    <van-popup v-model:show="showComposer" position="bottom" round :style="{ maxHeight: '80vh' }">
      <div class="composer">
        <div class="composer-header">
          <span class="cancel" @click="showComposer = false">取消</span>
          <span class="title">写下誓言</span>
          <span class="publish" @click="publish">铭记</span>
        </div>
        <van-field
          v-model="draft.text" type="textarea" rows="6"
          placeholder="从心里流淌出来的话..." maxlength="300"
          show-word-limit class="composer-text"
        />
        <van-cell-group inset class="meta-form">
          <van-field v-model="draft.author" label="署名" placeholder="您和 TA 的名字" />
          <van-field v-model="draft.era" label="场景" placeholder="如：中式/西式/草坪婚礼" />
        </van-cell-group>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.vow-page { background: linear-gradient(180deg, #fff8e1 0%, #fafafa 100%); min-height: 100vh; padding-bottom: 80px; }
.hero-banner {
  text-align: center;
  padding: 24px 16px;
  background: linear-gradient(135deg, #fff8e1, #fff3e0);
}
.hero-icon { font-size: 56px; margin-bottom: 8px; }
.hero-title {
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #c2185b, #b8860b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 6px;
}
.hero-sub { font-size: 13px; color: #888; }

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  padding: 20px 16px 12px;
}

.card-list { padding: 0 16px 12px; display: flex; flex-direction: column; gap: 14px; }
.vow-card {
  background: white;
  border-radius: 14px;
  padding: 18px;
  box-shadow: 0 2px 8px rgba(194, 24, 91, 0.08);
  border: 1px solid #fce4ec;
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.style-badge {
  font-size: 12px;
  padding: 3px 10px;
  background: linear-gradient(135deg, #c2185b, #e8477c);
  color: white;
  border-radius: 12px;
  font-weight: 500;
}
.era { font-size: 11px; color: #999; }
.vow-text {
  font-size: 16px;
  color: #333;
  line-height: 1.8;
  white-space: pre-wrap;
  padding: 8px 0;
  font-family: 'KaiTi', 'STKaiti', serif;
}
.note {
  font-size: 12px;
  color: #888;
  padding-top: 8px;
  border-top: 1px dashed #f5e1e8;
  margin-top: 12px;
}
.card-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  margin-top: 8px;
}
.copy-btn {
  font-size: 13px;
  color: #c2185b;
  background: #fce4ec;
  padding: 6px 14px;
  border-radius: 14px;
  cursor: pointer;
}
.like-btn {
  font-size: 13px;
  color: #888;
  padding: 6px 12px;
  border-radius: 14px;
  background: #f5f5f5;
  cursor: pointer;
  transition: all 0.2s;
}
.like-btn.liked { background: #fce4ec; }

.user-vow-card {
  background: linear-gradient(135deg, #fce4ec, #fff);
  border-radius: 14px;
  padding: 16px;
  border-left: 3px solid #c2185b;
}
.user-vow-text {
  font-size: 14px;
  color: #333;
  line-height: 1.7;
  font-family: 'KaiTi', serif;
  white-space: pre-wrap;
}
.user-vow-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 12px;
  color: #888;
}

.float-write {
  position: fixed;
  bottom: 24px;
  right: 16px;
  background: linear-gradient(135deg, #c2185b, #e8477c);
  color: white;
  padding: 12px 20px;
  border-radius: 24px;
  font-size: 14px;
  box-shadow: 0 4px 16px rgba(194, 24, 91, 0.4);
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
.publish { color: #c2185b; font-weight: 600; }
.title { font-size: 15px; font-weight: 600; color: #333; }
.composer-text { padding: 16px; }
.meta-form { margin: 0; }
</style>
