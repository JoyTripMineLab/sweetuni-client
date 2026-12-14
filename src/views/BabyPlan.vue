<template>
  <div class="new-board-page">
    <van-nav-bar title="宝贝计划" left-arrow @click-left="$router.back()" />
    <div class="board-hero">
      <div class="board-emoji">👶</div>
      <div class="board-title">宝贝计划</div>
      <div class="board-sub">孕育记录 · 成长记</div>
    </div>
    <AdSlot slot="baby_plan_top" :height="130" />
    <CommunityChannelFeed channel="baby" title="宝贝计划 · 最新分享" emoji="👶" />
  </div>
</template>

<script setup>
// P2 · 2026-11-06 · 由占位页改为真实渠道版块（community=baby）
import CommunityChannelFeed from '../components/CommunityChannelFeed.vue'
import AdSlot from '../components/AdSlot.vue'
</script>

<style scoped>
.new-board-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fff5f7 0%, #fff 30%);
  padding-bottom: 24px;
}
.board-hero { padding: 28px 24px 4px; text-align: center; }
.board-emoji { font-size: 48px; line-height: 1; }
.board-title { margin-top: 10px; font-size: 20px; font-weight: 600; color: #2b2b2b; }
.board-sub { margin-top: 6px; font-size: 13px; color: #999; letter-spacing: .5px; }
</style>
