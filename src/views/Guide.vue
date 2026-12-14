<template>
  <div class="new-board-page">
    <van-nav-bar title="备婚百科" left-arrow @click-left="$router.back()" />
    <div class="board-hero">
      <div class="board-emoji">📚</div>
      <div class="board-title">备婚百科</div>
      <div class="board-sub">婚礼筹备 · 全流程指南</div>
    </div>
    <AdSlot slot="guide_top" :height="130" />
    <CommunityChannelFeed channel="knowledge" title="备婚百科 · 最新攻略" emoji="📚" />
  </div>
</template>

<script setup>
// P2 · 2026-11-06 · 由占位页改为真实渠道版块（community=knowledge）
import CommunityChannelFeed from '../components/CommunityChannelFeed.vue'
import AdSlot from '../components/AdSlot.vue'
</script>

<style scoped>
.new-board-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fffaf2 0%, #fff 30%);
  padding-bottom: 24px;
}
.board-hero { padding: 28px 24px 4px; text-align: center; }
.board-emoji { font-size: 48px; line-height: 1; }
.board-title { margin-top: 10px; font-size: 20px; font-weight: 600; color: #2b2b2b; }
.board-sub { margin-top: 6px; font-size: 13px; color: #999; letter-spacing: .5px; }
</style>
