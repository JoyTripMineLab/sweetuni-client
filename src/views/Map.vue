<template>
  <div class="new-board-page">
    <van-nav-bar title="甜蜜地图" left-arrow @click-left="$router.back()" />
    <div class="content">
      <van-empty :description="'甜蜜地图 · 开发中,敬请期待'">
        <template #image>
          <div style="font-size:80px;line-height:1">🗺️</div>
        </template>
        <van-button round type="primary" @click="$router.push('/')">回首页</van-button>
      </van-empty>
      <div class="board-intro">同城喜铺 · 一键导航</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const loading = ref(true)
setTimeout(() => { loading.value = false }, 200)
</script>

<style scoped>
.new-board-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fff5f7 0%, #fff 30%);
}
.content {
  padding: 60px 24px 24px;
  text-align: center;
}
.content :deep(.van-empty__description) {
  margin-top: 16px;
  color: #666;
}
.board-intro {
  margin-top: 24px;
  color: #999;
  font-size: 13px;
  letter-spacing: 0.5px;
}
</style>
