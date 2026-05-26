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
          :src="isLoggedIn ? userInfo.avatar : defaultAvatar"
        />
      </div>
      <div class="user-detail">
        <div class="username">{{ isLoggedIn ? userInfo.nickname : '未登录用户' }}</div>
        <div class="user-phone" v-if="isLoggedIn">{{ userInfo.phone }}</div>
        <div class="login-tip" v-else>点击登录/注册账号</div>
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
        <van-form @submit="onLogin">
          <van-cell-group>
            <van-field
              v-model="loginForm.phone"
              label="手机号"
              placeholder="请输入手机号"
              :rules="[{ required: true, message: '请输入手机号' }]"
            />
            <van-field
              v-model="loginForm.code"
              center
              clearable
              label="验证码"
              placeholder="请输入验证码"
              :rules="[{ required: true, message: '请输入验证码' }]"
            >
              <template #button>
                <van-button size="small" color="#e85d75" @click="sendCode" :disabled="codeCooldown > 0">
                  {{ codeCooldown > 0 ? codeCooldown + 's' : '发送验证码' }}
                </van-button>
              </template>
            </van-field>
          </van-cell-group>
          <div class="login-submit">
            <van-button round block color="#e85d75" native-type="submit">登录</van-button>
          </div>
        </van-form>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { showToast, showConfirmDialog } from 'vant'

const showLogin = ref(false)
const loginForm = ref({ phone: '', code: '' })
const codeCooldown = ref(0)
const isLoggedIn = ref(false)
const userInfo = ref({ nickname: '落子天地间', phone: '138****8888', avatar: '' })
const defaultAvatar = 'https://via.placeholder.com/64/cccccc/999999?text=U'

const goPage = (path) => {
  showToast('页面开发中：' + path)
}

const sendCode = () => {
  if (!loginForm.value.phone) {
    showToast('请先输入手机号')
    return
  }
  codeCooldown.value = 60
  const timer = setInterval(() => {
    codeCooldown.value--
    if (codeCooldown.value <= 0) clearInterval(timer)
  }, 1000)
  showToast('验证码已发送')
}

const onLogin = () => {
  isLoggedIn.value = true
  showLogin.value = false
  showToast('登录成功')
}

const logout = async () => {
  try {
    await showConfirmDialog({ message: '确定要退出登录吗？' })
    isLoggedIn.value = false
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