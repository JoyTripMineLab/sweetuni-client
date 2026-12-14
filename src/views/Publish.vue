<!-- 喜事发布页（沐燊 5:18-5:24-5:36 立 · 6/18 07:39 落地） -->
<!-- 大小喜事皆可记录 · 0 防控 · 统一激励 +1 喜糖 -->
<template>
  <div class="publish-page">
    <van-nav-bar title="发布喜事" left-arrow @click-left="safeBack(router)" />
    <div class="publish-hero">
      <div class="hero-icon">囍</div>
      <div class="hero-title">记录你生命中的喜事</div>
      <div class="hero-sub">大小喜事皆可记录 · 发布即得 +1 喜糖</div>
    </div>

    <van-cell-group inset>
      <van-field
        v-model="form.title"
        label="标题"
        placeholder="一句话描述你的喜事"
        maxlength="60"
        show-word-limit
        required
      />
      <van-field
        v-model="form.content"
        label="正文"
        type="textarea"
        placeholder="详细说说你的喜事..."
        rows="5"
        autosize
        maxlength="500"
        show-word-limit
      />
      <van-field name="joy_type" label="喜事类型">
        <template #input>
          <van-dropdown-menu>
            <van-dropdown-item v-model="form.joy_type" :options="typeOptions" />
          </van-dropdown-menu>
        </template>
      </van-field>
      <van-field
        v-model="form.location_city"
        label="城市"
        placeholder="如：南阳"
      />
      <van-field
        v-model="form.joy_time"
        label="喜事时间"
        placeholder="喜事发生时间"
        readonly
        is-link
        @click="showDatePicker = true"
      />
    </van-cell-group>

    <van-cell-group inset>
      <van-field name="anonymous" label="匿名发布">
        <template #input>
          <van-switch v-model="form.anonymous" />
        </template>
      </van-field>
    </van-cell-group>

    <div class="publish-tip">
      <van-icon name="info-o" />
      <span>喜事即信仰，每一份喜事都值得被记录</span>
    </div>

    <div class="publish-action">
      <van-button
        type="primary"
        block
        round
        :loading="loading"
        :disabled="!form.title || !form.joy_type"
        @click="onSubmit"
      >
        发布喜事（+1 喜糖）
      </van-button>
    </div>

    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        v-model="datePickerValue"
        title="选择喜事时间"
        :min-date="new Date(2020, 0, 1)"
        :max-date="new Date()"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'
import { publishJoyEvent, getUserMe, JOY_TYPES } from '../api/joy.js'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
const loading = ref(false)
const showDatePicker = ref(false)
const datePickerValue = ref([])

const form = reactive({
  title: '',
  content: '',
  joy_type: 'wedding',
  location_city: '',
  joy_time: '',
  anonymous: false
})

const typeOptions = computed(() =>
  JOY_TYPES.map(t => ({ text: t.label, value: t.value }))
)

const formatDate = (arr) => {
  if (!arr || arr.length < 3) return ''
  return `${arr[0]}-${String(arr[1]).padStart(2, '0')}-${String(arr[2]).padStart(2, '0')}`
}

const onDateConfirm = ({ selectedValues }) => {
  form.joy_time = formatDate(selectedValues)
  showDatePicker.value = false
}

const onSubmit = async () => {
  if (!form.title) {
    showToast('请输入喜事标题')
    return
  }
  if (!form.joy_type) {
    showToast('请选择喜事类型')
    return
  }
  loading.value = true
  try {
    // 验证登录态
    const me = await getUserMe()
    if (!me || !me.id) {
      showToast('请先登录')
      router.push('/login')
      return
    }
    const res = await publishJoyEvent({
      joy_type: form.joy_type,
      title: form.title,
      content: form.content,
      location_city: form.location_city || null,
      joy_time: form.joy_time || null
    })
    if (res.code === 0) {
      showSuccessToast(`喜事已发布！+${res.data.joycoin_earned} 喜糖`)
      setTimeout(() => router.push(`/feed/${res.data.id}`), 800)
    } else {
      showToast(res.message || '发布失败')
    }
  } catch (err) {
    showToast(err.response?.data?.message || '发布失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.publish-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fff7f3 0%, #fff 30%);
}
.publish-hero {
  padding: 32px 24px 24px;
  text-align: center;
}
.hero-icon {
  font-size: 64px;
  color: #c8344a;
  line-height: 1;
  margin-bottom: 12px;
  text-shadow: 0 2px 0 #8a1538;
}
.hero-title {
  font-size: 22px;
  font-weight: 600;
  color: #3b1f2a;
  margin-bottom: 6px;
}
.hero-sub {
  font-size: 13px;
  color: #9a7a85;
}
.publish-tip {
  margin: 24px;
  padding: 12px 16px;
  background: rgba(200, 52, 74, 0.06);
  border-radius: 10px;
  font-size: 13px;
  color: #6b4a55;
  display: flex;
  align-items: center;
  gap: 8px;
}
.publish-action {
  padding: 16px 24px 32px;
}
</style>
