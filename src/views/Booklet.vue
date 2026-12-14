<!--
  Booklet.vue · 订婚书 (沐燊 7/13 S6 · 3 字工具)
  沐燊 14:14 提出 "挑喜服 / 择吉日 / 发喜帖 / 订婚书" 3 字工具 4 件套
-->
<template>
  <div class="bk-page">

    <!-- Top Nav -->
    <van-nav-bar title="订婚书" left-arrow fixed @click-left="goBack">
      <template #right>
        <span class="bk-nav-share" @click="onShare">分享</span>
      </template>
    </van-nav-bar>

    <!-- Hero -->
    <section class="bk-hero">
      <div class="bk-hero-content">
        <div class="bk-hero-emoji">💌</div>
        <div class="bk-hero-title">订婚书 · 终身之约</div>
        <div class="bk-hero-sub">一纸订婚书 · 锁定两颗心</div>
        <div class="bk-hero-tags">
          <span class="bk-hero-tag">📜 传统三书六礼</span>
          <span class="bk-hero-tag">✨ 现代订婚</span>
        </div>
      </div>
      <div class="bk-hero-deco">
        <span class="bk-deco-emoji">🌸</span>
        <span class="bk-deco-emoji">💖</span>
        <span class="bk-deco-emoji">🎀</span>
        <span class="bk-deco-emoji">🦢</span>
        <span class="bk-deco-emoji">✨</span>
      </div>
    </section>

    <!-- 4 大 tab -->
    <div class="bk-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="bk-tab-item"
        :class="{ active: currentTab === tab.key }"
        @click="currentTab = tab.key"
      >
        <span class="bk-tab-emoji">{{ tab.emoji }}</span>
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- Tab 1 · 传统订婚书 -->
    <section v-if="currentTab === 'traditional'" class="bk-section">
      <div class="bk-section-title">
        <span class="bk-section-bar"></span>
        <h2>传统订婚书 · 三书六礼</h2>
      </div>
      <div class="bk-trad-intro">
        🌟 三书：聘书 / 礼书 / 迎书<br>
        🌟 六礼：纳采 / 问名 / 纳吉 / 纳征 / 请期 / 亲迎
      </div>
      <div class="bk-template-grid">
        <div v-for="tpl in traditionalTemplates" :key="tpl.id" class="bk-template-card" @click="onSelectTemplate(tpl)">
          <div class="bk-template-cover">{{ tpl.cover }}</div>
          <div class="bk-template-name">{{ tpl.name }}</div>
          <div class="bk-template-desc">{{ tpl.desc }}</div>
          <div class="bk-template-tag">{{ tpl.tag }}</div>
        </div>
      </div>
    </section>

    <!-- Tab 2 · 现代订婚书 -->
    <section v-if="currentTab === 'modern'" class="bk-section">
      <div class="bk-section-title">
        <span class="bk-section-bar"></span>
        <h2>现代订婚书</h2>
      </div>
      <div class="bk-template-grid">
        <div v-for="tpl in modernTemplates" :key="tpl.id" class="bk-template-card" @click="onSelectTemplate(tpl)">
          <div class="bk-template-cover">{{ tpl.cover }}</div>
          <div class="bk-template-name">{{ tpl.name }}</div>
          <div class="bk-template-desc">{{ tpl.desc }}</div>
          <div class="bk-template-tag">{{ tpl.tag }}</div>
        </div>
      </div>
    </section>

    <!-- Tab 3 · 创建订婚书 -->
    <section v-if="currentTab === 'create'" class="bk-section">
      <div class="bk-section-title">
        <span class="bk-section-bar"></span>
        <h2>创建我的订婚书</h2>
      </div>
      <div class="bk-form-tip">
        💡 填写后生成唯一定制订婚书 · 一键分享给亲友
      </div>
      <van-cell-group inset class="bk-form">
        <van-field v-model="form.style" label="订婚书样式" placeholder="传统 / 现代 / 自定义" readonly is-link @click="showStylePicker = true" />
        <van-field v-model="form.groomName" label="新郎姓名" placeholder="如：张伟" />
        <van-field v-model="form.brideName" label="新娘姓名" placeholder="如：李娜" />
        <van-field v-model="form.engagementDate" label="订婚日期" placeholder="选择日期" readonly is-link @click="showDatePicker = true" />
        <van-field v-model="form.locationCity" label="订婚城市" placeholder="如：南阳" />
        <van-field v-model="form.vow" label="订婚誓言" type="textarea" rows="4" autosize placeholder="写下一段你想对 TA 说的话..." maxlength="200" show-word-limit />
        <van-field v-model="form.groomParents" label="新郎父母" placeholder="如：张父 张母" />
        <van-field v-model="form.brideParents" label="新娘父母" placeholder="如：李父 李母" />
        <van-field v-model="form.witness" label="见证人" placeholder="如：双方长辈 / 媒人" />
        <van-field name="anonymous" label="匿名发布">
          <template #input>
            <van-switch v-model="form.anonymous" />
          </template>
        </van-field>
      </van-cell-group>
      <button class="bk-submit-btn" :disabled="!canSubmit" @click="onSubmit">生成订婚书</button>
    </section>

    <!-- Tab 4 · 我的订婚书 -->
    <section v-if="currentTab === 'mine'" class="bk-section">
      <div class="bk-section-title">
        <span class="bk-section-bar"></span>
        <h2>我的订婚书</h2>
      </div>
      <div v-if="myBooklets.length" class="bk-mine-list">
        <div v-for="b in myBooklets" :key="b.id" class="bk-mine-card">
          <div class="bk-mine-cover">{{ b.cover }}</div>
          <div class="bk-mine-content">
            <div class="bk-mine-title">{{ b.groomName }} ❤ {{ b.brideName }}</div>
            <div class="bk-mine-date">📅 {{ b.date }} · 📍 {{ b.city }}</div>
            <div class="bk-mine-actions">
              <button class="bk-mine-btn" @click="onViewBooklet(b)">查看</button>
              <button class="bk-mine-btn" @click="onShareBooklet(b)">分享</button>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="bk-empty">
        <div class="bk-empty-icon">📜</div>
        <div class="bk-empty-text">还没有订婚书</div>
        <button class="bk-empty-btn" @click="currentTab = 'create'">立即创建</button>
      </div>
    </section>

    <!-- 样式选择弹窗 -->
    <van-popup v-model:show="showStylePicker" position="bottom" round>
      <van-picker
        :columns="styleOptions"
        @confirm="onStyleConfirm"
        @cancel="showStylePicker = false"
      />
    </van-popup>

    <!-- 日期选择弹窗 -->
    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        v-model="datePickerValue"
        title="选择订婚日期"
        :min-date="new Date(2020, 0, 1)"
        :max-date="new Date(2030, 11, 31)"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>

    <!-- 订婚书预览弹窗 -->
    <van-popup v-model:show="showPreview" :style="{ width: '90%', maxWidth: '480px', borderRadius: '16px' }">
      <div class="bk-preview">
        <div class="bk-preview-header">
          <div class="bk-preview-emoji">💌</div>
          <h2>订婚书</h2>
          <div class="bk-preview-sub">终身之约 · 此心不移</div>
        </div>
        <div class="bk-preview-body">
          <p class="bk-preview-text">兹有</p>
          <p class="bk-preview-names">
            <span class="bk-preview-name">{{ previewBooklet.groomName || '新郎' }}</span>
            <span class="bk-preview-amp">与</span>
            <span class="bk-preview-name">{{ previewBooklet.brideName || '新娘' }}</span>
          </p>
          <p class="bk-preview-text">
            于 <b>{{ previewBooklet.engagementDate || '公元 2026 年 X 月 X 日' }}</b>
          </p>
          <p class="bk-preview-text">
            在 <b>{{ previewBooklet.locationCity || '某城' }}</b> 订婚
          </p>
          <div class="bk-preview-vow">
            <p class="bk-preview-vow-label">订婚誓言：</p>
            <p class="bk-preview-vow-content">{{ previewBooklet.vow || '（填写你的誓言）' }}</p>
          </div>
          <div class="bk-preview-parents">
            <p>新郎父母：{{ previewBooklet.groomParents || '——' }}</p>
            <p>新娘父母：{{ previewBooklet.brideParents || '——' }}</p>
            <p>见证人：{{ previewBooklet.witness || '——' }}</p>
          </div>
        </div>
        <div class="bk-preview-seal">
          <div class="bk-preview-seal-text">订婚之印</div>
          <div class="bk-preview-seal-sub">520.baby 喜盟 · {{ previewBooklet.date }}</div>
        </div>
        <button class="bk-preview-close" @click="showPreview = false">关闭</button>
      </div>
    </van-popup>

  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'

const router = useRouter()

function goBack() {
  if (window.history.length > 1) router.back()
  else router.replace('/')
}

function onShare() {
  showSuccessToast('订婚书链接已复制')
}

// ─── 4 大 tab ───
const tabs = [
  { key: 'traditional', emoji: '📜', label: '传统订婚书' },
  { key: 'modern',      emoji: '✨', label: '现代订婚书' },
  { key: 'create',      emoji: '✍️', label: '创建订婚书' },
  { key: 'mine',        emoji: '📚', label: '我的订婚书' },
]
const currentTab = ref('traditional')

// ─── 传统订婚书模板 ───
const traditionalTemplates = [
  { id: 1, cover: '🏛️', name: '明制订婚书', desc: '聘书 · 礼书 · 迎书 · 三书六礼完整还原', tag: '古韵汉风' },
  { id: 2, cover: '🎎', name: '宋制订婚书', desc: '典雅宋韵 · 风雅含蓄 · 文人气质', tag: '文雅古典' },
  { id: 3, cover: '🏮', name: '唐制订婚书', desc: '雍容大唐 · 牡丹凤凰 · 盛世繁华', tag: '盛世华美' },
]

// ─── 现代订婚书模板 ───
const modernTemplates = [
  { id: 1, cover: '🌹', name: '简约订婚书', desc: '极简白底 · 玫瑰印章 · 干净纯粹', tag: '极简现代' },
  { id: 2, cover: '🎀', name: '甜美订婚书', desc: '粉色调 · 蝴蝶结 · 少女心爆棚', tag: '甜美可爱' },
  { id: 3, cover: '🌙', name: '国潮订婚书', desc: '国潮风 · 山水意境 · 文化自信', tag: '国潮新韵' },
]

function onSelectTemplate(tpl) {
  form.style = tpl.name
  showSuccessToast(`已选模板：${tpl.name}`)
  currentTab.value = 'create'
}

// ─── 创建表单 ───
const styleOptions = [
  { text: '🏛️ 明制订婚书', value: '明制订婚书' },
  { text: '🎎 宋制订婚书', value: '宋制订婚书' },
  { text: '🏮 唐制订婚书', value: '唐制订婚书' },
  { text: '🌹 简约订婚书', value: '简约订婚书' },
  { text: '🎀 甜美订婚书', value: '甜美订婚书' },
  { text: '🌙 国潮订婚书', value: '国潮订婚书' },
]
const showStylePicker = ref(false)
const showDatePicker = ref(false)
const datePickerValue = ref(['2026', '08', '08'])

const form = reactive({
  style: '',
  groomName: '',
  brideName: '',
  engagementDate: '',
  locationCity: '',
  vow: '',
  groomParents: '',
  brideParents: '',
  witness: '',
  anonymous: false,
})

function onStyleConfirm({ selectedOptions }) {
  form.style = selectedOptions[0]?.text || ''
  showStylePicker.value = false
}

function onDateConfirm({ selectedValues }) {
  form.engagementDate = `公元 ${selectedValues[0]} 年 ${selectedValues[1]} 月 ${selectedValues[2]} 日`
  showDatePicker.value = false
}

const canSubmit = computed(() => {
  return form.groomName.trim() && form.brideName.trim() && form.engagementDate
})

function onSubmit() {
  if (!form.groomName || !form.brideName) { showToast('请填写双方姓名'); return }
  if (!form.engagementDate) { showToast('请选择订婚日期'); return }

  const booklet = {
    id: Date.now(),
    ...form,
    cover: ['💌', '🌹', '💖', '🎀', '✨'][Math.floor(Math.random() * 5)],
    date: new Date().toISOString().slice(0, 10),
  }

  const saved = JSON.parse(localStorage.getItem('my_booklets') || '[]')
  saved.unshift(booklet)
  localStorage.setItem('my_booklets', JSON.stringify(saved))

  myBooklets.value = saved

  previewBooklet.value = booklet
  showPreview.value = true
  showSuccessToast('订婚书生成成功 · 请预览查看')

  // 重置表单（保留 style）
  form.groomName = ''
  form.brideName = ''
  form.engagementDate = ''
  form.locationCity = ''
  form.vow = ''
  form.groomParents = ''
  form.brideParents = ''
  form.witness = ''
  form.anonymous = false
}

// ─── 我的订婚书 ───
const myBooklets = ref([])

function loadMyBooklets() {
  myBooklets.value = JSON.parse(localStorage.getItem('my_booklets') || '[]')
}

function onViewBooklet(b) {
  previewBooklet.value = b
  showPreview.value = true
}

function onShareBooklet(b) {
  showSuccessToast(`《${b.groomName} ❤ ${b.brideName}》订婚书链接已复制`)
}

// ─── 预览弹窗 ───
const showPreview = ref(false)
const previewBooklet = ref({})

// 加载我的订婚书
loadMyBooklets()
</script>

<style scoped>
.bk-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF8E1 0%, #FAFAFA 60%);
  padding-bottom: 40px;
  font-family: 'Noto Sans SC', -apple-system, sans-serif;
}

.bk-nav-share { font-size: 14px; color: #c2185b; cursor: pointer; }

/* ============ Hero ============ */
.bk-hero {
  position: relative;
  height: 320px;
  background: linear-gradient(135deg, #FFB997 0%, #F67280 50%, #C06C84 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-top: 46px;
}
.bk-hero-content { text-align: center; z-index: 2; }
.bk-hero-emoji { font-size: 64px; margin-bottom: 8px; }
.bk-hero-title {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 4px;
  margin-bottom: 8px;
}
.bk-hero-sub { font-size: 14px; opacity: 0.9; }
.bk-hero-tags {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}
.bk-hero-tag {
  padding: 4px 12px;
  background: rgba(255,255,255,0.25);
  border: 1px solid rgba(255,255,255,0.5);
  border-radius: 14px;
  font-size: 12px;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.bk-hero-deco {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}
.bk-deco-emoji {
  position: absolute;
  font-size: 32px;
  opacity: 0.4;
  animation: bkFloat 6s ease-in-out infinite;
}
.bk-deco-emoji:nth-child(1) { top: 20%; left: 10%; animation-delay: 0s; }
.bk-deco-emoji:nth-child(2) { top: 30%; right: 12%; animation-delay: 1s; }
.bk-deco-emoji:nth-child(3) { bottom: 25%; left: 15%; animation-delay: 2s; }
.bk-deco-emoji:nth-child(4) { bottom: 20%; right: 10%; animation-delay: 1.5s; }
.bk-deco-emoji:nth-child(5) { top: 15%; left: 50%; animation-delay: 0.5s; }
@keyframes bkFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

/* ============ Tabs ============ */
.bk-tabs {
  display: flex;
  background: #fff;
  padding: 8px 12px;
  gap: 6px;
  overflow-x: auto;
  border-bottom: 1px solid #f0e8e0;
  position: sticky;
  top: 46px;
  z-index: 10;
}
.bk-tabs { scrollbar-width: none; -ms-overflow-style: none; }
.bk-tabs::-webkit-scrollbar { display: none; }
.bk-tab-item {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 14px;
  background: transparent;
  border: none;
  border-radius: 18px;
  font-size: 13px;
  color: #888;
  cursor: pointer;
  white-space: nowrap;
}
.bk-tab-item.active {
  background: linear-gradient(135deg, #FFB997, #F67280);
  color: #fff;
  font-weight: 600;
}
.bk-tab-emoji { font-size: 14px; }

/* ============ Section 通用 ============ */
.bk-section {
  padding: 20px 16px;
  background: #fff;
  margin: 12px 0;
}
.bk-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.bk-section-bar {
  width: 4px;
  height: 18px;
  background: linear-gradient(180deg, #FFB997, #F67280);
  border-radius: 2px;
}
.bk-section-title h2 {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

/* ============ 模板卡片 ============ */
.bk-trad-intro {
  background: linear-gradient(135deg, #FFF5E8, #FFE0C0);
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 13px;
  color: #8B4513;
  line-height: 1.8;
  margin-bottom: 16px;
}

.bk-template-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.bk-template-card {
  background: linear-gradient(135deg, #FFF8F0, #FFE8DC);
  border-radius: 12px;
  padding: 20px 16px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.15s;
}
.bk-template-card:active { transform: scale(0.96); }
.bk-template-cover { font-size: 40px; margin-bottom: 8px; }
.bk-template-name { font-size: 16px; font-weight: 700; color: #333; margin-bottom: 4px; }
.bk-template-desc {
  font-size: 12px;
  color: #555;
  line-height: 1.4;
  margin-bottom: 8px;
}
.bk-template-tag {
  display: inline-block;
  padding: 2px 10px;
  background: rgba(246,114,128,0.15);
  color: #c2185b;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
}

/* ============ 创建表单 ============ */
.bk-form-tip {
  background: linear-gradient(135deg, #FFF5F8, #FFE8F0);
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 13px;
  color: #c2185b;
  margin-bottom: 16px;
}
.bk-form {
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 16px;
}
.bk-submit-btn {
  width: 100%;
  padding: 14px;
  border: none;
  background: linear-gradient(135deg, #FFB997, #F67280);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  border-radius: 24px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(246,114,128,0.3);
}
.bk-submit-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.bk-submit-btn:active:not(:disabled) { transform: scale(0.98); }

/* ============ 我的订婚书 ============ */
.bk-mine-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.bk-mine-card {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #FFF8F0, #FFE8DC);
  border-radius: 12px;
}
.bk-mine-cover {
  width: 70px;
  height: 70px;
  border-radius: 12px;
  background: linear-gradient(135deg, #FFB997, #F67280);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  flex-shrink: 0;
}
.bk-mine-content { flex: 1; min-width: 0; }
.bk-mine-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.bk-mine-date {
  font-size: 12px;
  color: #888;
  margin-bottom: 8px;
}
.bk-mine-actions { display: flex; gap: 8px; }
.bk-mine-btn {
  padding: 4px 12px;
  border: 1px solid #F67280;
  background: transparent;
  color: #F67280;
  border-radius: 14px;
  font-size: 12px;
  cursor: pointer;
}
.bk-mine-btn:active { background: rgba(246,114,128,0.1); }

.bk-empty {
  text-align: center;
  padding: 60px 20px;
}
.bk-empty-icon { font-size: 48px; opacity: 0.4; margin-bottom: 12px; }
.bk-empty-text { font-size: 14px; color: #888; margin-bottom: 16px; }
.bk-empty-btn {
  padding: 8px 24px;
  border: none;
  background: linear-gradient(135deg, #FFB997, #F67280);
  color: #fff;
  font-size: 14px;
  border-radius: 18px;
  cursor: pointer;
}

/* ============ 预览弹窗 ============ */
.bk-preview {
  background: #FFF8E7;
  padding: 32px 24px;
  border-radius: 16px;
  position: relative;
  border: 2px solid #c2185b;
  background-image:
    repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(194,24,91,0.03) 10px, rgba(194,24,91,0.03) 20px);
}
.bk-preview-header { text-align: center; margin-bottom: 24px; }
.bk-preview-emoji { font-size: 48px; margin-bottom: 8px; }
.bk-preview-header h2 {
  font-size: 24px;
  font-weight: 700;
  color: #c2185b;
  margin: 0 0 4px 0;
  font-family: 'STKaiti', 'KaiTi', serif;
}
.bk-preview-sub {
  font-size: 12px;
  color: #8B4513;
  letter-spacing: 2px;
}
.bk-preview-body {
  text-align: center;
  padding: 16px 0;
  border-top: 1px solid rgba(194,24,91,0.3);
  border-bottom: 1px solid rgba(194,24,91,0.3);
}
.bk-preview-text {
  font-size: 14px;
  color: #5A2B1A;
  margin: 8px 0;
  font-family: 'STKaiti', 'KaiTi', serif;
}
.bk-preview-names {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 16px 0;
}
.bk-preview-name {
  font-size: 22px;
  font-weight: 700;
  color: #c2185b;
  font-family: 'STKaiti', 'KaiTi', serif;
}
.bk-preview-amp {
  font-size: 16px;
  color: #8B4513;
  font-family: serif;
}
.bk-preview-vow {
  background: rgba(194,24,91,0.05);
  padding: 12px;
  border-radius: 8px;
  margin: 16px 0;
  text-align: left;
}
.bk-preview-vow-label {
  font-size: 13px;
  font-weight: 600;
  color: #c2185b;
  margin: 0 0 4px 0;
}
.bk-preview-vow-content {
  font-size: 13px;
  color: #5A2B1A;
  line-height: 1.6;
  font-family: 'STKaiti', 'KaiTi', serif;
}
.bk-preview-parents {
  font-size: 12px;
  color: #5A2B1A;
  line-height: 1.8;
  text-align: left;
  margin-top: 12px;
}
.bk-preview-seal {
  text-align: center;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px dashed rgba(194,24,91,0.3);
}
.bk-preview-seal-text {
  display: inline-block;
  padding: 8px 20px;
  border: 2px solid #c2185b;
  color: #c2185b;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 4px;
  font-family: 'STKaiti', 'KaiTi', serif;
  border-radius: 4px;
}
.bk-preview-seal-sub {
  font-size: 11px;
  color: #8B4513;
  margin-top: 8px;
}
.bk-preview-close {
  margin-top: 16px;
  width: 100%;
  padding: 10px;
  border: 1px solid #c2185b;
  background: transparent;
  color: #c2185b;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}
</style>