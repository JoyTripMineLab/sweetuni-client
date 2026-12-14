<!--
  MyPublish.vue · 我的发布 / 审核通知（P2）
  沐燊 2026-11-06 16:53 授权：驳回原因与通知能力

  - 顶部：未读审核结果通知（通过/驳回 + 原因），可一键已读
  - 列表：我的所有发布（draft/pending/approved/published/rejected），驳回的可改完重投
-->
<template>
  <div class="mp-page">
    <van-nav-bar title="我的发布" left-arrow @click-left="goBack" />

    <van-tabs v-model:active="tab" sticky>
      <van-tab title="我的发布" name="posts" />
      <van-tab :title="noticeTab" name="notice" />
    </van-tabs>

    <!-- ============ 通知 ============ -->
    <div v-if="tab === 'notice'" class="mp-body">
      <div v-if="unread" class="mp-notice-bar">
        <span>你有 {{ unread }} 条未读审核结果</span>
        <span class="mp-link" @click="readAll">全部已读</span>
      </div>
      <van-empty v-if="!notices.length" description="暂无审核通知" image-size="64" />
      <div v-for="n in notices" :key="n.id" class="mp-notice" :class="{ 'is-unread': !n.read_at }" @click="openNotice(n)">
        <div class="mp-notice__head">
          <span class="mp-notice__type" :class="n.type === 'publish_rejected' ? 'is-reject' : 'is-pass'">
            {{ n.type === 'publish_rejected' ? '驳回' : '通过' }}
          </span>
          <span class="mp-notice__title">{{ n.title }}</span>
          <span class="mp-notice__time">{{ fmt(n.created_at) }}</span>
        </div>
        <div class="mp-notice__body">{{ n.body }}</div>
      </div>
    </div>

    <!-- ============ 我的发布 ============ -->
    <div v-else class="mp-body">
      <van-empty v-if="!loading && !items.length" description="还没有发布过内容" image-size="64">
        <van-button round size="small" type="primary" @click="$router.push('/publish?type=wedding')">去发布</van-button>
      </van-empty>

      <div v-for="d in items" :key="d.id" class="mp-card">
        <div class="mp-card__cover" :style="coverStyle(d)">
          <img v-if="img(d)" :src="img(d)" alt="" />
          <span v-else class="mp-card__ph">🪶</span>
        </div>
        <div class="mp-card__body">
          <div class="mp-card__title">{{ d.title || '(无标题)' }}</div>
          <div class="mp-card__meta">
            <span class="mp-badge" :class="'is-' + d.status">{{ statusText(d.status) }}</span>
            <span class="mp-card__tpl">{{ d.template_code }}</span>
          </div>
          <div v-if="d.status === 'rejected' && d.review_note" class="mp-card__reject">
            驳回原因：{{ d.review_note }}
          </div>
          <div class="mp-card__actions">
            <van-button
              v-if="d.status === 'published'"
              size="mini"
              plain
              type="primary"
              @click="openDetail(d)"
            >查看</van-button>
            <van-button
              v-if="d.status === 'rejected'"
              size="mini"
              type="primary"
              @click="resubmit(d)"
            >修改后重投</van-button>
            <span v-if="d.status === 'pending'" class="mp-card__tip">审核中，请耐心等待</span>
          </div>
        </div>
      </div>

      <div v-if="items.length && items.length < total" class="mp-more" @click="loadMore">加载更多</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showSuccessToast, showConfirmDialog } from 'vant'
import { publishApi } from '../api'

const router = useRouter()
const tab = ref('posts')
const items = ref([])
const notices = ref([])
const unread = ref(0)
const total = ref(0)
const page = ref(1)
const loading = ref(true)

const noticeTab = computed(() => (unread.value ? `通知(${unread.value})` : '通知'))
const STATUS_TEXT = {
  draft: '草稿',
  pending: '审核中',
  approved: '待发布',
  published: '已发布',
  rejected: '已驳回',
}
const statusText = (s) => STATUS_TEXT[s] || s

function img(d) {
  if (Array.isArray(d.images) && d.images.length) return d.images[0]
  return ''
}
function coverStyle(d) {
  const u = img(d)
  return u ? { backgroundImage: `url(${u})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}
}
function fmt(v) {
  if (!v) return ''
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return String(v).slice(5, 16)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getMonth() + 1}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

async function load(p = 1) {
  loading.value = true
  try {
    const res = await publishApi.drafts({ page: p, limit: 10 })
    const d = res?.data || {}
    if (p === 1) items.value = d.items || []
    else items.value = items.value.concat(d.items || [])
    total.value = d.total || 0
    page.value = p
  } catch (e) {
    if (p === 1) items.value = []
  } finally {
    loading.value = false
  }
}

async function loadNotices() {
  try {
    const res = await publishApi.notifications({ limit: 30 })
    notices.value = res?.data?.items || []
    unread.value = res?.data?.unread || 0
  } catch (e) {
    notices.value = []
  }
}

async function readAll() {
  try {
    await publishApi.readAllNotifications()
    unread.value = 0
    notices.value = notices.value.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
    showSuccessToast('已全部标记为已读')
  } catch (e) {
    showToast('操作失败')
  }
}

function openNotice(n) {
  if (!n.read_at) {
    publishApi.readNotification(n.id).catch(() => {})
    n.read_at = new Date().toISOString()
    unread.value = Math.max(0, unread.value - 1)
  }
  if (n.link) router.push(n.link)
}

function openDetail(d) {
  router.push(`/product/${d.published_record_id || d.id}`)
}

async function resubmit(d) {
  try {
    await showConfirmDialog({
      title: '重新提交审核',
      message: `将把「${d.title || '该内容'}」重新提交审核，确认？\n如需修改内容，请先到发布页修改后再提交。`,
    })
  } catch (e) {
    return
  }
  try {
    await publishApi.resubmit(d.id)
    showSuccessToast('已重新提交审核')
    load(1)
  } catch (e) {
    showToast(e?.response?.data?.message || '重投失败')
  }
}

function loadMore() {
  load(page.value + 1)
}

function goBack() {
  if (window.history.length > 1) router.back()
  else router.replace('/personal')
}

onMounted(() => {
  load(1)
  loadNotices()
})
</script>

<style scoped>
.mp-page { min-height: 100vh; background: #f7f7f8; padding-bottom: 24px; }
.mp-body { padding: 12px; }
.mp-notice-bar {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 12px; margin-bottom: 10px; border-radius: 10px;
  background: #fff5f8; color: #ff4d7d; font-size: 13px;
}
.mp-link { text-decoration: underline; cursor: pointer; }
.mp-notice {
  background: #fff; border-radius: 12px; padding: 12px; margin-bottom: 10px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, .04);
}
.mp-notice.is-unread { border-left: 3px solid #ff4d7d; }
.mp-notice__head { display: flex; align-items: center; gap: 8px; }
.mp-notice__type {
  font-size: 11px; padding: 1px 6px; border-radius: 6px; color: #fff;
}
.mp-notice__type.is-pass { background: #52c41a; }
.mp-notice__type.is-reject { background: #ff4d4f; }
.mp-notice__title { font-size: 14px; font-weight: 600; color: #333; }
.mp-notice__time { margin-left: auto; font-size: 11px; color: #bbb; }
.mp-notice__body { margin-top: 6px; font-size: 13px; color: #666; line-height: 1.5; }

.mp-card {
  display: flex; gap: 12px; background: #fff; border-radius: 12px;
  padding: 12px; margin-bottom: 10px; box-shadow: 0 1px 6px rgba(0, 0, 0, .04);
}
.mp-card__cover {
  width: 76px; height: 76px; flex: 0 0 76px; border-radius: 10px;
  background: linear-gradient(135deg, #ffe6ec, #ffd0dc);
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
.mp-card__cover img { width: 100%; height: 100%; object-fit: cover; }
.mp-card__ph { font-size: 26px; }
.mp-card__body { flex: 1; min-width: 0; }
.mp-card__title { font-size: 14px; font-weight: 600; color: #222; margin-bottom: 6px; }
.mp-card__meta { display: flex; align-items: center; gap: 8px; font-size: 11px; color: #aaa; }
.mp-badge { padding: 1px 6px; border-radius: 6px; font-size: 11px; }
.mp-badge.is-published { background: #e8f7e8; color: #389e0d; }
.mp-badge.is-pending { background: #fff7e6; color: #d46b08; }
.mp-badge.is-rejected { background: #fff1f0; color: #cf1322; }
.mp-badge.is-draft { background: #f0f0f0; color: #888; }
.mp-badge.is-approved { background: #e6f4ff; color: #0958d9; }
.mp-card__reject {
  margin-top: 6px; padding: 6px 8px; border-radius: 8px;
  background: #fff1f0; color: #cf1322; font-size: 12px; line-height: 1.45;
}
.mp-card__actions { margin-top: 8px; display: flex; align-items: center; gap: 8px; }
.mp-card__tip { font-size: 12px; color: #d46b08; }
.mp-more { text-align: center; font-size: 13px; color: #999; padding: 10px; }
</style>
