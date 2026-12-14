<!-- 喜事信息流（沐燊 5:18-5:24-5:36 立 · 6/18 07:39 落地） -->
<!-- 用户主导的喜事宇宙 · 大小喜事皆可记录 -->
<template>
  <div class="feed-page">
    <van-nav-bar title="喜事宇宙" left-arrow fixed @click-left="safeBack(router)">
      <template #right>
        <van-icon name="plus" size="20" @click="$router.push('/publish')" />
      </template>
    </van-nav-bar>

    <div class="feed-banner">
      <div class="banner-text">
        <div class="banner-title">喜事即信仰</div>
        <div class="banner-sub">{{ stats.total }} 场喜事 · {{ stats.users }} 位喜事者</div>
      </div>
      <div class="banner-icon">囍</div>
    </div>

    <van-tabs v-model:active="activeSort" @change="loadEvents" sticky offset-top="46">
      <van-tab title="最新" name="latest" />
      <van-tab title="最热" name="hot" />
      <van-tab title="精华" name="featured" />
    </van-tabs>

    <van-skeleton :loading="loading" :row="3" v-for="i in 2" :key="'sk'+i">
      <template #template>
        <div style="padding: 16px">
          <van-skeleton-paragraph row-width="60%" />
          <van-skeleton-paragraph />
        </div>
      </template>
    </van-skeleton>

    <div v-if="!loading && events.length === 0" class="empty">
      <van-empty description="还没有喜事，第一个记录吧 ✨">
        <van-button round type="primary" @click="$router.push('/publish')">
          发布喜事
        </van-button>
      </van-empty>
    </div>

    <div v-else class="event-list">
      <div v-for="e in events" :key="e.id" class="event-card" @click="goDetail(e.id)">
        <div class="event-header">
          <div class="event-type">{{ typeLabel(e.joy_type) }}</div>
          <div v-if="e.is_featured" class="event-featured">⭐ 精华</div>
        </div>
        <div class="event-title">{{ e.title }}</div>
        <div class="event-content" v-if="e.content">{{ e.content }}</div>
        <div class="event-meta">
          <span v-if="e.location_city">📍 {{ e.location_city }}</span>
          <span v-if="e.joy_time">🕒 {{ formatDate(e.joy_time) }}</span>
          <span>{{ formatTimeAgo(e.created_at) }}</span>
        </div>
        <div class="event-stats">
          <span><van-icon name="eye-o" /> {{ e.view_count }}</span>
          <span><van-icon name="like-o" /> {{ e.like_count }}</span>
          <span><van-icon name="comment-o" /> {{ e.comment_count }}</span>
        </div>
      </div>
    </div>

    <div class="feed-fab" @click="$router.push('/publish')">
      <van-icon name="plus" size="24" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getJoyEvents, JOY_TYPES } from '../api/joy.js'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
const events = ref([])
const loading = ref(true)
const activeSort = ref('latest')
const stats = ref({ total: 0, users: 0 })

const typeLabel = (type) => {
  const t = JOY_TYPES.find(t => t.value === type)
  return t ? t.label : type
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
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
  if (day < 30) return `${day} 天前`
  return d.toLocaleDateString('zh-CN')
}

const goDetail = (id) => {
  router.push(`/feed/${id}`)
}

const loadEvents = async () => {
  loading.value = true
  try {
    const res = await getJoyEvents({ sort: activeSort.value, limit: 50 })
    if (res.code === 0) {
      events.value = res.data.list
      stats.value.total = res.data.list.length
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadEvents()
})
</script>

<style scoped>
.feed-page {
  min-height: 100vh;
  background: #f8f6f4;
  padding-top: 46px;
}
.feed-banner {
  margin: 12px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #c8344a 0%, #8a1538 100%);
  color: #fff;
  border-radius: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 16px rgba(200, 52, 74, 0.18);
}
.banner-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 6px;
}
.banner-sub {
  font-size: 13px;
  opacity: 0.85;
}
.banner-icon {
  font-size: 56px;
  line-height: 1;
}
.event-list {
  padding: 0 12px 80px;
}
.event-card {
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(60, 40, 20, 0.04);
}
.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.event-type {
  font-size: 13px;
  font-weight: 500;
  color: #c8344a;
}
.event-featured {
  font-size: 12px;
  color: #c5a572;
  background: #f0e4c8;
  padding: 2px 8px;
  border-radius: 10px;
}
.event-title {
  font-size: 17px;
  font-weight: 600;
  color: #2a2a2a;
  margin-bottom: 6px;
  line-height: 1.4;
}
.event-content {
  font-size: 14px;
  color: #6b6258;
  line-height: 1.6;
  margin-bottom: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.event-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #9c948a;
  margin-bottom: 8px;
}
.event-stats {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #6b6258;
  padding-top: 8px;
  border-top: 1px solid #f0ebe5;
}
.event-stats span {
  display: flex;
  align-items: center;
  gap: 4px;
}
.feed-fab {
  position: fixed;
  right: 20px;
  bottom: 80px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #c8344a 0%, #8a1538 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(200, 52, 74, 0.32);
  z-index: 100;
}
.empty {
  padding: 60px 16px;
}
</style>
