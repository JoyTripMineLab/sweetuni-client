<!--
  MyInvitations.vue · 我的喜帖
  未央 2026-12-04 · 沐燊需求 4：
    【我发出的喜帖】编辑完成、分享给宾客的记录（不进公共瀑布流）
    【我创建的喜帖模板】自制模板，支持快捷提交上架
  数据：GET /api/invitations/mine/sent · GET /api/invitations/mine/templates
-->
<template>
  <div class="mine-page">
    <van-nav-bar title="我的喜帖" left-arrow @click-left="onBack" />

    <van-tabs v-model:active="active" sticky color="#C41E3A" title-active-color="#C41E3A">
      <!-- 我发出的喜帖 -->
      <van-tab title="我发出的喜帖">
        <div v-if="loadingSent" class="loading-wrap"><van-loading /></div>
        <template v-else>
          <div v-if="sent.length" class="send-list">
            <div v-for="s in sent" :key="s.id" class="send-item">
              <div class="send-cover">
                <img v-if="s.cover_url" :src="s.cover_url" :alt="s.title" />
                <div v-else class="cover-ph">{{ (s.title || '喜帖')[0] }}</div>
              </div>
              <div class="send-main">
                <div class="send-title van-ellipsis">{{ s.title || '未命名喜帖' }}</div>
                <div class="send-meta">
                  {{ channelText(s.channel) }} · {{ s.guest_count }}位宾客 · {{ fmtDate(s.created_at) }}
                </div>
                <div class="send-sub">{{ s.view_count }}次打开</div>
              </div>
              <van-icon name="arrow" class="send-arrow" />
            </div>
          </div>
          <van-empty v-else description="还没有发出去的喜帖">
            <van-button round size="small" color="#C41E3A" @click="$router.push('/invitation/templates')">
              去挑模板
            </van-button>
          </van-empty>
        </template>
      </van-tab>

      <!-- 我创建的喜帖模板 -->
      <van-tab title="我创建的模板">
        <div v-if="loadingTpl" class="loading-wrap"><van-loading /></div>
        <template v-else>
          <div v-if="tpls.length" class="tpl-list">
            <div v-for="t in tpls" :key="t.id" class="tpl-item">
              <div class="tpl-cover">
                <img v-if="t.cover_url" :src="t.cover_url" :alt="t.title" />
                <div v-else class="cover-ph">{{ (t.title || '模')[0] }}</div>
              </div>
              <div class="tpl-main">
                <div class="tpl-title van-ellipsis">{{ t.title }}</div>
                <div class="tpl-status" :class="'st-' + t.status">{{ statusText(t.status) }}</div>
                <div v-if="t.review_note" class="tpl-note van-ellipsis">{{ t.review_note }}</div>
              </div>
              <van-button
                v-if="t.status === 'draft' || t.status === 'rejected'"
                size="mini" round color="#C41E3A"
                :loading="submitting === t.id"
                @click="submit(t)"
              >提交上架</van-button>
            </div>
          </div>
          <van-empty v-else description="还没有自己做的模板">
            <van-button round size="small" color="#C41E3A" @click="goCreate">去创作</van-button>
          </van-empty>
        </template>
      </van-tab>
    </van-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import api from '../api/index.js'
import { safeBack } from '../utils/safeStorage'

const router = useRouter()
const active = ref(0)
const sent = ref([])
const tpls = ref([])
const loadingSent = ref(true)
const loadingTpl = ref(true)
const submitting = ref(null)
const needLogin = ref(false)

function channelText(c) {
  return { wechat: '微信分享', sms: '短信推送', link: '链接转发' }[c] || '链接转发'
}
function statusText(s) {
  return { draft: '草稿', pending: '审核中', approved: '已上架', rejected: '未通过' }[s] || s
}
function fmtDate(t) {
  if (!t) return ''
  const d = new Date(t)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

async function loadSent() {
  loadingSent.value = true
  try {
    const res = await api.get('/invitations/mine/sent', { params: { limit: 30 } })
    if (res.code === 0) sent.value = res.data.list || []
  } catch (e) {
    if (e?.response?.status === 401) needLogin.value = true
  } finally { loadingSent.value = false }
}

async function loadTpls() {
  loadingTpl.value = true
  try {
    const res = await api.get('/invitations/mine/templates', { params: { limit: 30 } })
    if (res.code === 0) tpls.value = res.data.list || []
  } catch (e) {
    if (e?.response?.status === 401) needLogin.value = true
  } finally { loadingTpl.value = false }
}

async function submit(t) {
  submitting.value = t.id
  try {
    const res = await api.post(`/invitations/mine/templates/${t.id}/submit`)
    if (res.code === 0) {
      t.status = 'pending'
      showToast('已提交，等待审核')
    } else showToast(res.message || '提交失败')
  } catch {
    showToast('提交失败，请稍后重试')
  } finally { submitting.value = null }
}

function goCreate() {
  showToast('创作器开发中 · 稍后开放')
}
function onBack() { safeBack(router) }

onMounted(() => {
  loadSent()
  loadTpls()
})
</script>

<style scoped>
.mine-page { min-height: 100vh; background: #f7f4f2; padding-bottom: 30px; }
.loading-wrap { display: flex; justify-content: center; padding: 60px 0; }

.send-list, .tpl-list { padding: 10px 12px; }
.send-item, .tpl-item {
  display: flex; align-items: center; gap: 12px;
  background: #fff; border-radius: 12px; padding: 10px; margin-bottom: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.send-cover, .tpl-cover {
  flex: 0 0 54px; width: 54px; height: 72px; border-radius: 8px; overflow: hidden;
  background: #f0e9e6;
}
.send-cover img, .tpl-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cover-ph {
  width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
  color: #e0b4a8; font-size: 20px; font-weight: 700;
}
.send-main, .tpl-main { flex: 1; min-width: 0; }
.send-title, .tpl-title { font-size: 14px; color: #2b2b2b; font-weight: 600; }
.send-meta { margin-top: 5px; font-size: 11px; color: #999; }
.send-sub { margin-top: 3px; font-size: 11px; color: #c0b6b1; }
.send-arrow { color: #d8cfc9; }
.tpl-status { margin-top: 5px; font-size: 11px; }
.st-draft { color: #999; }
.st-pending { color: #e6a23c; }
.st-approved { color: #07c160; }
.st-rejected { color: #ee0a24; }
.tpl-note { margin-top: 3px; font-size: 11px; color: #ee0a24; }
</style>
