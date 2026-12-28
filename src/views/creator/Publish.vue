<!-- 创作者发布页 · 移动端 H5 · B 方案 Day 2(未央 2026-10-21)
     Day 1 骨架 + Day 2 媒体链路(9 图位分区 / 压缩 / 视频帧)
     后端复用 P1-5(ai-recognize / doubao-copy / ai-request), 前端为新文件 -->
<template>
  <div class="cr-page">
    <header class="cr-nav">
      <button class="cr-nav__back" @click="goBack" aria-label="返回">‹</button>
      <h1 class="cr-nav__title">发布作品</h1>
      <button class="cr-nav__draft" @click="onSaveDraft">草稿</button>
    </header>

    <main class="cr-body">
      <!-- Step 1 · 选城(市级颗粒度) -->
      <section class="cr-card">
        <label class="cr-label">📍 所在城市</label>
        <div class="cr-city" @click="cityPickerOpen = !cityPickerOpen">
          <span class="cr-city__value">{{ city.name || '请选择城市' }}</span>
          <span class="cr-city__arrow">▾</span>
        </div>
        <div v-if="cityPickerOpen" class="cr-city-list">
          <input
            v-model="cityKeyword"
            class="cr-city-search"
            type="search"
            placeholder="搜索城市 / 拼音"
          />
          <div
            v-for="c in cityFiltered"
            :key="c.code"
            class="cr-city-item"
            :class="{ 'is-active': c.code === city.code }"
            @click="pickCity(c)"
          >{{ c.name }}</div>
          <div v-if="!cityFiltered.length" class="cr-city-empty">没有匹配的城市</div>
        </div>
        <p class="cr-hint">同城匹配 · 作品按城市展示给本地访客</p>
      </section>

      <!-- P2 · 社区渠道分流（喜事星球 / 蜜月宇宙 / 宝贝计划 / 备婚百科） -->
      <section v-if="channels.length" class="cr-card">
        <label class="cr-label">🪐 发布到哪个版块</label>
        <div class="cr-channels">
          <button
            v-for="ch in channels"
            :key="ch.code"
            type="button"
            class="cr-channel"
            :class="{ 'is-active': community === ch.code }"
            @click="community = ch.code"
          >
            <span class="cr-channel__emoji">{{ channelEmoji(ch.code) }}</span>
            <span class="cr-channel__label">{{ ch.label }}</span>
          </button>
        </div>
        <p class="cr-hint">{{ channelHint }}</p>
      </section>

      <!-- Step 2 · 素材上传(9 图位分区) -->
      <section class="cr-card">
        <div class="cr-label-row">
          <label class="cr-label">📷 作品素材</label>
          <span class="cr-count">{{ filledCount }} / {{ MAX_SLOTS }}</span>
        </div>

        <!-- 分区标题 -->
        <div v-for="g in GROUP_ORDER" :key="g" class="cr-group">
          <span class="cr-group__label">{{ GROUP_LABEL[g] }}</span>
          <div class="cr-upload">
            <div
              v-for="idx in GROUP_SLOTS[g]"
              :key="idx"
              class="cr-upload__slot"
              :class="{
                'is-filled': slots[idx].dataUrl,
                'is-busy': slots[idx].busy,
                'is-error': slots[idx].error,
                'ratio-34': SLOTS[idx].ratio === '3:4',
              }"
              @click="onPickImage(idx)"
            >
              <img v-if="slots[idx].dataUrl" :src="slots[idx].dataUrl" alt="" />
              <span v-else-if="!slots[idx].busy" class="cr-upload__plus">+</span>
              <span v-else class="cr-upload__spinner"></span>
              <i v-if="slots[idx].dataUrl" class="cr-upload__x" @click.stop="onRemoveImage(idx)">×</i>
              <span v-if="slots[idx].compressed && slots[idx].dataUrl" class="cr-upload__badge">压</span>
            </div>
          </div>
        </div>

        <!-- 视频(可选) -->
        <div class="cr-video">
          <div class="cr-video__slot" @click="onPickVideo">
            <img v-if="videoCover" :src="videoCover" alt="" />
            <span v-else class="cr-video__hint">🎬 短视频(可选,自动截取封面)</span>
            <i v-if="videoCover" class="cr-upload__x" @click.stop="onRemoveVideo">×</i>
          </div>
        </div>

        <div class="cr-media-actions">
          <button class="cr-btn cr-btn--ghost-sm" @click="onPickBatch">📷 相册批量选图</button>
          <button class="cr-btn cr-btn--ghost-sm" @click="onPickVideo">🎬 选视频</button>
        </div>
        <p class="cr-hint">主视觉 3:4 · 多角度/细节 1:1 · 图片自动压缩(>500KB → 1024px)</p>
      </section>

      <!-- Step 3 · 4 风格 + AI -->
      <section class="cr-card">
        <label class="cr-label">✨ AI 文案风格</label>
        <div class="cr-chips">
          <button
            v-for="s in styles"
            :key="s.id"
            class="cr-chip"
            :class="{ 'is-active': s.id === style }"
            @click="pickStyle(s.id)"
          >
            <span class="cr-chip__name">{{ s.label }}</span>
            <span class="cr-chip__hint">{{ s.hint }}</span>
          </button>
        </div>
        <div class="cr-ai-actions">
          <button class="cr-btn cr-btn--ai" :disabled="!canTrigger || !hasMedia" @click="onGenerate">
            {{ aiButtonText }}
          </button>
          <button v-if="isRunning" class="cr-btn cr-btn--cancel" @click="cancel">取消</button>
        </div>
        <div v-if="isRunning" class="cr-progress">
          <div class="cr-progress__bar" :style="{ width: aiProgress + '%' }"></div>
          <span class="cr-progress__text">AI 正在理解画面… {{ aiProgress }}%</span>
        </div>
        <p v-if="aiFallback" class="cr-alert">{{ fallbackMessage }}</p>
        <p v-if="aiError" class="cr-alert cr-alert--err">{{ aiError }}</p>
      </section>

      <!-- Step 4 · AI 4 类内容 -->
      <section class="cr-card">
        <label class="cr-label">📝 推荐标题</label>
        <input class="cr-input" v-model="generated.title" placeholder="8-20 字" maxlength="20" />
        <div class="cr-meta-row">
          <span>{{ generated.title.length }} / 20</span>
          <button class="cr-link" @click="clearField('title')">清空</button>
        </div>
      </section>

      <section class="cr-card">
        <label class="cr-label">📖 作品介绍</label>
        <textarea class="cr-textarea" v-model="generated.description" rows="8" placeholder="民俗寓意 · 创作故事 · 400-600 字"></textarea>
        <div class="cr-meta-row">
          <span>{{ generated.description.length }} / 700</span>
          <button class="cr-link" @click="clearField('description')">清空</button>
        </div>
      </section>

      <section class="cr-card">
        <label class="cr-label">🏷️ 标签 <em class="cr-sub">(3-5 个,可增删)</em></label>
        <div class="cr-tags">
          <span v-for="(t, i) in generated.tags" :key="i" class="cr-tag">
            {{ t }}<i class="cr-tag__x" @click="removeTag(i)">×</i>
          </span>
          <input class="cr-tag-input" v-model="tagInput" placeholder="新增标签" @keyup.enter="addTag" />
        </div>
      </section>

      <section class="cr-card">
        <label class="cr-label">📂 作品类别</label>
        <select class="cr-select" v-model="generated.category">
          <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ c.label }}</option>
        </select>
      </section>

      <div class="cr-footer">
        <button class="cr-btn cr-btn--ghost" @click="onSaveDraft">
          保存草稿<span v-if="savedAt" class="cr-saved">已存</span>
        </button>
        <button class="cr-btn cr-btn--primary" :disabled="!canSubmit || submitting" @click="onSubmit">{{ submitting ? '发布中…' : '发布作品' }}</button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast, showLoadingToast, closeToast } from 'vant'
import { publishApi } from '../../api'
import { getPublishOptions } from '../../utils/publishHandler'
import { getCities } from '../../api/merchants'
import { DEFAULT_CITY } from '../../composables/useCity'
import { usePublishStyle } from '../../composables/usePublishStyle'
import { usePublishAi, AI_TASK_STATE } from '../../composables/usePublishAi'
import { usePublishDraft } from '../../composables/usePublishDraft'
import { usePublishMedia, SLOTS, GROUP_LABEL } from '../../composables/usePublishMedia'
import { toOssUrl } from '../../utils/ossUpload'

const router = useRouter()
const route = useRoute()

// P1（2026-11-06）：模板由服务端 /api/publish/options 下发，前端不硬编码能力边界
const templateCode = ref('')
const templateLabel = ref('')
const reviewPolicy = ref('auto')

// P2（2026-11-06）：社区渠道分流，渠道清单由 /api/publish/options 权威下发
const channels = ref([])
const community = ref('xishi')
const CHANNEL_EMOJI = { xishi: '🪐', moon: '🌙', baby: '👶', knowledge: '📚' }
const channelEmoji = (code) => CHANNEL_EMOJI[code] || '✨'
const channelHint = computed(() => {
  const ch = channels.value.find((c) => c.code === community.value)
  return ch ? `${ch.desc} · 发布后展示在「${ch.label}」` : '发布后展示在所选版块'
})

onMounted(async () => {
  const opts = await getPublishOptions()
  const own = opts?.templates?.find(t => t.code === 'user.story')
  const wish = String(route.query.template || '')
  // 渠道清单（服务端下发；不可用时给四个默认渠道，保持可用）
  channels.value = Array.isArray(opts?.channels) && opts.channels.length
    ? opts.channels
    : [
        { code: 'xishi', label: '喜事星球', desc: '婚礼筹备、喜事记录、好物心得' },
        { code: 'moon', label: '蜜月宇宙', desc: '蜜月行程、目的地攻略、旅途故事' },
        { code: 'baby', label: '宝贝计划', desc: '备孕、孕期、育儿经验与清单' },
        { code: 'knowledge', label: '备婚百科', desc: '备婚流程、避坑指南、专业问答' },
      ]
  const want = String(route.query.community || opts?.default_channel || 'xishi')
  if (channels.value.some((c) => c.code === want)) community.value = want
  if (own) {
    templateCode.value = own.code
    templateLabel.value = own.label
    reviewPolicy.value = own.review || 'auto'
  } else if (wish === 'user.story') {
    // options 暂不可用但服务端入口指定了模板：仍可提交，服务端会兜底判权
    templateCode.value = 'user.story'
  }
})

// ---- 城市选择:全国地级区划(沐燊 2026-11-04 13:21 拍板:底层库一次性收录全部,南阳做示范起点) ----
// 未央 2026-11-04:原硬编码 6 个城市,且区划码全错位(无锡写成 320500=苏州码)→ 改为拉 /api/cities
const CITY_OPTIONS = ref([])
const cityKeyword = ref('')
const cityFiltered = computed(() => {
  const kw = cityKeyword.value.trim().toLowerCase()
  const all = CITY_OPTIONS.value
  if (!kw) return all
  return all.filter(c => c.name.includes(kw) || (c.pinyin || '').includes(kw))
})

const CATEGORIES = [
  { id: 'handcraft', label: '手作纪实' },
  { id: 'ceremony',  label: '民俗仪式记录' },
  { id: 'artifact',  label: '器物展示' },
  { id: 'culture',   label: '文化分享' },
]

const GROUP_ORDER = ['hero', 'angle', 'detail']
const GROUP_SLOTS = {
  hero: [0, 1],
  angle: [2, 3, 4, 5],
  detail: [6, 7, 8],
}

const city = ref({ ...DEFAULT_CITY })
const cityPickerOpen = ref(false)

function pickCity(c) { city.value = c; cityPickerOpen.value = false }

// 拉全国地级区划(358 条)
onMounted(async () => {
  try {
    const res = await getCities()
    CITY_OPTIONS.value = res.data || []
  } catch (e) {
    showToast({ message: '城市列表加载失败', duration: 1500 })
  }
})

// ---- composables ----
const { style, styles, pickStyle } = usePublishStyle()

// 媒体就绪 → 1.5s 防抖后交给 AI(Day 3 接真实后端)
const {
  aiTaskState, aiError, aiProgress, aiFallback, fallbackMessage,
  isRunning, canTrigger, trigger, setFallback, cancel,
} = usePublishAi()

const media = usePublishMedia({
  onReady: (payload) => {
    // Day 2 只记录触发时机; Day 3 仍以手动点「AI 一键生成」为准(避免素材未传完就打长请求)
    console.info('[publish] media ready', { filled: payload.filled })
  },
})

const { draft, hasDraft, savedAt, watchDraft, flush, clear } = usePublishDraft()

// Day 5: 提交中状态(防重复发布)
const submitting = ref(false)

// ---- 4 类内容 ----
const generated = ref({ title: '', description: '', tags: [], category: 'handcraft' })
const tagInput = ref('')

// Day 3 修复: 模板不能直接 media.slots(嵌套 ref 不自动解包, Day 2 白屏 bug)
// 解构到 setup 顶层,模板才能自动解包
const { slots, videoCover, hasMedia } = media
const filledCount = computed(() => media.filledCount.value)
const MAX_SLOTS = 9

const aiButtonText = computed(() => {
  if (isRunning.value) return '⏳ 生成中…'
  if (aiTaskState.value === AI_TASK_STATE.DONE) return '✅ 重新生成'
  if (aiTaskState.value === AI_TASK_STATE.FAILED) return '❌ 重试'
  return '✨ AI 一键生成'
})

const canSubmit = computed(() =>
  !isRunning.value && generated.value.title.trim().length > 0 && media.hasMedia.value
)

// ---- 媒体交互 ----
function onPickImage(idx) { media.pickInto(idx) }
function onPickBatch() { return media.pickBatch() }
function onRemoveImage(idx) { media.removeAt(idx) }
function onRemoveVideo() { media.removeVideo() }

async function onPickVideo() {
  try {
    await media.pickVideo()
  } catch (e) {
    showToast({ message: e?.message || '视频处理失败', duration: 1800 })
  }
}

// ---- AI ----
// 未央 2026-10-29 · Day 3: 真后端 POST /api/good-items/ai-smart-fill,回填标题/介绍/标签/类别
async function onGenerate() {
  if (!media.hasMedia.value) {
    showToast({ message: '请先上传素材', duration: 1500 })
    return
  }
  // 未央 2026-12-29 · 图片走 OSS 签名直传，不再把 base64 塞进请求体
  let imageUrls
  try {
    imageUrls = await Promise.all(media.slots.value.filter(s => s.dataUrl).map(s => toOssUrl(s.dataUrl)))
  } catch (e) {
    showToast({ message: e?.message || '图片上传失败', duration: 1800 })
    return
  }
  const res = await trigger({ imageUrls, style: style.value, city: city.value })
  if (res?.canceled || res?.skipped) return
  if (res?.circuitBroken) {
    showToast({ message: 'AI 输出异常,已熔断,可手动填写', duration: 2500 })
    return
  }
  if (!res?.ok) return  // 错误已由 aiError 红字条展示

  const d = res.data
  if (!d) return
  let filled = 0
  if (d.title) { generated.value.title = d.title; filled++ }
  if (d.description) { generated.value.description = d.description; filled++ }
  if (Array.isArray(d.tags) && d.tags.length) {
    generated.value.tags = d.tags.slice(0, 5)
    filled++
  }
  if (d.category && CATEGORIES.some(c => c.id === d.category)) {
    generated.value.category = d.category
    filled++
  }
  // 识别不出有效内容 → 兑底提示(对齐 Day 1 setFallback 设计)
  if (filled === 0) {
    setFallback('未能识别画面内容,请手动填写作品信息')
    return
  }
  showToast({ message: `AI 已填充 ${filled}/4 项,可继续编辑`, duration: 2000 })
}

// ---- 标签 / 字段 ----
function addTag() {
  const t = tagInput.value.trim()
  if (!t) return
  if (generated.value.tags.length >= 5) { showToast({ message: '最多 5 个标签', duration: 1500 }); return }
  generated.value.tags.push(t)
  tagInput.value = ''
}

function removeTag(i) { generated.value.tags.splice(i, 1) }
function clearField(f) { generated.value[f] = f === 'tags' ? [] : '' }

// ---- 草稿 ----
function draftPayload() {
  return {
    city: city.value,
    style: style.value,
    generated: generated.value,
    media: media.snapshot(),
  }
}

function onSaveDraft() { flush(draftPayload); showToast({ message: '草稿已保存', duration: 1500 }) }

// 未央 2026-10-29 · Day 5: 真提交 POST /api/publish(type=ugc → good_items)
async function onSubmit() {
  if (submitting.value) return
  if (!city.value.code) { showToast({ message: '请选择城市', duration: 1500 }); return }
  if (!media.hasMedia.value) { showToast({ message: '请先上传素材', duration: 1500 }); return }
  if (!generated.value.title.trim()) { showToast({ message: '请先填写或 AI 生成标题', duration: 1800 }); return }

  // 收集 9 图位的图(按槽位顺序, 去空)
  const rawImages = slots.value.map(s => s.dataUrl).filter(Boolean)
  // 后端暂无视频通道: 用户若选了视频, 把前端截取的封面帧当一张图带上,内容不丢
  if (videoCover.value && !rawImages.includes(videoCover.value)) rawImages.push(videoCover.value)
  if (!rawImages.length) { showToast({ message: '请先上传素材', duration: 1500 }); return }

  submitting.value = true
  showLoadingToast({ message: '正在发布…', forbidClick: true, duration: 0 })
  try {
    // 未央 2026-12-29 · 图片走 OSS 签名直传（消除 base64 大包）
    const images = await Promise.all(rawImages.map(u => toOssUrl(u)))
    const res = await publishApi.create({
      // P1：优先走 template_code（服务端唯一判权），老字段 type 保留兼容
      ...(templateCode.value ? { template_code: templateCode.value } : { type: 'ugc' }),
      title: generated.value.title.trim(),
      content: generated.value.description || '',
      images,
      category_code: generated.value.category || null,
      tags: generated.value.tags || [],
      city_code: city.value.code,
      city_name: city.value.name,
      community: community.value || null,
    })
    closeToast()
    const newId = res?.data?.id

    // P1：需人工审核的模板返回 status=pending（无 id），提示待审并回列表
    if (res?.data?.status === 'pending') {
      clear()
      showToast({ message: '已提交审核，通过后自动发布', duration: 2200 })
      setTimeout(() => router.back(), 800)
      return
    }

    // 发布成功: 清草稿, 跳详情(replace 防止返回又回到填了一半的表单)
    clear()
    showToast({ message: '🎉 作品已发布', duration: 1800 })
    media.clearAll()
    if (newId) {
      setTimeout(() => router.replace(`/product/${newId}`), 600)
    } else {
      setTimeout(() => router.back(), 600)
    }
  } catch (err) {
    // 响应拦截器已按状态码弹错(401/400/5xx); 这里只确保 loading 关闭 + 日志
    closeToast()
    console.error('[creator publish]', err)
  } finally {
    submitting.value = false
  }
}

function goBack() { flush(draftPayload); media.dispose(); router.back() }

watchDraft(() => draftPayload())
</script>

<style scoped>
.cr-page { min-height: 100vh; background: #faf7f4; }
.cr-nav { position: sticky; top: 0; z-index: 10; display: flex; align-items: center;
  gap: 12px; padding: 12px 16px; background: #fff; border-bottom: 1px solid #eee; }
.cr-nav__back { font-size: 24px; line-height: 1; background: none; border: none; color: #333; }
.cr-nav__title { flex: 1; margin: 0; font-size: 17px; font-weight: 600; }
.cr-nav__draft { font-size: 14px; color: #a0522d; background: none; border: none; }
.cr-body { padding: 12px 16px 96px; }
.cr-card { background: #fff; border-radius: 12px; padding: 14px; margin-bottom: 12px; }
.cr-label { font-size: 14px; font-weight: 600; color: #333; }
.cr-channels { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 10px; }
.cr-channel {
  display: flex; align-items: center; gap: 6px; justify-content: center;
  padding: 10px 8px; border: 1px solid #eee; border-radius: 10px;
  background: #fff; font-size: 13px; color: #555; cursor: pointer;
}
.cr-channel.is-active { border-color: #ff4d7d; color: #ff4d7d; background: #fff5f8; font-weight: 600; }
.cr-channel__emoji { font-size: 15px; }
.cr-label-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px; }
.cr-sub { font-style: normal; font-size: 11px; color: #999; font-weight: 400; }
.cr-count { font-size: 12px; color: #999; }
.cr-hint { margin: 8px 0 0; font-size: 12px; color: #999; line-height: 1.5; }
.cr-city { display: flex; justify-content: space-between; align-items: center;
  padding: 10px 12px; border: 1px solid #eee; border-radius: 8px; margin-top: 8px; }
.cr-city__value { color: #333; font-size: 15px; }
.cr-city-list { margin-top: 8px; border: 1px solid #eee; border-radius: 8px; overflow: hidden; max-height: 46vh; overflow-y: auto; }
.cr-city-search { width: 100%; box-sizing: border-box; padding: 10px 12px; font-size: 14px;
  border: none; border-bottom: 1px solid #f0f0f0; outline: none; background: #fafafa; }
.cr-city-empty { padding: 14px 12px; font-size: 13px; color: #999; text-align: center; }
.cr-city-item { padding: 10px 12px; font-size: 14px; border-bottom: 1px solid #f5f5f5; }
.cr-city-item.is-active { background: #fff5f0; color: #a0522d; font-weight: 600; }
/* 分区 */
.cr-group { margin-bottom: 10px; }
.cr-group__label { font-size: 11px; color: #b08968; display: block; margin-bottom: 6px; }
.cr-upload { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.cr-upload__slot { position: relative; aspect-ratio: 1; background: #f5f5f5;
  border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.cr-upload__slot.ratio-34 { aspect-ratio: 3/4; }
.cr-upload__slot img { width: 100%; height: 100%; object-fit: cover; }
.cr-upload__slot.is-error { outline: 2px solid #e57373; }
.cr-upload__plus { font-size: 24px; color: #ccc; }
.cr-upload__spinner { width: 18px; height: 18px; border: 2px solid #ddd;
  border-top-color: #a0522d; border-radius: 50%; animation: cr-spin .8s linear infinite; }
@keyframes cr-spin { to { transform: rotate(360deg) } }
.cr-upload__x { position: absolute; top: 2px; right: 2px; width: 18px; height: 18px;
  background: rgba(0,0,0,.55); color: #fff; border-radius: 50%; font-size: 12px;
  font-style: normal; line-height: 18px; text-align: center; cursor: pointer; }
.cr-upload__badge { position: absolute; left: 2px; bottom: 2px; padding: 1px 4px;
  background: rgba(160,82,45,.85); color: #fff; font-size: 9px; border-radius: 4px;
  font-style: normal; }
/* 视频 */
.cr-video { margin-top: 8px; }
.cr-video__slot { position: relative; width: 88px; height: 88px; background: #f5f5f5;
  border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center;
  border: 1px dashed #ddd; }
.cr-video__slot img { width: 100%; height: 100%; object-fit: cover; }
.cr-video__hint { font-size: 10px; color: #aaa; text-align: center; padding: 0 6px; line-height: 1.4; }
.cr-media-actions { display: flex; gap: 8px; margin-top: 10px; }
.cr-btn--ghost-sm { flex: 1; background: #fff; border: 1px solid #eee; color: #666; font-size: 13px; }
/* 风格 */
.cr-chips { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 10px; }
.cr-chip { text-align: left; padding: 8px 10px; border: 1px solid #eee;
  border-radius: 8px; background: #fff; }
.cr-chip.is-active { border-color: #a0522d; background: #fff5f0; }
.cr-chip__name { display: block; font-size: 13px; font-weight: 600; color: #333; }
.cr-chip__hint { display: block; margin-top: 2px; font-size: 11px; color: #999; }
.cr-ai-actions { display: flex; gap: 8px; margin-top: 12px; }
.cr-btn { padding: 10px 14px; border-radius: 8px; border: none; font-size: 14px; }
.cr-btn--ai { flex: 1; background: #a0522d; color: #fff; }
.cr-btn--ai:disabled { background: #ccc; }
.cr-btn--cancel { background: #fff; border: 1px solid #ddd; color: #666; }
.cr-progress { position: relative; margin-top: 10px; height: 20px; background: #f5f5f5; border-radius: 10px; }
.cr-progress__bar { height: 100%; background: #a0522d; border-radius: 10px; transition: width .3s; }
.cr-progress__text { position: absolute; inset: 0; display: flex; align-items: center;
  justify-content: center; font-size: 11px; color: #666; }
.cr-alert { margin-top: 10px; padding: 8px 10px; font-size: 12px;
  background: #fff8e1; border-radius: 6px; color: #8d6e63; }
.cr-alert--err { background: #ffebee; color: #c62828; }
.cr-input, .cr-textarea, .cr-select { width: 100%; padding: 10px; font-size: 14px;
  border: 1px solid #eee; border-radius: 8px; box-sizing: border-box; font-family: inherit; margin-top: 8px; }
.cr-meta-row { display: flex; justify-content: space-between; align-items: center;
  margin-top: 6px; font-size: 11px; color: #999; }
.cr-link { background: none; border: none; color: #a0522d; font-size: 12px; }
.cr-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.cr-tag { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px;
  font-size: 12px; background: #fff5f0; color: #a0522d; border-radius: 12px; }
.cr-tag__x { cursor: pointer; font-style: normal; opacity: .6; }
.cr-tag-input { flex: 1; min-width: 90px; padding: 4px 8px; font-size: 12px;
  border: 1px dashed #ddd; border-radius: 12px; }
.cr-footer { position: fixed; left: 0; right: 0; bottom: 0; display: flex; gap: 10px;
  padding: 10px 16px calc(10px + env(safe-area-inset-bottom)); background: #fff;
  border-top: 1px solid #eee; }
.cr-btn--ghost { flex: 1; background: #fff; border: 1px solid #ddd; color: #666; }
.cr-btn--primary { flex: 2; background: #a0522d; color: #fff; }
.cr-btn--primary:disabled { background: #ccc; }
.cr-saved { margin-left: 4px; font-size: 11px; color: #a0522d; }
</style>