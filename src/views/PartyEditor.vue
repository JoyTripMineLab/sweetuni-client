<!--
  PartyEditor.vue · 通用聚会邀请函编辑器
  沐燊 7/9 14:28 PRD 第一阶段
  支持 5 个非婚嫁场景(military/school/business/casual/custom)
  修复 7/9 17:36 勾选不生效 bug(去掉 van-checkbox-group,改用纯 click toggle)
-->
<template>
  <div class="party-editor">
    <van-nav-bar
      :title="isEdit ? '编辑邀请函' : '发起聚会'"
      left-arrow @click-left="safeBack(router)"
    >
      <template #right>
        <span v-if="form.id && form.status === 'draft'" class="nav-draft">草稿</span>
      </template>
    </van-nav-bar>

    <!-- 场景徽章 -->
    <div v-if="scene" class="scene-banner" :style="{ background: scene.color }">
      <span class="scene-icon">{{ scene.icon }}</span>
      <span class="scene-label">{{ scene.label }}</span>
      <span class="scene-desc">{{ scene.description }}</span>
    </div>

    <div v-if="loading" class="loading-skel">
      <div v-for="i in 4" :key="i" class="skel-block"></div>
    </div>

    <van-form v-else @submit="onSubmit" class="editor-form">
      <van-cell-group inset title="基础信息">
        <van-field
          v-model="form.title"
          label="聚会主题"
          placeholder="如:1995 届战友 30 周年联谊"
          required
          :rules="[{ required: true, message: '请填写聚会主题' }]"
          maxlength="60"
        />
        <van-field
          v-model="form.host_name"
          label="主办方"
          placeholder="您的称呼"
          maxlength="20"
        />
        <van-field
          v-model="form.host_phone"
          label="联系电话"
          type="tel"
          placeholder="方便沟通的电话"
          maxlength="11"
          :rules="[{ pattern: /^$|^1[3-9]\d{9}$/, message: '请填写正确的手机号' }]"
        />
        <van-field
          v-model="form.address"
          label="举办地点"
          placeholder="详细地址(酒店/餐厅/户外...)"
          maxlength="120"
        />
      </van-cell-group>

      <van-cell-group inset title="时间安排">
        <van-field
          v-model="form.start_at"
          label="开始时间"
          type="datetime-local"
        />
        <van-field
          v-model="form.end_at"
          label="结束时间"
          type="datetime-local"
        />
      </van-cell-group>

      <van-cell-group inset title="聚会模式">
        <van-field name="is_cross_city" label="跨省大型聚会">
          <template #input>
            <van-switch v-model="form.is_cross_city" size="20" />
          </template>
        </van-field>
        <div class="mode-tip">
          <van-icon name="info-o" />
          <span>{{ form.is_cross_city ? '已开启:跨省模式将支持团购住宿/接送/纪念品邮寄' : '同城模式:当日往返,主推本地服务' }}</span>
        </div>
      </van-cell-group>

      <!-- 活动流程勾选(修复 7/9 17:36 勾选不生效 bug) -->
      <van-cell-group v-if="scene" inset title="活动流程(可勾选)">
        <!-- 预设环节:点击 cell 切换勾选状态 -->
        <van-cell
          v-for="item in scene.agenda"
          :key="item"
          clickable center
          :class="{ 'agenda-checked': form.agenda.includes(item) }"
          @click="toggleAgenda(item)"
        >
          <template #icon>
            <van-checkbox
              :model-value="form.agenda.includes(item)"
              @click.stop="toggleAgenda(item)"
              shape="square"
            />
          </template>
          <template #title>
            <span class="agenda-label">{{ item }}</span>
          </template>
          <template #right-icon>
            <van-icon
              v-if="form.agenda.includes(item)"
              name="success"
              color="#52c41a"
              size="16"
            />
          </template>
        </van-cell>

        <!-- 已添加的自定义环节(可点击移除) -->
        <van-cell
          v-for="item in customAgendaItems"
          :key="'c-' + item"
          clickable center
          class="agenda-checked"
          @click="removeCustomAgenda(item)"
        >
          <template #icon>
            <van-checkbox :model-value="true" shape="square" />
          </template>
          <template #title>
            <span class="agenda-label">{{ item }} <span class="custom-tag">自定义</span></span>
          </template>
          <template #right-icon>
            <van-icon name="cross" color="#999" size="14" />
          </template>
        </van-cell>

        <!-- 自定义添加行(脱离 van-cell,避免事件被吞) -->
        <div class="custom-add-row">
          <input
            v-model="customAgenda"
            placeholder="+ 添加自定义环节(如:抽奖环节)"
            class="custom-add-input"
            @keyup.enter="addCustomAgenda"
            maxlength="20"
          />
          <van-button
            size="small"
            type="primary"
            :disabled="!customAgenda.trim()"
            @click="addCustomAgenda"
            class="custom-add-btn"
          >添加</van-button>
        </div>
      </van-cell-group>

      <!-- 纪念册开关 -->
      <van-cell-group inset title="纪念册">
        <van-field name="needs_commemorative" label="是否制作">
          <template #input>
            <van-radio-group v-model="form.needs_commemorative" direction="horizontal">
              <van-radio name="none">暂不</van-radio>
              <van-radio name="ebook">仅电子</van-radio>
              <van-radio name="paper">仅纸质</van-radio>
              <van-radio name="both">双版本</van-radio>
            </van-radio-group>
          </template>
        </van-field>
        <div v-if="form.needs_commemorative !== 'none'" class="mode-tip">
          <van-icon name="clock-o" />
          <span>电子纪念册功能将在第 3 阶段上线 · 当前仅记录您的需求</span>
        </div>
      </van-cell-group>

      <van-cell-group inset title="参会须知">
        <van-field
          v-model="form.notes"
          type="textarea"
          rows="3"
          placeholder="着装要求 / 携带物品 / 注意事项..."
          maxlength="300"
          show-word-limit
        />
      </van-cell-group>

      <!-- 操作按钮 -->
      <div class="submit-bar">
        <van-button type="default" block @click="saveDraft" :loading="savingDraft">
          保存草稿
        </van-button>
        <van-button type="primary" block native-type="submit" :loading="publishing">
          {{ isEdit ? '保存并发布' : '立即发布' }}
        </van-button>
      </div>

      <!-- 发布成功后的分享面板(占位) -->
      <div v-if="publishedToken" class="share-panel">
        <div class="share-title">🎉 已发布!现在分享给朋友吧</div>
        <div class="share-token-row">
          <span class="share-token-label">分享链接</span>
          <span class="share-token-val">{{ shareUrl }}</span>
        </div>
        <div class="share-row">
          <van-button type="success" size="small" block @click="showToast('小程序卡片:二期上线')">
            微信小程序卡
          </van-button>
        </div>
        <div class="share-row">
          <van-button type="warning" size="small" block @click="showToast('海报生成:二期上线')">
            生成海报
          </van-button>
        </div>
        <div class="share-row">
          <van-button type="primary" size="small" block @click="copyInviteText">
            一键复制邀约文案
          </van-button>
        </div>
      </div>

      <p class="disclaimer">
        提交即表示同意平台服务条款。本平台仅提供聚会邀请工具，线下交易/印刷/邮寄等配套服务由第三方提供。
      </p>
    </van-form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'

import { safeBack } from '../utils/safeStorage'
const route = useRoute()
const router = useRouter()
const DRAFT_KEY = 'party_draft_v2'

const loading = ref(false)
const scenes = ref([])
const sceneCode = ref(route.query.scene || '')
const eventId = ref(route.params.id !== 'new' ? route.params.id : null)
const isEdit = computed(() => !!eventId.value || !!sceneCode.value)

const form = ref({
  id: null,
  scene: sceneCode.value,
  title: '',
  host_name: '',
  host_phone: '',
  start_at: '',
  end_at: '',
  address: '',
  is_cross_city: false,
  agenda: [],
  needs_commemorative: 'none',
  notes: '',
  status: 'draft'
})

const customAgenda = ref('')
const savingDraft = ref(false)
const publishing = ref(false)
const publishedToken = ref(null)
const shareUrl = computed(() => {
  if (!publishedToken.value) return ''
  return `https://520.baby/p/${form.value.id}?t=${publishedToken.value}`
})

const scene = computed(() => scenes.value.find(s => s.code === form.value.scene))

// 已添加的自定义环节(不在预设列表里的)
const customAgendaItems = computed(() => {
  if (!scene.value) return []
  return form.value.agenda.filter(a => !scene.value.agenda.includes(a))
})

// 自动草稿
function autoSaveDraft() {
  if (!form.value.title) return // 空表单不存
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      scene: form.value.scene, form: form.value, ts: Date.now()
    }))
  } catch (e) {}
}
function loadLocalDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return false
    const draft = JSON.parse(raw)
    if (draft.scene !== form.value.scene) return false
    if (Date.now() - draft.ts > 5 * 60 * 1000) return false
    Object.assign(form.value, draft.form)
    showToast({ message: '已恢复草稿', duration: 1500 })
    return true
  } catch (e) { return false }
}
function clearLocalDraft() {
  localStorage.removeItem(DRAFT_KEY)
}

async function loadScenes() {
  try {
    const res = await fetch('/api/party-events/scenes').then(r => r.json())
    if (res.code === 0) scenes.value = res.data.list
  } catch (e) { console.error(e) }
}

async function loadEvent() {
  if (!eventId.value) return
  loading.value = true
  try {
    const token = localStorage.getItem('user_token')
    const res = await fetch('/api/party-events/' + eventId.value, {
      headers: token ? { Authorization: 'Bearer ' + token } : {}
    }).then(r => r.json())
    if (res.code === 0) {
      Object.assign(form.value, res.data, {
        is_cross_city: !!res.data.is_cross_city,
        agenda: Array.isArray(res.data.agenda) ? res.data.agenda : []
      })
    } else {
      showToast(res.message || '加载失败')
    }
  } catch (e) {
    showToast('网络错误')
  } finally {
    loading.value = false
  }
}

function toggleAgenda(item) {
  const idx = form.value.agenda.indexOf(item)
  if (idx >= 0) form.value.agenda.splice(idx, 1)
  else form.value.agenda.push(item)
}

function addCustomAgenda() {
  const v = customAgenda.value.trim()
  if (!v) return
  if (form.value.agenda.includes(v)) {
    showToast('该环节已存在')
    return
  }
  form.value.agenda.push(v)
  customAgenda.value = ''
}

function removeCustomAgenda(item) {
  const idx = form.value.agenda.indexOf(item)
  if (idx >= 0) form.value.agenda.splice(idx, 1)
}

async function saveDraft() {
  if (!localStorage.getItem('user_token')) {
    showToast('请先登录')
    return
  }
  if (!form.value.title) {
    showToast('请填写聚会主题')
    return
  }
  savingDraft.value = true
  try {
    const token = localStorage.getItem('user_token')
    const payload = {
      scene: form.value.scene,
      title: form.value.title,
      host_name: form.value.host_name,
      host_phone: form.value.host_phone,
      start_at: form.value.start_at || null,
      end_at: form.value.end_at || null,
      address: form.value.address,
      is_cross_city: form.value.is_cross_city,
      agenda: form.value.agenda,
      needs_commemorative: form.value.needs_commemorative,
      notes: form.value.notes
    }
    let res
    if (form.value.id) {
      res = await fetch('/api/party-events/' + form.value.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(payload)
      }).then(r => r.json())
    } else {
      res = await fetch('/api/party-events/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(payload)
      }).then(r => r.json())
      if (res.code === 0) form.value.id = res.data.id
    }
    if (res.code === 0) {
      showSuccessToast({ message: '草稿已保存', duration: 1000 })
      clearLocalDraft()
    } else {
      showToast(res.message || '保存失败')
    }
  } catch (e) {
    showToast('网络错误')
  } finally {
    savingDraft.value = false
  }
}

async function onSubmit() {
  await saveDraft()
  if (!form.value.id) return
  publishing.value = true
  try {
    const token = localStorage.getItem('user_token')
    const res = await fetch('/api/party-events/' + form.value.id + '/publish', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token }
    }).then(r => r.json())
    if (res.code === 0) {
      publishedToken.value = res.data.share_token
      form.value.status = 'published'
      showSuccessToast({ message: '已发布!', duration: 1500 })
    } else {
      showToast(res.message || '发布失败')
    }
  } catch (e) {
    showToast('网络错误')
  } finally {
    publishing.value = false
  }
}

function copyInviteText() {
  const txt = `🎉 ${form.value.title}\n📅 ${form.value.start_at || '时间待定'}\n📍 ${form.value.address || '地点待定'}\n\n${form.value.notes || '诚邀您出席'}\n\n👉 查看邀请函:${shareUrl.value}`
  navigator.clipboard?.writeText(txt).then(() => {
    showSuccessToast({ message: '文案已复制', duration: 1500 })
  })
}

let draftTimer = null
onMounted(async () => {
  document.title = isEdit.value ? '发起聚会 · 520.baby' : '编辑邀请函 · 520.baby'
  await loadScenes()
  await loadEvent()
  if (!eventId.value && sceneCode.value) {
    loadLocalDraft()
  }
  draftTimer = setInterval(autoSaveDraft, 3000)
})
onUnmounted(() => {
  if (draftTimer) clearInterval(draftTimer)
})
</script>

<style scoped>
.party-editor { background: #faf7f5; min-height: 100vh; padding-bottom: 40px; }

.scene-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  color: #fff;
  font-size: 13px;
}
.scene-banner .scene-icon { font-size: 22px; }
.scene-banner .scene-label { font-weight: 700; font-size: 15px; }
.scene-banner .scene-desc { font-size: 11px; opacity: 0.9; margin-left: auto; text-align: right; max-width: 60%; }

.nav-draft {
  font-size: 11px;
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 8px;
  color: #fff;
}

.editor-form { padding-top: 12px; }

.mode-tip {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 8px 16px 12px;
  font-size: 12px;
  color: #888;
  background: #fff;
}
.mode-tip .van-icon { margin-top: 2px; flex-shrink: 0; }

/* 活动流程勾选(7/9 17:36 修复) */
.agenda-label {
  margin-left: 8px;
  font-size: 14px;
  color: #333;
}
.agenda-checked {
  background: #f0fff4 !important;
}
.agenda-checked .agenda-label {
  color: #389e0d;
  font-weight: 500;
}
.custom-tag {
  display: inline-block;
  font-size: 10px;
  padding: 1px 6px;
  background: #e6f7ff;
  color: #1890ff;
  border-radius: 6px;
  margin-left: 6px;
  vertical-align: middle;
}
.custom-add-row {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  align-items: center;
  background: #fff;
}
.custom-add-input {
  flex: 1;
  border: 1px solid #ebedf0;
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s;
}
.custom-add-input:focus { border-color: #e8477c; }
.custom-add-btn { flex-shrink: 0; }

.submit-bar {
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.share-panel {
  margin: 0 16px 16px;
  padding: 16px;
  background: linear-gradient(135deg, #fff8e1, #fff3e0);
  border-radius: 14px;
  border: 1px dashed #f5a623;
}
.share-title {
  font-size: 15px;
  font-weight: 700;
  color: #c8623a;
  margin-bottom: 10px;
}
.share-token-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  margin-bottom: 12px;
  padding: 8px 10px;
  background: #fff;
  border-radius: 8px;
}
.share-token-label { color: #999; flex-shrink: 0; }
.share-token-val { color: #c92a42; font-family: monospace; flex: 1; word-break: break-all; }
.share-row { margin-bottom: 8px; }
.share-row:last-child { margin-bottom: 0; }

.disclaimer {
  font-size: 11px;
  color: #bbb;
  text-align: center;
  padding: 0 20px;
  margin: 16px 0;
}

/* Skeleton */
.loading-skel { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.skel-block {
  height: 60px;
  border-radius: 8px;
  background: linear-gradient(90deg, #f2f2f2 25%, #e8e8e8 50%, #f2f2f2 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>