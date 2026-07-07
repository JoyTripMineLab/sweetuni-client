<template>
  <div class="personal-center">
    <van-nav-bar title="个人中心" left-arrow @click-left="$router.back()" />

    <!-- 用户信息卡片 -->
    <div class="user-card">
      <div class="user-avatar-wrap">
        <van-image
          round
          width="64px"
          height="64px"
          :src="isLoggedIn && userInfo.avatar_url ? userInfo.avatar_url : defaultAvatar"
        />
      </div>
      <div class="user-detail">
        <div class="username">{{ isLoggedIn ? (userInfo.nickname || '喜事用户') : '未登录用户' }}</div>
        <div class="user-phone" v-if="isLoggedIn">{{ userInfo.phone || '' }}</div>
        <div class="login-tip" v-else>点击登录/注册账号</div>
        <div class="user-balance" v-if="isLoggedIn">
          🍬 {{ userInfo.joycoin_balance || 0 }} · 🌹 {{ userInfo.rose_balance || 0 }}
        </div>
      </div>
    </div>

    <!-- 功能菜单 -->
    <div class="menu-list">
      <div class="menu-group-title">账号服务</div>
      <van-cell-group>
        <van-cell title="登录/注册" is-link @click="showLogin = true">
          <template #icon><van-icon name="user-o" size="18px" /></template>
        </van-cell>
        <van-cell title="我的资料" is-link @click="goPage('/profile')">
          <template #icon><van-icon name="idcard" size="18px" /></template>
        </van-cell>
      </van-cell-group>

      <div class="menu-group-title" style="margin-top:16px;">我的活动</div>
      <van-cell-group>
        <van-cell title="我的活动" is-link @click="goPage('/my-events')">
          <template #icon><van-icon name="gift-o" size="18px" /></template>
        </van-cell>
        <van-cell title="我的预约" is-link @click="goPage('/my-bookings')">
          <template #icon><van-icon name="todo-list-o" size="18px" /></template>
        </van-cell>
        <van-cell title="我的契约" is-link @click="goPage('/my-vows')">
          <template #icon><van-icon name="records" size="18px" /></template>
        </van-cell>
      </van-cell-group>

      <div class="menu-group-title" style="margin-top:16px;">其他</div>
      <van-cell-group>
        <van-cell title="我的收藏" is-link @click="goPage('/my-favorites')">
          <template #icon><van-icon name="star-o" size="18px" /></template>
        </van-cell>
        <van-cell title="设置" is-link @click="goPage('/settings')">
          <template #icon><van-icon name="setting-o" size="18px" /></template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 退出登录 -->
    <div class="logout-btn" v-if="isLoggedIn" @click="logout">
      <van-button block color="#e85d75">退出登录</van-button>
    </div>

    <!-- 登录弹窗 -->
    <van-popup v-model:show="showLogin" position="bottom" round>
      <div class="login-panel">
        <div class="login-title">登录 / 注册</div>
        <van-tabs v-model:active="loginTab" sticky>
          <van-tab title="登录" name="login" />
          <van-tab title="注册" name="register" />
        </van-tabs>
        <van-form @submit="onLogin" v-if="loginTab === 'login'">
          <van-cell-group>
            <van-field
              v-model="loginForm.phone"
              label="手机号"
              placeholder="请输入手机号"
              :rules="[{ required: true, message: '请输入手机号' }]"
            />
            <van-field
              v-model="loginForm.password"
              type="password"
              label="密码"
              placeholder="请输入密码（至少 6 位）"
              :rules="[{ required: true, message: '请输入密码' }]"
            />
          </van-cell-group>
          <div class="login-submit">
            <van-button round block color="#e85d75" native-type="submit" :loading="loginLoading">登录</van-button>
          </div>
        </van-form>
        <van-form @submit="onRegister" v-else>
          <van-cell-group>
            <van-field
              v-model="registerForm.phone"
              label="手机号"
              placeholder="11 位手机号"
              :rules="[{ required: true, message: '请输入手机号' }]"
            />
            <van-field
              v-model="registerForm.password"
              type="password"
              label="密码"
              placeholder="至少 6 位"
              :rules="[{ required: true, message: '请输入密码' }]"
            />
            <van-field
              v-model="registerForm.nickname"
              label="昵称"
              placeholder="选填，默认“喜事用户”"
            />
          </van-cell-group>
          <div class="login-submit">
            <van-button round block color="#e85d75" native-type="submit" :loading="registerLoading">注册并登录</van-button>
          </div>
        </van-form>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { showToast, showSuccessToast, showConfirmDialog } from 'vant'
import { userLogin, userRegister, getUserMe } from '../api/joy.js'

const showLogin = ref(false)
const loginTab = ref('login')
const loginForm = ref({ phone: '', password: '' })
const registerForm = ref({ phone: '', password: '', nickname: '' })
const loginLoading = ref(false)
const registerLoading = ref(false)
const isLoggedIn = ref(false)
const userInfo = ref({ nickname: '游客', phone: '', avatar: '', joycoin_balance: 0, rose_balance: 0 })
const defaultAvatar = 'https://via.placeholder.com/64/cccccc/999999?text=U'

const loadMe = async () => {
  const token = localStorage.getItem('user_token')
  if (!token) {
    isLoggedIn.value = false
    return
  }
  try {
    const res = await getUserMe()
    if (res.code === 0 && res.data) {
      userInfo.value = res.data
      isLoggedIn.value = true
    } else {
      localStorage.removeItem('user_token')
      isLoggedIn.value = false
    }
  } catch (err) {
    localStorage.removeItem('user_token')
    isLoggedIn.value = false
  }
}

onMounted(() => {
  loadMe()
})

const goPage = (path) => {
  showToast('页面开发中：' + path)
}

const onLogin = async () => {
  loginLoading.value = true
  try {
    const res = await userLogin({ phone: loginForm.value.phone, password: loginForm.value.password })
    if (res.code === 0) {
      localStorage.setItem('user_token', res.data.token)
      await loadMe()
      showLogin.value = false
      showSuccessToast('登录成功')
      loginForm.value = { phone: '', password: '' }
    } else {
      showToast(res.message || '登录失败')
    }
  } catch (err) {
    showToast(err.response?.data?.message || '登录失败')
  } finally {
    loginLoading.value = false
  }
}

const onRegister = async () => {
  registerLoading.value = true
  try {
    const res = await userRegister({
      phone: registerForm.value.phone,
      password: registerForm.value.password,
      nickname: registerForm.value.nickname
    })
    if (res.code === 0) {
      // 注册成功后自动登录
      const loginRes = await userLogin({ phone: registerForm.value.phone, password: registerForm.value.password })
      if (loginRes.code === 0) {
        localStorage.setItem('user_token', loginRes.data.token)
        await loadMe()
        showLogin.value = false
        showSuccessToast('注册并登录成功')
        registerForm.value = { phone: '', password: '', nickname: '' }
      }
    } else {
      showToast(res.message || '注册失败')
    }
  } catch (err) {
    showToast(err.response?.data?.message || '注册失败')
  } finally {
    registerLoading.value = false
  }
}

const logout = async () => {
  try {
    await showConfirmDialog({ message: '确定要退出登录吗？' })
    localStorage.removeItem('user_token')
    isLoggedIn.value = false
    userInfo.value = { nickname: '游客', phone: '', avatar: '', joycoin_balance: 0, rose_balance: 0 }
    showToast('已退出登录')
  } catch (e) {
    // 用户取消
  }
}
</script>

<style scoped>
.personal-center { min-height: 100vh; background: #faf7f5; padding-bottom: 20px; }

.user-card {
  display: flex; align-items: center; gap: 16px;
  padding: 24px 20px; background: linear-gradient(135deg, #e85d75, #c92a42);
  color: #fff;
}
.user-avatar-wrap { flex-shrink: 0; }
.user-detail { display: flex; flex-direction: column; gap: 4px; }
.username { font-size: 18px; font-weight: 700; }
.user-phone { font-size: 13px; opacity: 0.8; }
.user-balance { font-size: 12px; opacity: 0.9; margin-top: 2px; }
.login-tip { font-size: 13px; opacity: 0.8; }

.menu-list { padding: 16px; }
.menu-group-title {
  font-size: 12px; color: #999; margin-bottom: 8px; padding-left: 4px;
}

.logout-btn { padding: 16px 20px; }

.login-panel { padding: 20px; }
.login-title {
  font-size: 18px; font-weight: 700; text-align: center;
  padding: 16px 0 20px; color: #333;
}
.login-submit { padding: 24px 16px 8px; }
</style>