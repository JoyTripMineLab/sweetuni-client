<template>
  <div class="eco-detail">
    <div class="ed-header">
      <button class="ed-back" @click="onBack" aria-label="返回">
        <van-icon name="arrow-left" size="18px" />
      </button>
      <div class="ed-header__title">喜盟 · 生态联动</div>
      <button class="ed-share" @click="onShare" aria-label="分享">
        <van-icon name="share-o" size="18px" />
      </button>
    </div>

    <template v-if="brand">
      <div class="ed-hero" :style="{ '--ed-accent': brand.gradient }">
        <img v-if="brand.cover" :src="brand.cover" :alt="brand.title" class="ed-hero__logo" />
        <div class="ed-hero__seal" v-else>{{ brand.seal }}</div>
        <div class="ed-hero__badge">{{ brand.badge }}</div>
      </div>

      <div class="ed-card">
        <div class="ed-title-row">
          <h1 class="ed-title">{{ brand.title }}</h1>
          <span class="ed-status" :class="{ 'ed-status--live': brand.direct }">{{ brand.status || '筹备中' }}</span>
        </div>
        <div class="ed-org" v-if="brand.org">{{ brand.org }}</div>
        <div class="ed-site" v-if="brand.site">{{ brand.site }}</div>
        <p class="ed-tagline">{{ brand.tagline }}</p>
      </div>

      <div class="ed-card" v-if="brand.intro && brand.intro.length">
        <div class="ed-section-title">关于</div>
        <p v-for="(para, i) in brand.intro" :key="i" class="ed-para">{{ para }}</p>
      </div>

      <div class="ed-card" v-if="brand.services && brand.services.length">
        <div class="ed-section-title">提供什么</div>
        <ul class="ed-list">
          <li v-for="(item, i) in brand.services" :key="i" class="ed-list__item">
            <span class="ed-list__dot" :style="{ background: brand.gradient }"></span>
            <span class="ed-list__text">{{ item }}</span>
          </li>
        </ul>
      </div>

      <div class="ed-note" v-if="!brand.direct && !brand.noDetail">
        本页为<span>占位详情页</span>：合作内容与服务细则正在与品牌方确认，正式上线后补齐案例与报价。
      </div>

      <div class="ed-actions" v-if="!brand.noDetail">
        <button class="ed-btn ed-btn--ghost" @click="openLead('consult')">咨询合作</button>
        <button v-if="brand.link" class="ed-btn ed-btn--primary" @click="goLink">{{ brand.direct ? '进入完整版块' : '前往体验' }}</button>
        <button v-else class="ed-btn ed-btn--primary" @click="openLead('notify')">上线提醒我</button>
      </div>
      <div class="ed-actions" v-else>
        <button class="ed-btn ed-btn--primary" @click="goHome">回到首页</button>
      </div>

      <div class="ed-other">
        <div class="ed-section-title">其他生态伙伴</div>
        <div class="ed-other__track">
          <div
            v-for="b in others"
            :key="b.id"
            class="ed-other__item"
            @click="goBrand(b)"
          >
            <img v-if="b.cover" :src="b.cover" :alt="b.title" class="ed-other__img" loading="lazy" />
            <span class="ed-other__name">{{ b.title }}</span>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="ed-empty">
      <div class="ed-empty__title">没有找到这个生态伙伴</div>
      <button class="ed-btn ed-btn--primary ed-empty__btn" @click="goHome">回首页看看</button>
    </div>

    <!-- 未央 2026-11-05 · Day 3：上线提醒 / 咨询合作 真实留资（POST /api/eco-brands/:slug/leads） -->
    <div v-if="leadOpen" class="ed-sheet-mask" @click.self="closeLead">
      <div class="ed-sheet">
        <div class="ed-sheet__head">
          <span class="ed-sheet__title">{{ leadKind === 'consult' ? '咨询合作' : '上线提醒我' }}</span>
          <button class="ed-sheet__close" aria-label="关闭" @click="closeLead">×</button>
        </div>

        <template v-if="!leadDone">
          <p class="ed-sheet__desc">
            {{ leadKind === 'consult'
              ? `留下联系方式，${brand.title} 的合作负责人会与你联系。`
              : `${brand.title} 正式上线后，我们会通过你留下的方式通知你。` }}
          </p>
          <input v-model="leadForm.name" class="ed-input" maxlength="20" placeholder="怎么称呼你（选填）" />
          <input v-model="leadForm.contact" class="ed-input" maxlength="40" placeholder="手机号 / 微信 / 邮箱" />
          <textarea v-model="leadForm.message" class="ed-input ed-textarea" maxlength="200" rows="3" placeholder="想聊点什么（选填）"></textarea>
          <button class="ed-btn ed-btn--primary ed-sheet__submit" :disabled="leadSubmitting" @click="submitLead">
            {{ leadSubmitting ? '提交中…' : '提交' }}
          </button>
          <p class="ed-sheet__tip">提交即表示同意我们仅将联系方式用于本次沟通。</p>
        </template>
        <template v-else>
          <p class="ed-sheet__ok">{{ leadKind === 'consult' ? '已收到，我们会尽快联系你。' : '已记录，上线后会通知你。' }}</p>
          <button class="ed-btn ed-btn--primary ed-sheet__submit" @click="closeLead">知道了</button>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { ecoBrands, findEcoBrand } from '../data/ecoBrands'
import { ecoBrandsApi } from '../api'
import { safeBack as safeBackUtil } from '../utils/safeStorage'

const route = useRoute()
const router = useRouter()

// 未央 2026-11-05 · Day 3：静态数据先渲染（首屏不空），onMounted 再用后端 eco_brands 校正
const brand = ref(findEcoBrand(route.params.slug))
const allBrands = ref(ecoBrands.slice())

function onBack() {
  safeBackUtil(router)
}

onMounted(async () => {
  // 沐燊 2026-11-05 19:12 · 喜途掘金已有完整版块(/lab-static/)，不做占位介绍页，直接进它自己的版块
  if (brand.value && brand.value.direct) {
    window.location.replace(brand.value.direct)
    return
  }
  try {
    const [listEnv, detailEnv] = await Promise.all([
      ecoBrandsApi.list(),
      brand.value ? ecoBrandsApi.detail(brand.value.slug) : Promise.resolve(null),
    ])
    if (listEnv && Array.isArray(listEnv.data) && listEnv.data.length) {
      allBrands.value = listEnv.data
    }
    if (detailEnv && detailEnv.data) {
      brand.value = detailEnv.data
      if (brand.value.direct) {
        window.location.replace(brand.value.direct)
        return
      }
    }
  } catch (e) {
    // 后端不可用时保持静态数据，不阻断页面
    console.warn('[eco-detail] 后端数据不可用，已回落静态数据', e && e.message)
  }
})

const others = computed(() =>
  allBrands.value.filter(b => b.slug !== (brand.value && brand.value.slug))
)

// ---------- 留资：上线提醒 / 咨询合作（Day 3 真实后端） ----------
const leadOpen = ref(false)
const leadKind = ref('consult')
const leadSubmitting = ref(false)
const leadDone = ref(false)
const leadForm = ref({ name: '', contact: '', message: '' })

function openLead(kind) {
  leadKind.value = kind === 'notify' ? 'notify' : 'consult'
  leadDone.value = false
  leadOpen.value = true
}

function closeLead() {
  if (leadSubmitting.value) return
  leadOpen.value = false
}

async function submitLead() {
  if (leadSubmitting.value) return
  const contact = (leadForm.value.contact || '').trim()
  if (contact.length < 3) {
    showToast('请填写手机号 / 微信 / 邮箱')
    return
  }
  if (!brand.value) return
  leadSubmitting.value = true
  try {
    const env = await ecoBrandsApi.lead(brand.value.slug, {
      kind: leadKind.value,
      name: (leadForm.value.name || '').trim(),
      contact,
      message: (leadForm.value.message || '').trim(),
    })
    leadDone.value = true
    showToast((env && env.message) || '已收到')
    leadForm.value = { name: '', contact: '', message: '' }
  } catch (e) {
    // 拦截器已弹错误提示，这里不重复报错
  } finally {
    leadSubmitting.value = false
  }
}

function onShare() {
  const url = window.location.href
  if (navigator.share) {
    navigator.share({ title: brand.value ? `${brand.value.title} · 520.baby 甜蜜联盟` : '520.baby', url }).catch(() => {})
    return
  }
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => showToast('链接已复制')).catch(() => showToast('复制失败，请手动复制地址栏'))
    return
  }
  showToast('请手动复制地址栏链接')
}

function goLink() {
  if (!brand.value || !brand.value.link) return
  window.location.href = brand.value.link
}

function goBrand(b) {
  // 沐燊 2026-11-05 19:01 · 已有完整版块的品牌(喜途掘金)直接进完整版块
  if (b && b.direct) {
    window.location.href = b.direct
    return
  }
  // 2026-11-05 19:48 · 主办方本身(520.baby)不跳占位页
  if (b && b.noDetail) {
    showToast(`${b.title} · ${b.sub}`)
    return
  }
  router.push(`/eco/${b.slug}`)
}

function goHome() {
  router.push('/')
}
</script>

<style scoped>
.eco-detail {
  min-height: 100vh;
  background: #faf7f5;
  padding-bottom: 40px;
}
.ed-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  height: 48px;
  padding: 0 10px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #f2ece9;
}
.ed-back,
.ed-share {
  width: 32px;
  height: 32px;
  border: 0;
  background: transparent;
  color: #2a2224;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ed-header__title {
  flex: 1;
  text-align: center;
  font-size: 15px;
  font-weight: 600;
  color: #2a2224;
  letter-spacing: 0.5px;
}
.ed-hero {
  position: relative;
  margin: 12px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid #f2e8e5;
  box-shadow: 0 2px 10px rgba(232, 71, 124, 0.06);
  height: 168px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.ed-hero::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  background: var(--ed-accent, #f0d9df);
}
.ed-hero__logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 18px;
  box-sizing: border-box;
}
.ed-hero__seal {
  font-family: 'Noto Serif SC', 'STSong', serif;
  font-size: 64px;
  font-weight: 900;
  color: #b96a86;
}
.ed-hero__badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 2px 8px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #f2e4e8;
  color: #8a4b5e;
  font-size: 11px;
  font-weight: 600;
}
.ed-card {
  margin: 10px 12px;
  padding: 14px 14px 16px;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #f4ece9;
}
.ed-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ed-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #2a2224;
  letter-spacing: 1px;
}
.ed-status {
  padding: 2px 7px;
  border-radius: 9px;
  background: #fdf0f4;
  color: #c2557b;
  font-size: 10.5px;
  font-weight: 600;
}
.ed-status--live {
  background: #eef8f1;
  color: #2f8b52;
}
.ed-org {
  margin-top: 6px;
  font-size: 11.5px;
  color: #9a8b88;
}
.ed-site {
  margin-top: 2px;
  font-size: 11.5px;
  color: #4b7c2f;
  letter-spacing: 0.3px;
}
.ed-tagline {
  margin: 10px 0 0;
  padding-left: 10px;
  border-left: 3px solid #f0b9c9;
  font-size: 13px;
  line-height: 1.7;
  color: #6a5b5d;
}
.ed-section-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #2a2224;
  margin-bottom: 8px;
  letter-spacing: 0.4px;
}
.ed-para {
  margin: 0 0 9px;
  font-size: 12.5px;
  line-height: 1.85;
  color: #5c5153;
  text-align: justify;
}
.ed-para:last-child {
  margin-bottom: 0;
}
.ed-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.ed-list__item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 7px 0;
  border-bottom: 1px dashed #f3ebe8;
}
.ed-list__item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.ed-list__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-top: 7px;
  flex: 0 0 auto;
}
.ed-list__text {
  font-size: 12.5px;
  line-height: 1.7;
  color: #4c4244;
}
.ed-note {
  margin: 10px 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #fff8f2;
  border: 1px dashed #f0dcc6;
  font-size: 11.5px;
  line-height: 1.7;
  color: #9b8567;
}
.ed-note span {
  color: #c2557b;
  font-weight: 600;
}
.ed-actions {
  display: flex;
  gap: 10px;
  margin: 14px 12px 6px;
}
.ed-btn {
  flex: 1;
  height: 42px;
  border-radius: 21px;
  border: 0;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}
.ed-btn--primary {
  background: linear-gradient(135deg, #ef7ea1 0%, #d94f78 100%);
  color: #fff;
  box-shadow: 0 4px 12px rgba(217, 79, 120, 0.25);
}
.ed-btn--ghost {
  background: #fff;
  color: #c2557b;
  border: 1px solid #f2cdd9;
}
.ed-btn:active {
  transform: scale(0.98);
}
.ed-other {
  margin: 18px 12px 0;
}
.ed-other__track {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
}
.ed-other__item {
  flex: 0 0 108px;
  background: #fff;
  border: 1px solid #f4ece9;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
}
.ed-other__img {
  width: 100%;
  height: 62px;
  object-fit: contain;
  padding: 6px;
  box-sizing: border-box;
  display: block;
}
.ed-other__name {
  display: block;
  text-align: center;
  font-size: 11.5px;
  font-weight: 600;
  color: #4c4244;
  padding: 0 4px 8px;
}
.ed-empty {
  padding: 80px 20px;
  text-align: center;
}
.ed-empty__title {
  font-size: 14px;
  color: #8a7a78;
  margin-bottom: 16px;
}
.ed-empty__btn {
  flex: none;
  padding: 0 28px;
}

/* ---------- 留资弹层（Day 3 · 上线提醒 / 咨询合作） ---------- */
.ed-sheet-mask {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(30, 20, 22, 0.45);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.ed-sheet {
  width: 100%;
  max-width: 560px;
  background: #fff;
  border-radius: 16px 16px 0 0;
  padding: 16px 18px calc(18px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  animation: edSheetUp 0.22s ease-out;
}
@keyframes edSheetUp {
  from { transform: translateY(24px); opacity: 0.6; }
  to { transform: translateY(0); opacity: 1; }
}
.ed-sheet__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.ed-sheet__title {
  font-size: 15.5px;
  font-weight: 700;
  color: #3b3133;
}
.ed-sheet__close {
  border: none;
  background: transparent;
  font-size: 22px;
  line-height: 1;
  color: #a99c9a;
  padding: 0 4px;
  cursor: pointer;
}
.ed-sheet__desc {
  font-size: 12.5px;
  color: #8a7a78;
  line-height: 1.6;
  margin: 0 0 12px;
}
.ed-input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #efe4e1;
  background: #fbf8f7;
  border-radius: 9px;
  padding: 11px 12px;
  font-size: 13.5px;
  color: #3b3133;
  margin-bottom: 9px;
  outline: none;
  font-family: inherit;
}
.ed-input:focus {
  border-color: #e8a8ba;
  background: #fff;
}
.ed-textarea {
  resize: none;
  line-height: 1.55;
}
.ed-sheet__submit {
  width: 100%;
  height: 44px;
  margin-top: 4px;
  opacity: 1;
}
.ed-sheet__submit[disabled] {
  opacity: 0.6;
}
.ed-sheet__tip {
  font-size: 11px;
  color: #b0a4a2;
  text-align: center;
  margin: 10px 0 0;
}
.ed-sheet__ok {
  font-size: 14px;
  color: #4c4244;
  text-align: center;
  padding: 18px 0 20px;
  margin: 0;
}
</style>
