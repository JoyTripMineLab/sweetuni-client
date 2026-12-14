<!--
  LoginView.vue · 正式登录页
  沐燊 2026-09-23 拍板:登录页必须做,不再用弹窗占位
  支持:密码登录 / 验证码登录 / 注册
  登录成功后消费 redirect_after_login 回跳原页面
-->
<template>
  <div class="login-page">
    <!-- 顶部导航 -->
    <van-nav-bar
      left-arrow
      @click-left="onBack"
      :border="false"
      class="login-navbar"
    >
      <template #title>
        <span class="navbar-title">登录</span>
      </template>
    </van-nav-bar>

    <!-- 品牌区 -->
    <div class="brand-area">
      <div class="brand-logo">囍</div>
      <div class="brand-name">520.baby 甜蜜联盟</div>
      <div class="brand-slogan">让每一件好物都被看见</div>
    </div>

    <!-- Tab 切换:登录 / 注册 -->
    <div class="tab-switch">
      <div :class="['tab', { active: tab === 'login' }]" @click="switchTab('login')">登录</div>
      <div :class="['tab', { active: tab === 'register' }]" @click="switchTab('register')">注册</div>
    </div>

    <!-- ========== 登录 ========== -->
    <div v-if="tab === 'login'" class="form-area">
      <!-- 登录内部模式 -->
      <div class="mode-switch">
        <div :class="['mode', { active: loginMode === 'password' }]" @click="switchMode('password')">密码登录</div>
        <div :class="['mode', { active: loginMode === 'code' }]" @click="switchMode('code')">验证码登录</div>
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
          class="login-field"
        />
        <van-field
          v-model="loginForm.password"
          label="密码"
          type="password"
          placeholder="请输入密码"
          clearable
          class="login-field"
        />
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
          class="login-field"
        />
        <van-field
          v-model="codeForm.code"
          label="验证码"
          type="digit"
          placeholder="6 位验证码"
          maxlength="6"
          clearable
          class="login-field"
        >
          <template #button>
            <van-button
              size="small"
              type="primary"
              plain
              :disabled="cooldown > 0 || submitting"
              class="code-btn"
              @click="sendCode"
            >
              {{ cooldown > 0 ? cooldown + 's' : '获取验证码' }}
            </van-button>
          </template>
        </van-field>
      </template>

      <van-button
        block
        round
        type="primary"
        :loading="submitting"
        class="submit-btn"
        @click="doLogin"
      >
        登 录
      </van-button>
    </div>

    <!-- ========== 注册 ========== -->
    <div v-else class="form-area">
      <van-field
        v-model="registerForm.phone"
        label="手机号"
        type="tel"
        placeholder="请输入手机号"
        maxlength="11"
        clearable
        class="login-field"
      />
      <van-field
        v-model="registerForm.password"
        label="密码"
        type="password"
        placeholder="至少 6 位"
        clearable
        class="login-field"
      />
      <van-field
        v-model="registerForm.nickname"
        label="昵称"
        placeholder="给自己起个名字(选填)"
        clearable
        class="login-field"
      />
      <van-button
        block
        round
        type="primary"
        :loading="submitting"
        class="submit-btn"
        @click="doRegister"
      >
        注 册
      </van-button>
    </div>

    <!-- 底部协议 -->
    <div class="agreement">
      登录即代表同意<a href="/terms" target="_blank">《用户协议》</a>和<a href="/privacy" target="_blank">《隐私政策》</a>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'
import { userLogin, userRegister, sendPhoneCode, loginByPhone } from '../api/joy.js'

const router = useRouter()

const tab = ref('login')
const loginMode = ref('password')
const submitting = ref(false)
const cooldown = ref(0)
let cooldownTimer = null

const loginForm = reactive({ phone: '', password: '' })
const codeForm = reactive({ phone: '', code: '' })
const registerForm = reactive({ phone: '', password: '', nickname: '' })

function switchTab(t) {
  tab.value = t
  clearCooldown()
}
function switchMode(m) {
  loginMode.value = m
  clearCooldown()
}
function clearCooldown() {
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
    cooldownTimer = null
  }
  cooldown.value = 0
}
function startCooldown(seconds) {
  cooldown.value = seconds
  clearCooldown()
  cooldownTimer = setInterval(() => {
    cooldown.value -= 1
    if (cooldown.value <= 0) clearCooldown()
  }, 1000)
}

function validatePhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone)
}

// 登录成功后的统一处理:存凭证 + 回跳
function saveAuth(token, user) {
  localStorage.setItem('user_token', token)
  localStorage.setItem('user_info', JSON.stringify(user || {}))
}
function goAfterLogin() {
  const target = localStorage.getItem('redirect_after_login')
  localStorage.removeItem('redirect_after_login')
  if (target && target !== '/login') {
    router.replace(target)
  } else {
    router.replace('/')
  }
}

function doLogin() {
  if (loginMode.value === 'password') {
    return doPasswordLogin()
  }
  return doCodeLogin()
}

async function doPasswordLogin() {
  if (!validatePhone(loginForm.phone)) return showToast('请输入正确的手机号')
  if (!loginForm.password || loginForm.password.length < 6) return showToast('密码至少 6 位')
  submitting.value = true
  try {
    const res = await userLogin({ phone: loginForm.phone, password: loginForm.password })
    if (res.code === 0 && res.data?.token) {
      saveAuth(res.data.token, res.data.user)
      showSuccessToast('登录成功')
      setTimeout(goAfterLogin, 500)
    } else {
      showToast(res.message || '登录失败')
    }
  } catch (e) {
    showToast(e.response?.data?.message || e.message || '登录失败')
  } finally {
    submitting.value = false
  }
}

async function sendCode() {
  if (!validatePhone(codeForm.phone)) return showToast('请输入正确的手机号')
  try {
    const res = await sendPhoneCode({ phone: codeForm.phone })
    if (res.code === 0) {
      const reused = res.data?.reused
      const ttl = res.data?.expires_in_seconds || 600
      showSuccessToast(reused ? '验证码仍在有效期内' : '验证码已发送')
      startCooldown(Math.min(60, ttl))
    } else {
      showToast(res.message || '发送失败')
    }
  } catch (e) {
    showToast(e.response?.data?.message || e.message || '发送失败')
  }
}

async function doCodeLogin() {
  if (!validatePhone(codeForm.phone)) return showToast('请输入正确的手机号')
  if (!/^\d{6}$/.test(codeForm.code)) return showToast('请输入 6 位验证码')
  submitting.value = true
  try {
    const res = await loginByPhone({ phone: codeForm.phone, code: codeForm.code })
    if (res.code === 0 && res.data?.token) {
      saveAuth(res.data.token, res.data.user)
      showSuccessToast('登录成功')
      setTimeout(goAfterLogin, 500)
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
  if (!validatePhone(registerForm.phone)) return showToast('请输入正确的手机号')
  if (!registerForm.password || registerForm.password.length < 6) return showToast('密码至少 6 位')
  submitting.value = true
  try {
    const res = await userRegister({
      phone: registerForm.phone,
      password: registerForm.password,
      nickname: registerForm.nickname || '喜事用户'
    })
    if (res.code === 0) {
      showSuccessToast('注册成功,请登录')
      loginForm.phone = registerForm.phone
      codeForm.phone = registerForm.phone
      tab.value = 'login'
      loginMode.value = 'password'
    } else {
      showToast(res.message || '注册失败')
    }
  } catch (e) {
    showToast(e.response?.data?.message || e.message || '注册失败')
  } finally {
    submitting.value = false
  }
}

function onBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.replace('/')
  }
}

onUnmounted(clearCooldown)
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fff5f7 0%, #ffffff 40%);
  padding-bottom: 40px;
}
.login-navbar {
  background: transparent;
}
.navbar-title {
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

/* 品牌区 */
.brand-area {
  text-align: center;
  padding: 20px 0 28px;
}
.brand-logo {
  width: 72px;
  height: 72px;
  margin: 0 auto 14px;
  border-radius: 20px;
  background: linear-gradient(135deg, #e8567f 0%, #c2185b 100%);
  color: #fff;
  font-size: 38px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(194, 24, 91, 0.3);
}
.brand-name {
  font-size: 20px;
  font-weight: 700;
  color: #2d2d2d;
  margin-bottom: 6px;
}
.brand-slogan {
  font-size: 13px;
  color: #999;
}

/* Tab 切换 */
.tab-switch {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-bottom: 24px;
}
.tab {
  font-size: 16px;
  color: #999;
  font-weight: 500;
  padding-bottom: 8px;
  position: relative;
  cursor: pointer;
}
.tab.active {
  color: #c2185b;
  font-weight: 700;
}
.tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 3px;
  border-radius: 2px;
  background: #c2185b;
}

/* 表单 */
.form-area {
  padding: 0 24px;
}
.mode-switch {
  display: flex;
  gap: 8px;
  background: #f5f5f5;
  border-radius: 999px;
  padding: 4px;
  margin-bottom: 20px;
}
.mode {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #888;
  padding: 8px 0;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s;
}
.mode.active {
  background: #fff;
  color: #c2185b;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
.login-field {
  margin-bottom: 12px;
  border-radius: 10px;
  overflow: hidden;
}
.code-btn {
  font-size: 12px;
  white-space: nowrap;
}
.submit-btn {
  margin-top: 24px;
  height: 46px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #e8567f 0%, #c2185b 100%);
  border: none;
  box-shadow: 0 6px 20px rgba(194, 24, 91, 0.3);
}

/* 协议 */
.agreement {
  text-align: center;
  font-size: 12px;
  color: #999;
  margin-top: 32px;
  padding: 0 24px;
  line-height: 1.8;
}
.agreement a {
  color: #c2185b;
}
</style>
