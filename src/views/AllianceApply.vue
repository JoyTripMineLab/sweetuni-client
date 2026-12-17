<!-- AllianceApply.vue · 喜盟「加入联盟」入驻申请（未央 2026-12-17） -->
<template>
  <div class="apply-page">
    <van-nav-bar title="加入联盟" left-arrow fixed placeholder @click-left="onBack" />

    <template v-if="!done">
      <section class="apply-hero">
        <div class="apply-hero__badge">喜盟 · 生态联动</div>
        <h1 class="apply-hero__title">成为喜盟生态伙伴</h1>
        <p class="apply-hero__lead">喜盟汇聚婚约文化上下游品牌与创作者，一起把喜事做得更有意思。留下你的信息，联盟运营会在 1-3 个工作日内与你联系。</p>
      </section>

      <section class="apply-card">
        <div class="apply-field">
          <label class="apply-label">品牌 / 机构名称 <i>*</i></label>
          <input v-model="form.brandName" class="apply-input" maxlength="60" placeholder="如：南阳某某婚纱摄影" />
        </div>
        <div class="apply-field">
          <label class="apply-label">联系人 <i>*</i></label>
          <input v-model="form.contactName" class="apply-input" maxlength="20" placeholder="怎么称呼你" />
        </div>
        <div class="apply-field">
          <label class="apply-label">联系方式 <i>*</i></label>
          <input v-model="form.contact" class="apply-input" maxlength="50" placeholder="手机号 / 微信 / 邮箱" />
        </div>
        <div class="apply-field">
          <label class="apply-label">行业类型</label>
          <select v-model="form.industry" class="apply-input apply-select">
            <option value="">请选择</option>
            <option v-for="it in industries" :key="it" :value="it">{{ it }}</option>
          </select>
        </div>
        <div class="apply-field">
          <label class="apply-label">所在城市</label>
          <input v-model="form.city" class="apply-input" maxlength="30" placeholder="如：南阳 / 无锡" />
        </div>
        <div class="apply-field">
          <label class="apply-label">官网 / 主页</label>
          <input v-model="form.site" class="apply-input" maxlength="120" placeholder="选填，如 https://example.com" />
        </div>
        <div class="apply-field">
          <label class="apply-label">机构简介与合作意向</label>
          <textarea v-model="form.intro" class="apply-input apply-textarea" maxlength="500" rows="4" placeholder="简单介绍下你们做什么、想怎么合作"></textarea>
        </div>

        <button class="apply-btn" :disabled="submitting" @click="onSubmit">
          {{ submitting ? '提交中…' : '提交入驻申请' }}
        </button>
        <p class="apply-tip">提交即同意联盟工作人员通过所留方式与你联系，信息仅用于入驻审核。</p>
      </section>
    </template>

    <section v-else class="apply-done">
      <div class="apply-done__icon">✅</div>
      <h2 class="apply-done__title">申请已提交</h2>
      <p class="apply-done__desc">{{ doneMessage }}</p>
      <div class="apply-done__btns">
        <button class="apply-btn" @click="goBliss">返回喜盟</button>
        <button class="apply-btn apply-btn--ghost" @click="goHome">回首页</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { safeBack } from '../utils/safeStorage'
import { allianceApi } from '../api'

const router = useRouter()

const industries = [
  '婚纱摄影', '婚宴酒店', '婚庆策划', '珠宝首饰', '喜服礼服',
  '蜜月旅行', '伴手礼', '家居家电', '文化创意', '数字藏品', '其他',
]

const form = reactive({
  brandName: '',
  contactName: '',
  contact: '',
  city: '',
  industry: '',
  site: '',
  intro: '',
})

const submitting = ref(false)
const done = ref(false)
const doneMessage = ref('已收到入驻申请，我们会在 1-3 个工作日内联系你。')

function onBack() {
  if (window.history.length > 1) safeBack(router)
  else router.push('/bliss')
}

async function onSubmit() {
  if (submitting.value) return
  const brandName = (form.brandName || '').trim()
  const contactName = (form.contactName || '').trim()
  const contact = (form.contact || '').trim()

  if (brandName.length < 2) return showToast('请填写品牌 / 机构名称（至少 2 个字）')
  if (!contactName) return showToast('请填写联系人')
  if (contact.length < 3) return showToast('请填写有效的联系方式（手机号 / 微信 / 邮箱）')

  submitting.value = true
  try {
    const env = await allianceApi.apply({
      brandName,
      contactName,
      contact,
      city: (form.city || '').trim(),
      industry: form.industry || '',
      site: (form.site || '').trim(),
      intro: (form.intro || '').trim(),
    })
    if (env && env.message) doneMessage.value = env.message
    done.value = true
    window.scrollTo(0, 0)
  } catch (e) {
    const msg = (e && e.response && e.response.data && e.response.data.message) || '提交失败，请稍后再试'
    showToast(msg)
  } finally {
    submitting.value = false
  }
}

function goBliss() { router.replace('/bliss') }
function goHome() { router.replace('/') }
</script>

<style scoped>
.apply-page { min-height: 100vh; background: #fffaf5; padding-bottom: 32px; }
.apply-hero { padding: 18px 16px 4px; }
.apply-hero__badge { display: inline-block; font-size: 11px; color: #b96a86; background: #fdeef2; padding: 2px 10px; border-radius: 999px; }
.apply-hero__title { margin: 10px 0 0; font-size: 21px; font-weight: 700; color: #7a2a2a; letter-spacing: 1px; }
.apply-hero__lead { margin: 8px 0 0; font-size: 13px; line-height: 1.7; color: #8a6e6e; }
.apply-card { margin: 14px 14px 0; padding: 16px 14px; background: #fff; border-radius: 16px; box-shadow: 0 2px 12px rgba(160, 100, 90, 0.10); }
.apply-field { margin-bottom: 14px; }
.apply-label { display: block; font-size: 13px; color: #5c4a4a; margin-bottom: 6px; font-weight: 600; }
.apply-label i { color: #d0506e; font-style: normal; }
.apply-input { width: 100%; box-sizing: border-box; border: 1px solid #f0dcd8; background: #fffbf9; border-radius: 10px; padding: 10px 12px; font-size: 14px; color: #333; outline: none; font-family: inherit; }
.apply-input:focus { border-color: #e2a0b4; background: #fff; }
.apply-select { appearance: none; -webkit-appearance: none; }
.apply-textarea { resize: vertical; line-height: 1.6; }
.apply-btn { width: 100%; border: 0; border-radius: 999px; padding: 12px 0; font-size: 15px; font-weight: 600; color: #fff; background: linear-gradient(135deg, #e2708f 0%, #b0446a 100%); cursor: pointer; }
.apply-btn:disabled { opacity: 0.6; }
.apply-btn--ghost { background: #fff; color: #b0446a; border: 1px solid #f0c3d1; }
.apply-tip { margin: 10px 0 0; font-size: 11px; color: #b5a5a5; line-height: 1.6; text-align: center; }
.apply-done { margin: 40px 20px 0; padding: 28px 18px; text-align: center; background: #fff; border-radius: 18px; box-shadow: 0 2px 12px rgba(160, 100, 90, 0.10); }
.apply-done__icon { font-size: 40px; }
.apply-done__title { margin: 10px 0 0; font-size: 18px; color: #7a2a2a; }
.apply-done__desc { margin: 10px 0 0; font-size: 13px; color: #8a6e6e; line-height: 1.7; }
.apply-done__btns { margin-top: 22px; display: flex; flex-direction: column; gap: 10px; }
</style>
