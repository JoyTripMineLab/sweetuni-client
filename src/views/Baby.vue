<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getJoyEvents } from '../api/joy.js'
import { getBabyExperts, getBabyTimeline, getBabyMerchants, postBabyConsultation } from '../api/baby.js'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
// 宝贝计划 · 备孕/育儿知识 · 阶段节点提醒

const STORAGE_KEY = 'baby_plan_v1'

const feedEvents = ref([])
async function fetchBabyFeed() {
  try {
    const res = await getJoyEvents({ joy_type: 'baby', sort: 'latest', limit: 20 })
    if (res.code === 0 && res.data.list) feedEvents.value = res.data.list
  } catch (e) { console.log('baby feed fetch failed:', e.message) }
}

const phases = ref([])

// 板块 7.4+7.5 增补 · 未央 2026-07-17 23:13
const activeMainTab = ref('plan')
const experts = ref([])
const babyMerchants = ref([])
const showConsultationPopup = ref(false)
const consultationTarget = ref(null)
const consultationForm = ref({ message: '', contact: '' })

async function fetchExperts() {
  try {
    const r = await getBabyExperts()
    if (r.code === 0) experts.value = r.data.list
  } catch (e) { console.warn('experts fetch fail:', e.message) }
}
async function fetchBabyMerchants() {
  try {
    const r = await getBabyMerchants()
    if (r.code === 0) babyMerchants.value = r.data.list
  } catch (e) { console.warn('baby merchants fetch fail:', e.message) }
}
function openConsultation(expert) {
  consultationTarget.value = expert
  consultationForm.value = { message: '', contact: '' }
  showConsultationPopup.value = true
}
async function submitConsultation() {
  if (!consultationTarget.value || !consultationForm.value.message) {
    showToast('请填写咨询内容'); return
  }
  try {
    await postBabyConsultation({
      expert_id: consultationTarget.value.id,
      message: consultationForm.value.message,
      contact: consultationForm.value.contact
    })
    showSuccessToast('已提交,专家会联系您')
    showConsultationPopup.value = false
  } catch (e) { showToast('提交失败') }
}

async function fetchFromApi() {
  try {
    const res = await getKnowledge('pregnancy')
    if (res.code === 0 && res.data.phases.length > 0) {
      const itemsByPhase = {}
      for (const it of res.data.items) {
        if (!itemsByPhase[it.phase_id]) itemsByPhase[it.phase_id] = { tips: [], checklist: [] }
        if (it.item_type === 'tip') itemsByPhase[it.phase_id].tips.push(it.content)
        else if (it.item_type === 'checklist') {
          itemsByPhase[it.phase_id].checklist.push({
            id: it.id, text: it.content, done: !!it.is_done
          })
        }
      }
      phases.value = res.data.phases.map(p => ({
        id: p.phase_no,
        icon: p.icon || '🌱', name: p.name, color: p.color || '#a8d8a8',
        desc: p.description, duration: p.duration,
        tips: itemsByPhase[p.id]?.tips || [],
        checklist: itemsByPhase[p.id]?.checklist || []
      }))
      return true
    }
  } catch (e) { console.log('baby knowledge fetch failed, fallback to local:', e.message) }
  return false
}

function load() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return
  const saved = JSON.parse(raw)
  // 合并 checklist 状态
  phases.value.forEach(p => {
    p.checklist.forEach(c => {
      if (saved[c.id] !== undefined) c.done = saved[c.id]
    })
  })
}

function save() {
  const data = {}
  phases.value.forEach(p => {
    p.checklist.forEach(c => {
      data[c.id] = c.done
    })
  })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function toggleCheck(c) {
  c.done = !c.done
  save()
}

const totalDone = computed(() => {
  let n = 0
  phases.value.forEach(p => p.checklist.forEach(c => { if (c.done) n++ }))
  return n
})

const totalItems = computed(() => {
  let n = 0
  phases.value.forEach(p => p.checklist.forEach(c => { n++ }))
  return n
})

const progress = computed(() => totalItems.value ? Math.round(totalDone.value / totalItems.value * 100) : 0)

// 当前阶段（默认第一个未全部完成的）
const activePhaseId = ref(1)
const activePhase = computed(() => phases.value.find(p => p.id === activePhaseId.value))

// 备孕小知识
const facts = ref([
  '精子生成需要 74 天，所以"今天备孕"其实是 2 个半月前的努力',
  '女性一生排出的卵子大约只有 400 个，所以排一颗少一颗',
  '孕期子宫会从 50g 长到 1100g，增大 22 倍',
  '新生儿能看清的距离只有 20-30cm，刚好是吃奶时看妈妈的距离',
  '婴儿 6 个月前不需要喝水，母乳和配方奶的水分足够了',
  '宝宝 1 岁前不能吃蜂蜜，可能有肉毒杆菌风险'
])

const seedMilestones = () => [
  { id: 'm1', date: '2026-07-15', title: '开始服用叶酸', icon: '💊' },
  { id: 'm2', date: '2026-08-10', title: '孕前检查 · 夫妻双方', icon: '🏥' },
  { id: 'm3', date: '2026-09-05', title: '排卵期预计 · 增加同房', icon: '🌸' },
  { id: 'm4', date: '2026-10-20', title: '早孕试纸复查', icon: '✨' }
]

const myMilestones = ref([])
function loadMilestones() {
  const raw = localStorage.getItem('baby_milestones')
  if (raw) myMilestones.value = JSON.parse(raw)
}
function saveMilestones() {
  localStorage.setItem('baby_milestones', JSON.stringify(myMilestones.value))
}

const showMilestoneAdd = ref(false)
const newMilestone = ref({ date: '', title: '' })

function addMilestone() {
  if (!newMilestone.value.date || !newMilestone.value.title) {
    showToast('请填写日期和事项')
    return
  }
  myMilestones.value.push({
    id: Date.now(),
    date: newMilestone.value.date,
    title: newMilestone.value.title,
    icon: '📅'
  })
  myMilestones.value.sort((a, b) => new Date(a.date) - new Date(b.date))
  saveMilestones()
  newMilestone.value = { date: '', title: '' }
  showMilestoneAdd.value = false
  showToast({ message: '已记在小本本上', duration: 1500 })
}

function delMilestone(m) {
  myMilestones.value = myMilestones.value.filter(x => x.id !== m.id)
  saveMilestones()
}

onMounted(async () => { const apiOk = await fetchFromApi(); if (!apiOk) load(); fetchBabyFeed(); fetchExperts(); fetchBabyMerchants()
  load()
  if (myMilestones.value.length === 0) {
    myMilestones.value = seedMilestones()
    saveMilestones()
  } else {
    loadMilestones()
  }
  document.title = '宝贝计划 · 甜蜜联盟'
})
</script>

<template>
  <div class="baby-page">
    <van-nav-bar title="宝贝计划" left-arrow @click-left="safeBack(router)" />

    <!-- 顶部进度 -->
    <!-- 顶部 banner · 板块 7 主题突出 -->
    <div class="baby-hero">
      <div class="baby-hero-content">
        <div class="baby-hero-emoji">👶</div>
        <div class="baby-hero-title">宝贝计划</div>
        <div class="baby-hero-sub">从备孕到 3 岁,一站式科学陪伴</div>
        <div class="baby-hero-tags">
          <span class="baby-hero-tag">🌱 备孕</span>
          <span class="baby-hero-tag">🤰 孕期</span>
          <span class="baby-hero-tag">👶 新生儿</span>
          <span class="baby-hero-tag">🧒 幼儿</span>
        </div>
      </div>
    </div>

    <!-- 板块 7 主 tab 切换 -->
    <div class="baby-main-tabs">
      <div class="baby-main-tab" :class="{active: activeMainTab === 'plan'}" @click="activeMainTab = 'plan'">📋 备孕计划</div>
      <div class="baby-main-tab" :class="{active: activeMainTab === 'experts'}" @click="activeMainTab = 'experts'">👩‍⚕️ 专家 ({{ experts.length }})</div>
      <div class="baby-main-tab" :class="{active: activeMainTab === 'merchants'}" @click="activeMainTab = 'merchants'">🏪 商家 ({{ babyMerchants.length }})</div>
    </div>

    <div v-if="activeMainTab === 'plan'">
    <div class="progress-card">
      <div class="progress-icon">🌱</div>
      <div class="progress-info">
        <div class="progress-title">准备好了 {{ progress }}%</div>
        <div class="progress-sub">{{ totalDone }} / {{ totalItems }} 项已完成</div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
      </div>
    </div>

    <!-- 阶段切换 -->
    <div class="phase-tabs">
      <div
        v-for="p in phases" :key="p.id"
        class="phase-tab"
        :class="{ active: activePhaseId === p.id }"
        @click="activePhaseId = p.id"
      >
        <div class="phase-icon">{{ p.icon }}</div>
        <div class="phase-name">{{ p.name }}</div>
      </div>
    </div>

    <!-- 当前阶段详情 -->
    <div v-if="activePhase" class="phase-detail">
      <div class="phase-header" :style="{ background: `linear-gradient(135deg, ${activePhase.color}40, ${activePhase.color}10)` }">
        <div class="phase-icon-big">{{ activePhase.icon }}</div>
        <div class="phase-title">
          <div class="phase-name-big">{{ activePhase.name }}</div>
          <div class="phase-duration">{{ activePhase.duration }}</div>
        </div>
      </div>
      <div class="phase-desc">{{ activePhase.desc }}</div>

      <div class="section-title">💡 本阶段须知</div>
      <div class="tips-list">
        <div v-for="(t, i) in activePhase.tips" :key="i" class="tip-row">
          <div class="tip-num">{{ i + 1 }}</div>
          <div class="tip-text">{{ t }}</div>
        </div>
      </div>

      <div class="section-title">✔️ 待办清单</div>
      <div class="checklist">
        <div
          v-for="c in activePhase.checklist" :key="c.id"
          class="check-row"
          :class="{ done: c.done }"
          @click="toggleCheck(c)"
        >
          <div class="check-box">{{ c.done ? '✅' : '⬜' }}</div>
          <div class="check-text">{{ c.text }}</div>
        </div>
      </div>
    </div>

    <!-- 我的节点 -->
    <div class="section-title-with-action">
      <span>📅 我的节点</span>
      <span class="add-btn" @click="showMilestoneAdd = true">+ 添加</span>
    </div>
    <div class="milestone-list">
      <div v-for="m in myMilestones" :key="m.id" class="milestone-row">
        <div class="ms-icon">{{ m.icon }}</div>
        <div class="ms-content">
          <div class="ms-date">{{ m.date }}</div>
          <div class="ms-title">{{ m.title }}</div>
        </div>
        <div class="ms-del" @click="delMilestone(m)">✕</div>
      </div>
    </div>

    <!-- 冷知识 -->
    <div class="section-title">🧠 冷知识 · 每日一条</div>
    <div class="facts-carousel">
      <div v-for="(f, i) in facts" :key="i" class="fact-card">
        <div class="fact-num">#{{ i + 1 }}</div>
        <div class="fact-text">{{ f }}</div>
      </div>
    </div>
  </div>

  <!-- 添加节点弹层 -->
  <van-popup v-model:show="showMilestoneAdd" position="bottom" round :style="{ maxHeight: '60vh' }">
    <div class="ms-popup">
      <div class="popup-header">
        <span class="cancel" @click="showMilestoneAdd = false">取消</span>
        <span class="title">添加节点</span>
        <span class="submit" @click="addMilestone">保存</span>
      </div>
      <van-cell-group inset>
        <van-field v-model="newMilestone.title" label="事项" placeholder="如：第一次产检" />
        <van-field v-model="newMilestone.date" label="日期" type="date" />
      </van-cell-group>
    </div>
  </van-popup>

    <div class="float-publish" @click="$router.push('/publish')">📝 我也要记录</div>

    </div>

    <!-- 板块 7.4 · 专家咨询 -->
    <div v-if="activeMainTab === 'experts'" class="baby-tab-pane experts-pane">
      <div v-if="experts.length === 0" class="empty-state">正在加载专家...</div>
      <div v-for="e in experts" :key="e.id" class="expert-card" @click="openConsultation(e)">
        <div class="expert-avatar">{{ e.name[0] }}</div>
        <div class="expert-info">
          <div class="expert-name">{{ e.name }}<span class="expert-price" v-if="e.price_per_session > 0">¥{{ e.price_per_session }}/次</span><span class="expert-price free" v-else>免费</span></div>
          <div class="expert-title">{{ e.title }}</div>
          <div class="expert-intro">{{ e.intro }}</div>
          <div class="expert-tags">
            <span v-for="(s, idx) in (e.specialties || '').split(',')" :key="idx" class="expert-tag">{{ s }}</span>
          </div>
        </div>
      </div>
      <van-popup v-model:show="showConsultationPopup" round position="bottom" :style="{ padding: '20px' }">
        <div v-if="consultationTarget" class="consult-popup">
          <div class="consult-title">咨询 {{ consultationTarget.name }}</div>
          <van-field v-model="consultationForm.message" type="textarea" rows="4" placeholder="请描述您的问题..." />
          <van-field v-model="consultationForm.contact" placeholder="微信号或手机号(选填)" />
          <div class="consult-actions">
            <van-button @click="showConsultationPopup = false">取消</van-button>
            <van-button type="primary" @click="submitConsultation">提交咨询</van-button>
          </div>
        </div>
      </van-popup>
    </div>

    <!-- 板块 7.5 · 母婴商家 -->
    <div v-if="activeMainTab === 'merchants'" class="baby-tab-pane">
      <div v-if="babyMerchants.length === 0" class="empty-state">暂未入驻母婴商家<br><span class="empty-hint">商家可在甜蜜集市 industry=beauty 入驻</span></div>
      <div v-for="m in babyMerchants" :key="m.id" class="baby-merchant-card" @click="$router.push('/market/' + (m.subdomain || m.id))">
        <div class="merchant-name">{{ m.brand_name }}</div>
        <div class="merchant-intro">{{ m.intro || '暂未填写' }}</div>
        <div class="merchant-meta">{{ m.industry }} · {{ m.contact_phone || '电话未公开' }}</div>
      </div>
    </div>

</template>

<style scoped>
.baby-page { background: linear-gradient(180deg, #e8f5e9 0%, #fafafa 100%); min-height: 100vh; padding-bottom: 40px; }

.progress-card {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #ffffff, #f1f8e9);
  margin: 16px;
  padding: 16px;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(168, 200, 168, 0.2);
}
.progress-icon { font-size: 40px; margin-right: 16px; }
.progress-info { flex: 1; }
.progress-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.progress-sub { font-size: 12px; color: #888; margin-bottom: 8px; }
.progress-bar {
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #a8d8a8, #66bb6a);
  transition: width 0.4s;
}

.phase-tabs {
  display: flex;
  padding: 0 16px;
  gap: 8px;
  overflow-x: auto;
}
.phase-tab {
  text-align: center;
  padding: 10px 12px;
  background: white;
  border-radius: 12px;
  flex: 1;
  min-width: 80px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;
}
.phase-tab.active { border-color: #66bb6a; transform: scale(1.04); }
.phase-icon { font-size: 28px; margin-bottom: 4px; }
.phase-name { font-size: 12px; color: #555; }
.phase-tab.active .phase-name { color: #66bb6a; font-weight: 600; }

.phase-detail { padding: 16px; }
.phase-header {
  display: flex;
  align-items: center;
  padding: 20px 16px;
  border-radius: 14px;
  margin-bottom: 12px;
}
.phase-icon-big { font-size: 56px; margin-right: 16px; }
.phase-name-big {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.phase-duration { font-size: 12px; color: #888; }

.phase-desc {
  font-size: 14px;
  color: #555;
  line-height: 1.7;
  background: white;
  padding: 14px;
  border-radius: 10px;
  border-left: 3px solid #66bb6a;
  margin-bottom: 12px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  padding: 20px 16px 12px;
}
.section-title-with-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 16px 12px;
  font-size: 15px;
  font-weight: 600;
  color: #333;
}
.add-btn {
  font-size: 13px;
  color: #66bb6a;
  background: #e8f5e9;
  padding: 4px 12px;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 500;
}

.tips-list { padding: 0 16px; }
.tip-row {
  display: flex;
  align-items: flex-start;
  background: white;
  padding: 12px 14px;
  margin-bottom: 8px;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.tip-num {
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #a8d8a8, #66bb6a);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  margin-right: 12px;
  flex-shrink: 0;
}
.tip-text { font-size: 14px; color: #333; line-height: 1.6; }

.checklist { padding: 0 16px; }
.check-row {
  display: flex;
  align-items: center;
  background: white;
  padding: 14px;
  margin-bottom: 8px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}
.check-row.done { background: #f1f8e9; }
.check-box { font-size: 20px; margin-right: 12px; }
.check-text {
  font-size: 14px;
  color: #333;
  flex: 1;
}
.check-row.done .check-text { text-decoration: line-through; color: #999; }

.milestone-list { padding: 0 16px; }
.milestone-row {
  display: flex;
  align-items: center;
  background: white;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 10px;
}
.ms-icon { font-size: 28px; margin-right: 12px; }
.ms-content { flex: 1; }
.ms-date { font-size: 12px; color: #888; }
.ms-title { font-size: 14px; color: #333; margin-top: 2px; }
.ms-del {
  color: #ccc;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 16px;
}

.facts-carousel {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 16px 16px;
}
.fact-card {
  flex-shrink: 0;
  width: 260px;
  background: white;
  padding: 16px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  border-left: 3px solid #ffa726;
}
.fact-num {
  font-size: 11px;
  color: #ffa726;
  font-weight: 600;
  margin-bottom: 6px;
}
.fact-text {
  font-size: 13px;
  color: #555;
  line-height: 1.6;
}

.ms-popup { background: white; padding-bottom: 20px; }
.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f5f5f5;
}
.cancel, .submit { font-size: 14px; color: #666; cursor: pointer; }
.submit { color: #66bb6a; font-weight: 600; }
.title { font-size: 15px; font-weight: 600; color: #333; }
</style>
