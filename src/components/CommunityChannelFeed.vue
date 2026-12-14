<!--
  CommunityChannelFeed.vue · 社区渠道真实内容流（P2）
  沐燊 2026-11-06 16:53 授权 · 社区渠道分流（喜事星球/蜜月宇宙/宝贝计划/备婚百科）

  用途：四个渠道版块共用同一个组件，只按 channel 取 /api/good-items?community=xxx。
  发布入口带 ?community=xxx，发布后回到本版块。
  不修改原有版块的视觉与业务边界——本组件只负责"真实内容"这一块。
-->
<template>
  <section class="ccf" :class="{ 'ccf--flat': flat }">
    <header v-if="!flat" class="ccf-head">
      <div class="ccf-title">
        <span class="ccf-dot"></span>
        {{ title || '本版块最新' }}
        <span v-if="total" class="ccf-total">{{ total }}</span>
      </div>
      <span class="ccf-more" @click="goPublish">+ 发布</span>
    </header>

    <div v-if="loading" class="ccf-skeleton">
      <div v-for="i in 2" :key="i" class="ccf-sk-card"></div>
    </div>

    <van-empty v-else-if="!items.length" :description="emptyText" image-size="72">
      <van-button round size="small" type="primary" @click="goPublish">来发第一条</van-button>
    </van-empty>

    <div v-else class="ccf-list">
      <article v-for="it in items" :key="it.id" class="ccf-card" @click="openItem(it)">
        <div class="ccf-cover" :style="coverStyle(it)">
          <img v-if="it.cover_image_url || (it.images && it.images[0])" :src="imgOf(it)" :alt="it.title" loading="lazy" />
          <span v-else class="ccf-cover-fallback">{{ emoji }}</span>
        </div>
        <div class="ccf-body">
          <h3 class="ccf-card-title">{{ it.title }}</h3>
          <p v-if="it.content" class="ccf-card-desc">{{ it.content }}</p>
          <div class="ccf-meta">
            <span class="ccf-author">{{ it.nickname || '喜事用户' }}</span>
            <span class="ccf-stats">♥ {{ it.like_count || 0 }} · 👁 {{ it.view_count || 0 }}</span>
          </div>
        </div>
      </article>
    </div>

    <div v-if="items.length && hasMore" class="ccf-loadmore" @click="loadMore">
      {{ loadingMore ? '加载中…' : '加载更多' }}
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const props = defineProps({
  channel: { type: String, required: true },
  title: { type: String, default: '' },
  emoji: { type: String, default: '✨' },
  flat: { type: Boolean, default: false },
  limit: { type: Number, default: 10 },
})

const router = useRouter()
const items = ref([])
const total = ref(0)
const page = ref(1)
const loading = ref(true)
const loadingMore = ref(false)

const hasMore = computed(() => items.value.length < total.value)
const emptyText = computed(() => `还没有内容，来发第一条吧`)

function imgOf(it) {
  return it.cover_image_url || (it.images && it.images[0]) || ''
}
function coverStyle(it) {
  return imgOf(it)
    ? { backgroundImage: `url(${imgOf(it)})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: 'linear-gradient(135deg, #ffe6ec, #ffd0dc)' }
}

async function fetchPage(p) {
  const { data } = await axios.get('/api/good-items', {
    params: { community: props.channel, page: p, limit: props.limit },
  })
  const payload = data && data.data ? data.data : data
  const list = (payload && (payload.list || payload.items)) || []
  total.value = (payload && payload.total) || list.length
  return list
}

async function reload() {
  loading.value = true
  page.value = 1
  try {
    items.value = await fetchPage(1)
  } catch (e) {
    items.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  if (loadingMore.value || !hasMore.value) return
  loadingMore.value = true
  try {
    page.value += 1
    const more = await fetchPage(page.value)
    items.value = items.value.concat(more)
  } catch (e) {
    page.value -= 1
  } finally {
    loadingMore.value = false
  }
}

function openItem(it) {
  router.push(`/product/${it.id}`)
}

function goPublish() {
  router.push(`/publish?type=wedding&template=user.story&community=${props.channel}`)
}

onMounted(reload)
watch(() => props.channel, reload)
</script>

<style scoped>
.ccf { padding: 16px 16px 8px; }
.ccf-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 12px;
}
.ccf-title {
  display: flex; align-items: center; gap: 6px;
  font-size: 16px; font-weight: 600; color: #2b2b2b;
}
.ccf-dot {
  width: 6px; height: 16px; border-radius: 3px;
  background: linear-gradient(180deg, #ff7a9c, #ff4d7d);
}
.ccf-total { font-size: 12px; color: #bbb; font-weight: 400; }
.ccf-more { font-size: 13px; color: #ff4d7d; }

.ccf-list { display: grid; gap: 12px; }
.ccf-card {
  display: flex; gap: 12px; padding: 10px;
  background: #fff; border-radius: 14px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, .05);
}
.ccf-cover {
  width: 88px; height: 88px; flex: 0 0 88px;
  border-radius: 10px; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}
.ccf-cover img { width: 100%; height: 100%; object-fit: cover; }
.ccf-cover-fallback { font-size: 30px; }
.ccf-body { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.ccf-card-title {
  margin: 0 0 4px; font-size: 14px; font-weight: 600; color: #222;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.ccf-card-desc {
  margin: 0 0 6px; font-size: 12px; color: #888; line-height: 1.45;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.ccf-meta {
  margin-top: auto; display: flex; align-items: center; justify-content: space-between;
  font-size: 11px; color: #aaa;
}
.ccf-loadmore {
  margin: 12px 0 4px; text-align: center; font-size: 13px; color: #999;
}
.ccf-skeleton { display: grid; gap: 12px; }
.ccf-sk-card {
  height: 108px; border-radius: 14px;
  background: linear-gradient(90deg, #f5f5f5, #fafafa, #f5f5f5);
}
</style>
