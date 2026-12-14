<script setup>
/**
 * 登录弹窗 · 沐燊 7/7 加
 * 全站统一登录入口 · 触发场景:
 *   - 顶部用户区小头像点击
 *   - 进入需登录子页面(路由守卫拦截)
 * 未央主理 · 2026-07-07
 *
 * 7/18 08:15 · 增加"验证码登录"模式(沐燊拍板产品决策)
 *  5 条铁律: 10min 有效 / 沿用生效中 / 60s 间隔 / 1h≤5 / 1d≤20 / 错3锁30min
 *  同时修复: 原 userLogin `if (res.token)` 错误改为 `if (res.code === 0 && res.data?.token)`
 */
import { ref, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { userLogin, userRegister, sendPhoneCode, loginByPhone } from '../api/joy.js'
import { showToast, showSuccessToast } from 'vant'

const router = useRouter()

// 2026-09-23 · 登录成功后回跳:路由守卫拦截时存了 redirect_after_login,
// 之前只存不消费,登录完停在个人页,现在登录成功即跳回原页面
function redirectAfterLogin() {
  const target = localStorage.getItem('redirect_after_login')
  localStorage.removeItem('redirect_after_login')
  if (target && target !== '/personal') {
    router.replace(target)
  }
}

const props = defineProps({
  show: { type: Boolean, default: false },
  defaultTab: { type: String, default: 'login' } // 'login' | 'register'
})
const emit = defineEmits(['update:show', 'success', 'close'])

const visible = computed({
  get: () => props.show,
  set: v => emit('update:show', v)
})

const tab = ref(props.defaultTab) // 'login' | 'register'
const loginMode = ref('password')  // 'password' | 'code' (仅 login tab 内部)
const submitting = ref(false)
const sendCooldown = ref(0)        // 发送验证码按钮倒计时(s), 0 = 可发送
let cooldownTimer = null

const loginForm = ref({ phone: '', password: '' })
const codeForm = ref({ phone: '', code: '' })
const registerForm = ref({ phone: '', password: '', nickname: '' })

function resetForms() {
  loginForm.value = { phone: '', password: '' }
  codeForm.value = { phone: '', code: '' }
  registerForm.value = { phone: '', password: '', nickname: '' }
}

function clearCooldown() {
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
    cooldownTimer = null
  }
  sendCooldown.value = 0
}

function onClose() {
  visible.value = false
  clearCooldown()
  resetForms()
  emit('close')
}

function switchTab(t) {
  tab.value = t
  clearCooldown()
}

function switchLoginMode(m) {
  loginMode.value = m
  clearCooldown()
}

function validatePhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone)
}

async function doLogin() {
  if (!validatePhone(loginForm.value.phone)) {
    showToast('请输入正确的手机号')
    return
  }
  if (!loginForm.value.password || loginForm.value.password.length < 6) {
    showToast('密码至少 6 位')
    return
  }
  submitting.value = true
  try {
    const res = await userLogin({ phone: loginForm.value.phone, password: loginForm.value.password })
    if (res.code === 0 && res.data?.token) {
      localStorage.setItem('user_token', res.data.token)
      localStorage.setItem('user_info', JSON.stringify(res.data.user || {}))
      showSuccessToast('登录成功')
      visible.value = false
      resetForms()
      emit('success', res.data.user)
      redirectAfterLogin()
    } else {
      showToast(res.message || '登录失败')
    }
  } catch (e) {
    showToast(e.response?.data?.message || e.message || '登录失败')
  } finally {
    submitting.value = false
  }
}

async function doSendCode() {
  if (!validatePhone(codeForm.value.phone)) {
    showToast('请输入正确的手机号')
    return
  }
  if (sendCooldown.value > 0) return
  submitting.value = true
  try {
    const res = await sendPhoneCode({ phone: codeForm.value.phone })
    if (res.code === 0) {
      const reused = res.data?.reused
      const ttl = res.data?.expires_in_seconds || 600
      showSuccessToast(reused ? '验证码仍在有效期内' : '验证码已发送')
      // 限频 60s, 但实际有效期 600s. 倒计时取 min(60, ttl)
      sendCooldown.value = Math.min(60, ttl)
      clearCooldown()
      cooldownTimer = setInterval(() => {
        sendCooldown.value -= 1
        if (sendCooldown.value <= 0) {
          clearInterval(cooldownTimer)
          cooldownTimer = null
        }
      }, 1000)
    } else {
      showToast(res.message || '发送失败')
    }
  } catch (e) {
    showToast(e.response?.data?.message || e.message || '发送失败')
  } finally {
    submitting.value = false
  }
}

async function doLoginByCode() {
  if (!validatePhone(codeForm.value.phone)) {
    showToast('请输入正确的手机号')
    return
  }
  if (!/^\d{6}$/.test(codeForm.value.code)) {
    showToast('验证码必须是 6 位')
    return
  }
  submitting.value = true
  try {
    const res = await loginByPhone({ phone: codeForm.value.phone, code: codeForm.value.code })
    if (res.code === 0 && res.data?.token) {
      localStorage.setItem('user_token', res.data.token)
      localStorage.setItem('user_info', JSON.stringify(res.data.user || {}))
      showSuccessToast('登录成功')
      visible.value = false
      resetForms()
      emit('success', res.data.user)
      redirectAfterLogin()
    } else {
      showToast(res.message || '登录失败')
    }
  } catch (e) {
    showToast(e.response?.data?.message || e.message || '登录失败')
  } finally {
    submitting.value = false
  }
}

async function doRegister() {
  if (!validatePhone(registerForm.value.phone)) {
    showToast('请输入正确的手机号')
    return
  }
  if (!registerForm.value.password || registerForm.value.password.length < 6) {
    showToast('密码至少 6 位')
    return
  }
  submitting.value = true
  try {
    const res = await userRegister({
      phone: registerForm.value.phone,
      password: registerForm.value.password,
      nickname: registerForm.value.nickname || '喜事用户'
    })
    if (res.code === 0) {
      showSuccessToast('注册成功,请登录')
      // 自动切到登录 tab 填好手机号
      loginForm.value.phone = registerForm.value.phone
      codeForm.value.phone = registerForm.value.phone
      tab.value = 'login'
    } else {
      showToast(res.message || '注册失败')
    }
  } catch (e) {
    showToast(e.response?.data?.message || e.message || '注册失败')
  } finally {
    submitting.value = false
  }
}

// 弹窗关闭时清理倒计时,防止内存泄漏
onUnmounted(clearCooldown)
</script>

<template>
  <van-popup
    v-model:show="visible"
    round
    closeable
    close-icon="cross"
    position="center"
    :style="{ width: '88vw', maxWidth: '380px', background: '#fff', borderRadius: '16px' }"
    @close="onClose"
  >
    <div class="login-dialog">
      <!-- 顶部品牌 -->
      <div class="dialog-brand">
        <div class="brand-logo">囍</div>
        <div class="brand-title">甜蜜联盟</div>
        <div class="brand-sub">{{ tab === 'login' ? '欢迎回来' : '创建账号' }}</div>
      </div>

      <!-- Tab 切换 -->
      <div class="tab-switch">
        <div :class="['tab-item', { active: tab === 'login' }]" @click="switchTab('login')">登录</div>
        <div :class="['tab-item', { active: tab === 'register' }]" @click="switchTab('register')">注册</div>
      </div>

      <!-- 登录表单 -->
      <div v-if="tab === 'login'" class="form-area">
        <!-- 登录内部模式切换: 密码登录 / 验证码登录 -->
        <div class="mode-switch">
          <div :class="['mode-tab', { active: loginMode === 'password' }]" @click="switchLoginMode('password')">密码登录</div>
          <div :class="['mode-tab', { active: loginMode === 'code' }]" @click="switchLoginMode('code')">验证码登录</div>
        </div>

        <!-- 密码登录 -->
        <template v-if="loginMode === 'password'">
          <van-field
            v-model="loginForm.phone"
            label="手机号"
            type="tel"
            placeholder="请输入手机号"
            maxlength="11"
            clearable
          />
          <van-field
            v-model="loginForm.password"
            label="密码"
            type="password"
            placeholder="请输入密码"
            clearable
          />
          <van-button type="primary" block round :loading="submitting" :disabled="submitting" @click="doLogin" class="submit-btn">
            登录
          </van-button>
          <div class="form-tip">
            💡 测试账号: <code>13800138000 / test123</code>
          </div>
        </template>

        <!-- 验证码登录 -->
        <template v-else>
          <van-field
            v-model="codeForm.phone"
            label="手机号"
            type="tel"
            placeholder="请输入手机号"
            maxlength="11"
            clearable
          />
          <div class="code-row">
            <van-field
              v-model="codeForm.code"
              type="digit"
              placeholder="验证码"
              maxlength="6"
              clearable
              class="code-input"
            />
            <van-button
              :type="sendCooldown > 0 ? 'default' : 'primary'"
              :disabled="sendCooldown > 0 || submitting"
              :loading="submitting"
              @click="doSendCode"
              class="send-btn"
            >
              {{ sendCooldown > 0 ? `${sendCooldown}s 重发` : '获取验证码' }}
            </van-button>
          </div>
          <van-button type="primary" block round :loading="submitting" :disabled="submitting" @click="doLoginByCode" class="submit-btn">
            登录
          </van-button>
          <div class="form-tip">
            💡 新注册用户先用"注册"tab,验证码登录仅限已注册用户
          </div>
        </template>
      </div>

      <!-- 注册表单 -->
      <div v-else class="form-area">
        <van-field
          v-model="registerForm.phone"
          label="手机号"
          type="tel"
          placeholder="请输入手机号"
          maxlength="11"
          clearable
        />
        <van-field
          v-model="registerForm.nickname"
          label="昵称"
          placeholder="请输入昵称(选填)"
          clearable
        />
        <van-field
          v-model="registerForm.password"
          label="密码"
          type="password"
          placeholder="请输入密码(至少6位)"
          clearable
        />
        <van-button type="primary" block round :loading="submitting" :disabled="submitting" @click="doRegister" class="submit-btn">
          注册并登录
        </van-button>
      </div>

      <div class="dialog-footer">
        登录即表示同意<a href="/#/terms">用户协议</a>和<a href="/#/privacy">隐私政策</a>
      </div>
    </div>
  </van-popup>
</template>

<style scoped>
.login-dialog {
  padding: 28px 20px 20px;
  background: #fff;
  border-radius: 16px;
}

/* 顶部品牌 */
.dialog-brand {
  text-align: center;
  margin-bottom: 20px;
}
.brand-logo {
  width: 56px;
  height: 56px;
  margin: 0 auto 12px;
  background: linear-gradient(135deg, #e8477c 0%, #c2185b 100%);
  color: white;
  font-size: 32px;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  box-shadow: 0 4px 14px rgba(232, 71, 124, 0.25);
}
.brand-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--ink, #2D2926);
  letter-spacing: 2px;
  margin-bottom: 4px;
}
.brand-sub {
  font-size: 13px;
  color: var(--muted, #9B9490);
}

/* Tab 切换 */
.tab-switch {
  display: flex;
  background: var(--bg, #F7F5F3);
  border-radius: 10px;
  padding: 4px;
  margin-bottom: 16px;
}
.tab-item {
  flex: 1;
  text-align: center;
  padding: 8px 0;
  font-size: 14px;
  color: var(--muted, #9B9490);
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
}
.tab-item.active {
  background: #fff;
  color: var(--primary, #E8567F);
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(232, 86, 127, 0.12);
}

/* 登录内部模式切换: 密码 / 验证码 */
.mode-switch {
  display: flex;
  gap: 12px;
  margin-bottom: 4px;
  font-size: 13px;
}
.mode-tab {
  color: var(--muted, #9B9490);
  cursor: pointer;
  padding: 2px 0;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}
.mode-tab.active {
  color: var(--primary, #E8567F);
  border-bottom-color: var(--primary, #E8567F);
  font-weight: 600;
}

/* 表单 */
.form-area {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.form-area :deep(.van-field) {
  background: var(--bg, #F7F5F3);
  border-radius: 10px;
  padding: 4px 12px;
}
.form-area :deep(.van-field__label) {
  width: 60px;
  color: var(--ink, #2D2926);
  font-size: 14px;
}

/* 验证码行:输入框 + 发送按钮(横排) */
.code-row {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
.code-row .code-input {
  flex: 1;
  min-width: 0;
}
.code-row .code-input :deep(.van-field__label) {
  display: none;
}
.code-row .send-btn {
  flex-shrink: 0;
  width: 96px;
  height: auto;
  font-size: 12px;
  font-weight: 500;
  padding: 0 6px;
}

.submit-btn {
  margin-top: 12px;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
}
.form-tip {
  margin-top: 12px;
  font-size: 12px;
  color: var(--muted, #9B9490);
  text-align: center;
  background: var(--bg, #F7F5F3);
  padding: 8px;
  border-radius: 6px;
}
.form-tip code {
  font-family: 'SF Mono', Monaco, monospace;
  font-size: 11px;
  color: var(--primary, #E8567F);
}

.dialog-footer {
  text-align: center;
  margin-top: 16px;
  font-size: 11px;
  color: var(--muted, #9B9490);
}
.dialog-footer a {
  color: var(--primary, #E8567F);
  text-decoration: none;
}
</style>