<template>
  <div class="invitation-page">
    <!-- 顶部导航 -->
    <div class="inv-nav">
      <van-icon name="arrow-left" @click="safeBack(router)" />
      <span>电子喜帖</span>
      <span class="nav-right"></span>
    </div>

    <!-- 未央 2026-12-04 · 从模板推荐页带入的已选模板（一期展示+留存，二期深度接入编辑器） -->
    <div v-if="selectedTpl" class="picked-tpl">
      <img :src="selectedTpl.cover_url || selectedTpl.mobile_thumb" :alt="selectedTpl.title" />
      <div class="picked-info">
        <div class="picked-name van-ellipsis">{{ selectedTpl.title }}</div>
        <div class="picked-sub">已选模板 · 内容编辑完成后按此模板生成</div>
      </div>
      <span class="picked-tag" :class="{ co: selectedTpl.is_co_created }">
        {{ selectedTpl.is_co_created ? '共创' : (Number(selectedTpl.price) === 0 ? '免费' : '会员') }}
      </span>
    </div>

    <!-- Step指示器 -->
    <div class="step-indicator">
      <div class="step-dot" :class="{ active: step >= 1 }">1</div>
      <div class="step-line" :class="{ active: step >= 2 }"></div>
      <div class="step-dot" :class="{ active: step >= 2 }">2</div>
      <div class="step-line" :class="{ active: step >= 3 }"></div>
      <div class="step-dot" :class="{ active: step >= 3 }">3</div>
    </div>

    <!-- Step1: 选择形制 + 身份 + 对象 -->
    <div v-if="step === 1" class="step-panel">
      <div class="step-title">请选择请柬形制</div>
      <div class="type-grid">
        <div class="type-card" :class="{ selected: form.type === 'ming' }" @click="form.type = 'ming'">
          <div class="type-icon">📜</div>
          <div class="type-name">明制</div>
          <div class="type-desc">规整典雅 · 民间通用</div>
        </div>
        <div class="type-card" :class="{ selected: form.type === 'han' }" @click="form.type = 'han'">
          <div class="type-icon">🏺</div>
          <div class="type-name">汉制</div>
          <div class="type-desc">古朴庄重 · 源于周礼</div>
          <div class="type-badge">后续上线</div>
        </div>
      </div>

      <div class="step-title" style="margin-top:24px">请选择发帖人身份</div>
      <div class="option-list">
        <div v-for="opt in senderOptions" :key="opt.value"
          class="option-item" :class="{ selected: form.sender === opt.value }"
          @click="form.sender = opt.value">
          <span>{{ opt.label }}</span>
          <van-icon v-if="form.sender === opt.value" name="success" />
        </div>
      </div>

      <div class="step-title" style="margin-top:24px">请选择收帖对象</div>
      <div class="option-list">
        <div v-for="opt in recipientOptions" :key="opt.value"
          class="option-item" :class="{ selected: form.recipient === opt.value }"
          @click="form.recipient = opt.value">
          <span>{{ opt.label }}</span>
          <van-icon v-if="form.recipient === opt.value" name="success" />
        </div>
      </div>

      <div class="next-btn-wrap">
        <van-button type="primary" block color="#c92a42" :disabled="!form.type || !form.sender || !form.recipient" @click="step = 2">
          下一步：填写信息
        </van-button>
      </div>
    </div>

    <!-- Step2: 填写信息 -->
    <div v-if="step === 2" class="step-panel">
      <div class="step-title">填写新人信息</div>
      <van-form @submit="onStep2Submit">
        <van-cell-group inset>
          <van-field v-model="form.groom" label="新郎姓名" placeholder="请输入新郎姓名" required />
          <van-field v-model="form.bride" label="新娘姓名" placeholder="请输入新娘姓名" required />
          <van-field v-model="form.dateLunar" label="农历日期" placeholder="例：甲辰年五月初二" required />
          <van-field v-model="form.dateSolar" label="公历日期" placeholder="例：2025年6月8日" required />
          <van-field v-model="form.auspiciousTime" label="吉时" placeholder="例：午时 / 11:00" required />
          <van-field v-model="form.venue" label="婚宴地点" placeholder="例：南阳市卧龙路568号" required />
          <van-field v-model="form.venueName" label="酒店名称" placeholder="（选填）例：南阳宾馆贵宾楼" />
          <van-field v-model="form.hostName" label="主婚人" placeholder="（选填）" />
          <van-field v-model="form.matchmaker" label="媒人/冰人" placeholder="（选填）" />
          <van-field v-model="form.phone" label="联系电话" placeholder="（选填）" type="tel" />
          <van-field v-model="form.customMessage" label="自定义寄语" placeholder="（选填，会置于文末）" />
        </van-cell-group>

        <!-- 附加谦辞 -->
        <div class="humble-zone">
          <div class="humble-title">附加谦辞（选填）</div>
          <van-checkbox-group v-model="form.humblePhrases">
            <van-checkbox name="恕不另柬" shape="square" style="margin-bottom:8px">恕不另柬</van-checkbox>
            <van-checkbox name="薄酌粗肴" shape="square" style="margin-bottom:8px">薄酌粗肴</van-checkbox>
            <van-checkbox name="敬谢厚谊" shape="square" style="margin-bottom:8px">敬谢厚谊</van-checkbox>
          </van-checkbox-group>
        </div>

        <!-- 照片上传 -->
        <div class="photo-upload-area">
          <div class="photo-upload-title">上传新人照片（最多2张）</div>
          <van-uploader :max-count="2" v-model="form.photos" :after-read="afterPhotoRead" />
        </div>

        <div style="padding: 16px">
          <van-button type="primary" block color="#c92a42" native-type="submit">生成喜帖</van-button>
        </div>
      </van-form>
    </div>

    <!-- 写喜帖小贴士 - 未央 2026-07-06 加 (所有 step 都能看到) -->
    <div v-if="inviteTips.length" class="invite-tips">
      <div class="invite-tips-title">📮 写喜帖小贴士</div>
      <div v-for="t in inviteTips" :key="t.id" class="invite-tip-item">
        <span class="invite-tip-tag">{{ t.item_type === 'tip' ? '贴士' : '须知' }}</span>
        <span class="invite-tip-text">{{ t.content }}</span>
      </div>
    </div>

    <!-- Step3: 预览 + 分享 -->
    <div v-if="step === 3" class="step-panel">
      <div class="step-title">喜帖预览</div>
      <div class="card-preview">
        <div class="invitation-card" :class="form.type">
          <div class="card-inner">
            <div class="card-top">
              <div class="card-head">{{ currentText.head }}</div>
              <div class="card-body-text">{{ currentText.body }}</div>
            </div>
            <div class="card-couple">
              <div class="card-names">{{ form.groom }}　{{ form.bride }}</div>
            </div>
            <div class="card-details">
              <div class="card-row">农历：{{ form.dateLunar }}</div>
              <div class="card-row">公历：{{ form.dateSolar }}</div>
              <div class="card-row">吉时：{{ form.auspiciousTime }}</div>
              <div class="card-row">席设：{{ form.venue }}</div>
              <div v-if="form.venueName" class="card-row">{{ form.venueName }}</div>
            </div>
            <div v-if="form.photos.length" class="card-gallery">
              <img v-for="(p, i) in form.photos" :key="i" :src="p.content" alt="婚礼照片" />
            </div>
            <div class="card-footer-text">{{ currentText.footer }}</div>
            <div v-if="form.customMessage" class="card-custom-msg">{{ form.customMessage }}</div>
            <div v-if="form.humblePhrases.length" class="card-humble">{{ form.humblePhrases.join('，') }}</div>
          </div>
          <!-- 底部平台露出 -->
          <div class="card-brand">
            <img :src="logoImg" class="brand-logo" alt="520.baby" />
            <div class="brand-name">南阳喜事文化甜蜜经济产业联盟</div>
            <div class="brand-guidance">南阳汉文化研究中心 文化指导</div>
            <div class="brand-id">NY520{{ invitationSerial }}</div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-btns">
        <van-button type="default" plain block color="#c92a42" @click="generatePoster">生成海报</van-button>
        <van-button type="primary" block color="#c92a42" @click="openShare">发布 · 分享喜帖</van-button>
        <van-button plain block @click="step = 2">返回修改</van-button>
      </div>
    </div>

    <!-- 发布 → 分发面板（微信 / 短信推送 / 复制链接） -->
    <InvitationShareSheet
      v-model:show="showShare"
      :title="shareTitle"
      :template-id="selectedTpl ? selectedTpl.id : null"
      :cover-url="selectedTpl ? (selectedTpl.cover_url || selectedTpl.mobile_thumb || '') : ''"
      :payload="form"
    />
  </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { ref, computed, onMounted } from 'vue'
import { showToast, showLoadingToast, closeToast } from 'vant'
import api, { unwrapData } from '../api'

import logoImg from '@/assets/520_logo.jpg'

import { safeBack } from '../utils/safeStorage'
import InvitationShareSheet from '../components/InvitationShareSheet.vue'
// 2026-07-12 未央修·补 router 声明(safeBack(router) 需要)
// 2026-07-06 未央 · “写喜帖小贴士”接 /api/knowledge?category=invitation
const inviteTips = ref([])
const router = useRouter()
const route = useRoute()
const selectedTpl = ref(null)
async function loadSelectedTemplate() {
  const tplId = route.query.template_id
  if (!tplId) return
  try {
    const res = await api.get(`/invitations/templates/${tplId}`)
    if (res.code === 0) selectedTpl.value = res.data
  } catch { /* 模板信息缺失不阻塞编辑 */ }
}
async function fetchInviteTips() {
  try {
    const data = await unwrapData(api.get('/knowledge', { params: { category: 'invitation' } }))
    const all = data?.items || []
    inviteTips.value = all.filter(it => it.item_type === 'tip' || it.item_type === 'spec').slice(0, 3)
  } catch (e) {
    console.log('invitation tips fetch failed:', e.message)
  }
}

const step = ref(1)
const invitationSerial = ref('')

// ── 18套礼制文案库 ──────────────────────────────────────────
const textVariants = {
  ming: {
    'parent-elder': { head: '谨詹吉日，为小儿完婚，缔结佳偶', body: '恭请尊长台驾贲临，共襄喜典', footer: '×× 夫妇 率全家 顿首 敬启' },
    'parent-peer': { head: '今为小儿迎娶，谨备喜筵相候', body: '恭请阖府大驾光临', footer: '×× 率全家 敬邀' },
    'parent-young': { head: '良辰吉日，小儿新婚，特设喜酌', body: '敬邀各位好友莅临欢聚', footer: '×× 谨邀' },
    'self-elder':  { head: '佳偶天成，今行成婚大礼', body: '恭请尊长莅临指教，共证婚典', footer: '×× ×× 双双叩拜 敬邀' },
    'self-peer':   { head: '良缘已定，喜结连理，敬备喜筵', body: '恭请亲友阖家光临', footer: '×× ×× 同拜 谨邀' },
    'self-young':  { head: '吉日成婚，幸得相知相伴', body: '诚邀诸位好友前来相聚', footer: '×× ×× 同敬' },
    'proxy-elder': { head: '谨代晚辈卜吉完婚，敬具柬奉邀', body: '伏望尊长拨冗莅临', footer: '×× 谨代 顿首 拜' },
    'proxy-peer':  { head: '代晚辈举行婚礼，薄设喜筵', body: '恭请阖府光临', footer: '×× 谨代 敬邀' },
    'proxy-young': { head: '代为晚辈恭告婚期，聊备小酌', body: '诚邀诸位友人赴会', footer: '×× 谨代 拜请' }
  },
  han: {
    'parent-elder': { head: '谨奉吉时，为犬子与淑女行合卺嘉礼', body: '恭请尊长拨冗贲临，共贺良缘', footer: '××（父名） 率全家 顿首 敬上' },
    'parent-peer': { head: '谨择良辰，小儿新婚之喜，特设喜筵', body: '恭请阖府光临，同叙情谊', footer: '×× 率男 顿首 谨邀' },
    'parent-young': { head: '吉日已定，为小儿缔结百年之好', body: '敬邀诸位良友，欢聚一堂', footer: '×× 顿首 拜请' },
    'self-elder':  { head: '伏以天作良缘，晚辈谨行成婚之礼', body: '恭请尊长莅临，见证嘉礼', footer: '新郎×× 新娘×× 谨叩 敬邀' },
    'self-peer':   { head: '良缘永缔，今结秦晋之好', body: '恭请亲友阖家移步赴宴', footer: '新郎×× 新娘×× 同拜' },
    'self-young':  { head: '良辰缔约，你我相知，今成佳偶', body: '诚邀诸位挚友，共赴喜宴', footer: '新郎×× 新娘×× 同敬' },
    'proxy-elder': { head: '谨代晚辈具柬，恭告新婚嘉礼', body: '敬祈尊驾惠临，以光蓬荜', footer: '××（代发人） 顿首 拜请' },
    'proxy-peer':  { head: '代晚辈择吉成婚，薄设喜筵', body: '恭请阖府莅临欢聚', footer: '×× 谨代 顿首 邀' },
    'proxy-young': { head: '代晚辈恭告婚期，聊备喜酌', body: '诚邀诸位友人前来相聚', footer: '×× 谨代 拜请' }
  }
}

const senderOptions = [
  { label: '父母主发（家族长辈主婚）', value: 'parent' },
  { label: '新人自发（自主发帖）', value: 'self' },
  { label: '尊长代发（祖辈/兄长等代为发帖）', value: 'proxy' }
]

const recipientOptions = [
  { label: '长辈 / 尊亲（祖辈、师长、父辈亲友）', value: 'elder' },
  { label: '平辈亲友（同辈亲戚、老友、邻里）', value: 'peer' },
  { label: '同辈友人（同事、同学、年轻好友）', value: 'young' }
]

// ── 表单数据 ────────────────────────────────────────────────
const form = ref({
  type: 'ming',
  sender: '',
  recipient: '',
  groom: '',
  bride: '',
  dateLunar: '',
  dateSolar: '',
  auspiciousTime: '',
  venue: '',
  venueName: '',
  hostName: '',
  matchmaker: '',
  phone: '',
  customMessage: '',
  humblePhrases: [],
  photos: []
})

const currentText = computed(() => {
  if (!form.value.sender || !form.value.recipient) return {}
  const key = `${form.value.sender}-${form.value.recipient}`
  return textVariants[form.value.type]?.[key] || {}
})

// ── 照片读取 ────────────────────────────────────────────────
const afterPhotoRead = (file) => {
  file.status = 'uploading'
  setTimeout(() => { file.status = 'done' }, 500)
}

// ── Step2 提交 ──────────────────────────────────────────────
const onStep2Submit = async () => {
  if (!form.value.groom || !form.value.bride || !form.value.dateLunar || !form.value.dateSolar || !form.value.auspiciousTime || !form.value.venue) {
    showToast('请填写完整信息')
    return
  }
  showLoadingToast({ message: '生成中...', forbidClick: true })
  await new Promise(r => setTimeout(r, 800))
  // 生成唯一编号
  invitationSerial.value = Date.now().toString().slice(-8)
  closeToast()
  step.value = 3
}

// ── 发布 · 分发面板（沐燊 2026-12-04 需求 5）─────────────────
// 唤起分享面板：微信官方分享 / 手机号短信推送 / 复制链接
// 成品喜帖只发给指定宾客，不进公共瀑布流，记录落 invitation_sends
const showShare = ref(false)
const shareTitle = computed(() => {
  const f = form.value || {}
  const names = [f.groom, f.bride].filter(Boolean).join(' & ')
  return names ? names + ' 的喜帖' : '我的喜帖'
})
function openShare() {
  showShare.value = true
}
const shareToWechat = () => { showShare.value = true }

// ── 生成海报 ───────────────────────────────────────────────
const generatePoster = () => {
  showToast('海报生成功能开发中，可先截图分享')
}

onMounted(() => {
  fetchInviteTips()
  loadSelectedTemplate()
})
</script>

<style scoped>
.invitation-page {
  min-height: 100vh;
  background: #faf7f5;
  padding-bottom: 20px;
}
.inv-nav {
  display: flex; align-items: center; justify-content: space-between;
  height: 48px; padding: 0 16px;
  background: #fff; border-bottom: 1px solid #f0e8e5;
  font-size: 15px; font-weight: 600; color: #333;
  position: sticky; top: 0; z-index: 100;
}
/* 已选模板条（模板推荐页带入） */
.picked-tpl {
  display: flex; align-items: center; gap: 10px;
  margin: 10px 12px 0; padding: 8px 10px;
  background: #fff; border-radius: 10px; border: 1px solid #f6e4ea;
}
.picked-tpl img { width: 40px; height: 56px; object-fit: cover; border-radius: 6px; flex: 0 0 auto; }
.picked-info { flex: 1; min-width: 0; }
.picked-name { font-size: 13px; font-weight: 600; color: #333; }
.picked-sub { font-size: 10px; color: #a89a96; margin-top: 2px; }
.picked-tag {
  flex: 0 0 auto; font-size: 10px; color: #fff;
  background: linear-gradient(135deg, #f5a623, #e8477c);
  padding: 2px 8px; border-radius: 8px;
}
.picked-tag.co { background: linear-gradient(135deg, #7b5cff, #e8477c);
}
.inv-nav .van-icon { font-size: 18px; }
.nav-right { width: 18px; }

/* Step指示器 */
.step-indicator {
  display: flex; align-items: center; justify-content: center;
  padding: 16px; gap: 0; background: #fff;
}
.step-dot {
  width: 24px; height: 24px; border-radius: 50%;
  background: #eee; color: #999; font-size: 12px;
  display: flex; align-items: center; justify-content: center;
}
.step-dot.active { background: #c92a42; color: #fff; }
.step-line { width: 60px; height: 2px; background: #eee; }
.step-line.active { background: #c92a42; }

/* Step面板 */
.step-panel { padding: 16px; }
.step-title { font-size: 14px; font-weight: 700; color: #333; margin-bottom: 12px; }

/* 形制选择 */
.type-grid { display: flex; gap: 12px; }
.type-card {
  flex: 1; padding: 16px 12px; border-radius: 12px;
  background: #fff; border: 2px solid #f0e8e5;
  text-align: center; position: relative; cursor: pointer;
  transition: all 0.2s;
}
.type-card.selected { border-color: #c92a42; background: #fff5f7; }
.type-badge {
  position: absolute; top: 8px; right: 8px;
  background: #f5a623; color: #fff; font-size: 10px; padding: 2px 6px; border-radius: 8px;
}
.type-icon { font-size: 32px; margin-bottom: 8px; }
.type-name { font-size: 14px; font-weight: 700; color: #333; margin-bottom: 4px; }
.type-desc { font-size: 11px; color: #999; }
.next-btn-wrap { margin-top: 24px; }

/* 选项列表 */
.option-list { background: #fff; border-radius: 12px; overflow: hidden; }
.option-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 16px; border-bottom: 1px solid #f5f0ee;
  font-size: 13px; color: #333; cursor: pointer;
}
.option-item:last-child { border-bottom: none; }
.option-item.selected { color: #c92a42; }
.option-item .van-icon { color: #c92a42; }

/* 谦辞区 */
.humble-zone { padding: 12px 16px; }
.humble-title { font-size: 12px; color: #666; margin-bottom: 8px; }

/* 照片上传 */
.photo-upload-area { padding: 12px 16px; }
.photo-upload-title { font-size: 12px; color: #666; margin-bottom: 8px; }

/* Step3 预览 */
.card-preview { padding: 8px 0; }
.invitation-card {
  background: #1a1a1a; border-radius: 16px; overflow: hidden;
  padding: 28px 20px; position: relative;
}
.invitation-card.ming { background: linear-gradient(160deg, #1a1a1a, #2d1f1f); }
.invitation-card.han { background: linear-gradient(160deg, #1a1a1a, #1f2d1f); }

.card-inner { color: #f5d060; }
.card-top { margin-bottom: 20px; }
.card-head { font-size: 13px; line-height: 1.8; margin-bottom: 8px; }
.card-body-text { font-size: 12px; color: #d4a050; line-height: 1.6; }
.card-couple { text-align: center; margin: 16px 0; }
.card-names { font-size: 20px; font-weight: 700; color: #f5d060; letter-spacing: 4px; }
.card-details { text-align: center; margin: 12px 0; }
.card-row { font-size: 12px; color: #d4a050; line-height: 1.8; }
.card-gallery { display: flex; gap: 8px; justify-content: center; margin: 16px 0; }
.card-gallery img { width: 80px; height: 80px; border-radius: 8px; object-fit: cover; }
.card-footer-text { text-align: right; font-size: 12px; color: #d4a050; margin-top: 16px; }
.card-custom-msg { text-align: center; font-size: 11px; color: #d4a050; margin-top: 8px; font-style: italic; }
.card-humble { text-align: center; font-size: 11px; color: #d4a050; margin-top: 6px; }

/* 底部品牌露出 */
.card-brand {
  display: flex; flex-direction: column; align-items: center;
  padding-top: 16px; border-top: 1px solid #333; margin-top: 16px; gap: 3px;
}
.brand-logo { width: 36px; height: 36px; border-radius: 50%; margin-bottom: 4px; }
.brand-name { font-size: 10px; color: #888; }
.brand-guidance { font-size: 9px; color: #555; }
.brand-id { font-size: 8px; color: #444; }

/* 操作按钮 */
.action-btns { display: flex; flex-direction: column; gap: 12px; padding: 16px; }

/* 写喜帖小贴士 - 未央 2026-07-06 加 */
.invite-tips {
  margin: 16px;
  padding: 16px;
  background: #fff8f5;
  border-radius: 12px;
  border: 1px solid #f0e8e5;
}
.invite-tips-title {
  font-size: 15px;
  font-weight: 600;
  color: #c92a42;
  margin-bottom: 12px;
}
.invite-tip-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 1px dashed #f0e8e5;
  font-size: 12px;
  line-height: 1.6;
  color: #555;
}
.invite-tip-item:last-child { border-bottom: none; }
.invite-tip-tag {
  background: #fce4ec;
  color: #c2185b;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 10px;
  flex-shrink: 0;
}
.invite-tip-text { flex: 1; }
</style>