<!--
  InvitationTemplateList.vue · 喜帖模板列表（分类/分区"更多"/搜索承接）
  未央 2026-12-04 · GET /api/invitations/templates
-->
<template>
  <div class="tpl-list-page">
    <van-nav-bar :title="title" left-arrow @click-left="onBack" />

    <van-sticky>
      <van-search v-model="keyword" placeholder="搜模板名 / 文案" shape="round" @search="reload" @clear="reload" />
      <div class="filter-bar">
        <span
          v-for="f in filters"
          :key="f.value"
          class="filter-chip"
          :class="{ active: leixing === f.value }"
          @click="switchFilter(f.value)"
        >{{ f.label }}</span>
      </div>
    </van-sticky>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh" class="list-scroll">
      <div v-if="list.length" class="grid">
        <div v-for="t in list" :key="t.id" class="grid-card" @click="onPick(t)">
          <div class="grid-cover">
            <img :src="t.cover_url || t.mobile_thumb" :alt="t.title" loading="lazy" />
            <span v-if="t.is_co_created" class="badge badge-co">共创</span>
            <span v-else-if="t.is_vip" class="badge badge-vip">会员</span>
            <span v-else-if="Number(t.price) === 0" class="badge badge-free">免费</span>
          </div>
          <div class="grid-title van-multi-ellipsis--l2">{{ t.title }}</div>
          <div class="grid-meta">
            <span v-if="t.make_num_display">{{ t.make_num_display }}人用</span>
            <span v-else-if="t.sales_num">{{ t.sales_num }}人用</span>
          </div>
        </div>
      </div>

      <van-empty v-if="!loading && !list.length" description="没有找到相关模板" />

      <div v-if="list.length" class="load-tip">
        <span v-if="loading">加载中…</span>
        <span v-else-if="noMore">— 到底啦 —</span>
        <van-button v-else plain size="mini" @click="loadMore">加载更多</van-button>
      </div>
    </van-pull-refresh>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import api from '../api/index.js'
import { safeBack } from '../utils/safeStorage'

const route = useRoute()
const router = useRouter()

const title = computed(() => route.query.name || '喜帖模板')
const category = ref(route.query.category || '')
const section = ref(route.query.section || '')
const keyword = ref('')
const leixing = ref('')
const filters = [
  { label: '全部', value: '' },
  { label: '翻页', value: 'h5' },
  { label: '长页', value: 'long_page' },
  { label: '海报', value: 'poster' },
]

const list = ref([])
const page = ref(1)
const total = ref(0)
const loading = ref(false)
const refreshing = ref(false)
const pageSize = 20
const noMore = computed(() => list.value.length >= total.value && list.value.length > 0)

async function fetchPage(reset = false) {
  if (loading.value) return
  loading.value = true
  if (reset) page.value = 1
  try {
    const res = await api.get('/invitations/templates', {
      params: {
        category: category.value,
        section: section.value,
        leixing: leixing.value,
        keyword: keyword.value,
        sort: 'hot',
        page: page.value,
        limit: pageSize,
      },
    })
    if (res.code === 0) {
      total.value = res.data.total
      list.value = reset ? res.data.list : list.value.concat(res.data.list)
    }
  } catch {
    showToast('加载失败')
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

function reload() { fetchPage(true) }
function onRefresh() { page.value = 1; fetchPage(true) }
function loadMore() { if (!noMore.value) { page.value++; fetchPage() } }
function switchFilter(v) { leixing.value = v; reload() }
function onBack() { safeBack(router) }

async function onPick(t) {
  try { await api.post(`/invitations/templates/${t.id}/use`) } catch { /* 不阻塞 */ }
  router.push({ path: '/invitation/wedding', query: { template_id: t.id } })
}

fetchPage(true)
</script>

<style scoped>
.tpl-list-page { background: #faf7f5; min-height: 100vh; }
.filter-bar { display: flex; gap: 8px; padding: 0 12px 10px; background: #fff; }
.filter-chip {
  font-size: 12px; color: #666; background: #f4efec;
  padding: 4px 14px; border-radius: 14px;
}
.filter-chip.active { background: #e8477c; color: #fff; }
.list-scroll { min-height: 60vh; }
.grid {
  display: grid; grid-template-columns: 1fr 1fr;
  gap: 12px; padding: 12px;
}
.grid-cover { position: relative; border-radius: 10px; overflow: hidden; aspect-ratio: 108 / 162; background: #f0e9e6; }
.grid-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.badge {
  position: absolute; top: 6px; left: 6px;
  font-size: 9px; padding: 2px 6px; border-radius: 8px; color: #fff; line-height: 1.4;
}
.badge-free { background: linear-gradient(135deg, #f5a623, #e8477c); }
.badge-vip { background: #333; }
.badge-co { background: linear-gradient(135deg, #7b5cff, #e8477c); }
.grid-title { margin-top: 6px; font-size: 13px; color: #333; line-height: 1.35; height: 35px; }
.grid-meta { font-size: 10px; color: #b0b0b0; margin-top: 2px; }
.load-tip { text-align: center; padding: 16px 0 28px; font-size: 12px; color: #aaa; }
</style>
