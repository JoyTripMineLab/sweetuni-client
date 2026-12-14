<!-- 喜事详情页（沐燊 5:24 + 6/18 07:39 落地） -->
<!-- 喜事详情 + 互动 + 举报 -->
<template>
  <div class="detail-page">
    <van-nav-bar title="喜事详情" left-arrow @click-left="safeBack(router)" />

    <div v-if="event" class="event-detail">
      <div class="event-header">
        <div class="event-type">{{ typeLabel(event.joy_type) }}</div>
        <div v-if="event.is_featured" class="event-featured">⭐ 精华</div>
      </div>
      <h1 class="event-title">{{ event.title }}</h1>
      <div class="event-author" @click="goProfile(event.user_id)">
        用户 #{{ event.user_id }} · {{ formatDate(event.created_at) }}
      </div>
      <div class="event-content" v-if="event.content">{{ event.content }}</div>

      <div class="event-meta">
        <div v-if="event.location_province || event.location_city">
          📍 {{ [event.location_province, event.location_city].filter(Boolean).join(' ') }}
        </div>
        <div v-if="event.joy_time">🕒 {{ formatDate(event.joy_time) }}</div>
      </div>

      <div class="event-stats">
        <div class="stat"><van-icon name="eye-o" /> {{ event.view_count }} 浏览</div>
        <div class="stat"><van-icon name="like-o" /> {{ event.like_count }} 喜欢</div>
        <div class="stat"><van-icon name="comment-o" /> {{ event.comment_count }} 评论</div>
      </div>

      <div class="action-bar">
        <van-button
          :type="liked ? 'danger' : 'default'"
          icon="like-o"
          block
          @click="onLike"
          :loading="actionLoading"
        >
          {{ liked ? '已喜欢' : '喜欢' }}
        </van-button>
        <van-button
          icon="comment-o"
          block
          @click="showCommentInput = true"
        >
          评论
        </van-button>
        <van-button
          icon="share-o"
          block
          @click="onShare"
        >
          分享
        </van-button>
      </div>

      <div class="event-coin-tip">
        <div class="coin-icon">🍬</div>
        <div class="coin-text">
          发布者获得 <strong>+1 喜糖</strong>（喜事即信仰）
        </div>
      </div>
    </div>

    <div v-else-if="loading" class="loading">
      <van-loading />
    </div>

    <div v-else class="empty">
      <van-empty description="喜事不存在或已删除" />
    </div>

    <div v-if="event" class="comments-section">
      <div class="comments-title">评论 ({{ event.comment_count }})</div>
      <div v-if="comments.length === 0" class="comments-empty">
        <span>第一个评论这条喜事吧 ✨</span>
      </div>
      <div v-else class="comments-list">
        <div v-for="c in comments" :key="c.id" class="comment-item">
          <div class="comment-meta">
            用户 #{{ c.user_id }} · {{ formatTimeAgo(c.created_at) }}
          </div>
          <div class="comment-content">{{ c.content }}</div>
        </div>
      </div>
    </div>

    <van-dialog
      v-model:show="showCommentInput"
      title="写下你的评论"
      show-cancel-button
      @confirm="onComment"
    >
      <van-field
        v-model="commentText"
        type="textarea"
        rows="3"
        placeholder="文明评论，喜事共赏"
      />
    </van-dialog>

    <van-action-sheet
      v-model:show="showReport"
      title="举报喜事"
      :actions="reportActions"
      cancel-text="取消"
      close-on-click-action
      @select="onReport"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'
import { getJoyEvent, interactJoyEvent, getJoyEventInteractions, reportJoyEvent, JOY_TYPES } from '../api/joy.js'

import { safeBack } from '../utils/safeStorage'
const route = useRoute()
const router = useRouter()
const event = ref(null)
const comments = ref([])
const liked = ref(false)
const loading = ref(true)
const actionLoading = ref(false)
const showCommentInput = ref(false)
const commentText = ref('')
const showReport = ref(false)

const reportActions = [
  { name: '虚假喜事' },
  { name: '灌水内容' },
  { name: '违规信息' },
  { name: '其他' }
]

const typeLabel = (type) => {
  const t = JOY_TYPES.find(t => t.value === type)
  return t ? t.label : type
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diffMs = now - d
  const min = Math.floor(diffMs / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min} 分钟前`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} 小时前`
  const day = Math.floor(h / 24)
  return `${day} 天前`
}

const goProfile = (id) => {
  router.push(`/profile/${id}`)
}

const onLike = async () => {
  if (liked.value) {
    showToast('已经喜欢过了')
    return
  }
  actionLoading.value = true
  try {
    await interactJoyEvent(route.params.id, { type: 1 })
    liked.value = true
    if (event.value) event.value.like_count += 1
    showSuccessToast('已喜欢 🍬')
  } catch (err) {
    showToast(err.response?.data?.message || '操作失败')
  } finally {
    actionLoading.value = false
  }
}

const onComment = async () => {
  if (!commentText.value.trim()) {
    showToast('请输入评论内容')
    return
  }
  try {
    await interactJoyEvent(route.params.id, { type: 2, content: commentText.value })
    if (event.value) event.value.comment_count += 1
    commentText.value = ''
    showSuccessToast('评论成功 +1 🍬')
    loadComments()
  } catch (err) {
    showToast(err.response?.data?.message || '评论失败')
  }
}

const onShare = async () => {
  try {
    await interactJoyEvent(route.params.id, { type: 3 })
    if (event.value) event.value.share_count += 1
    showSuccessToast('已分享 🍬')
  } catch (err) {
    showToast('分享失败')
  }
}

const onReport = async (action) => {
  showReport.value = false
  try {
    await reportJoyEvent(route.params.id, { reason: action.name })
    showSuccessToast('已举报，平台会尽快处理')
  } catch (err) {
    showToast('举报失败')
  }
}

const loadEvent = async () => {
  loading.value = true
  try {
    const res = await getJoyEvent(route.params.id)
    if (res.code === 0) {
      event.value = res.data
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const loadComments = async () => {
  try {
    const res = await getJoyEventInteractions(route.params.id, { type: 2 })
    if (res.code === 0) {
      comments.value = res.data.list
    }
  } catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  loadEvent()
  loadComments()
})
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: #f8f6f4;
  padding-bottom: 24px;
}
.event-detail {
  background: #fff;
  margin: 12px;
  padding: 20px;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(60, 40, 20, 0.04);
}
.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.event-type {
  font-size: 13px;
  font-weight: 500;
  color: #c8344a;
  background: rgba(200, 52, 74, 0.08);
  padding: 4px 12px;
  border-radius: 12px;
}
.event-featured {
  font-size: 12px;
  color: #c5a572;
  background: #f0e4c8;
  padding: 2px 8px;
  border-radius: 10px;
}
.event-title {
  font-size: 22px;
  font-weight: 700;
  color: #2a2a2a;
  margin: 0 0 8px;
  line-height: 1.4;
}
.event-author {
  font-size: 12px;
  color: #9c948a;
  margin-bottom: 16px;
  cursor: pointer;
}
.event-content {
  font-size: 15px;
  color: #3b1f2a;
  line-height: 1.7;
  margin-bottom: 16px;
  white-space: pre-wrap;
}
.event-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: #6b6258;
  padding: 12px 0;
  border-top: 1px solid #f0ebe5;
  border-bottom: 1px solid #f0ebe5;
  margin-bottom: 12px;
}
.event-stats {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #6b6258;
  margin-bottom: 16px;
}
.stat {
  display: flex;
  align-items: center;
  gap: 4px;
}
.action-bar {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
  margin-bottom: 16px;
}
.event-coin-tip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: rgba(200, 52, 74, 0.06);
  border-radius: 10px;
  font-size: 13px;
  color: #6b4a55;
}
.coin-icon {
  font-size: 20px;
}
.coin-text strong {
  color: #c8344a;
}
.comments-section {
  background: #fff;
  margin: 12px;
  padding: 20px;
  border-radius: 14px;
}
.comments-title {
  font-size: 16px;
  font-weight: 600;
  color: #2a2a2a;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0ebe5;
}
.comments-empty {
  text-align: center;
  color: #9c948a;
  padding: 32px 0;
  font-size: 14px;
}
.comment-item {
  padding: 12px 0;
  border-bottom: 1px solid #f0ebe5;
}
.comment-item:last-child {
  border-bottom: none;
}
.comment-meta {
  font-size: 12px;
  color: #9c948a;
  margin-bottom: 4px;
}
.comment-content {
  font-size: 14px;
  color: #3b1f2a;
  line-height: 1.6;
}
.loading, .empty {
  padding: 60px 16px;
  text-align: center;
}
</style>
