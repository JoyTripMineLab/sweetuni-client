<template>
  <div class="new-board-page">
    <van-nav-bar title="备婚百科" left-arrow @click-left="$router.back()" />
    <div class="board-hero">
      <div class="board-emoji">📚</div>
      <div class="board-title">备婚百科</div>
      <div class="board-sub">婚礼筹备 · 全流程指南</div>
    </div>
    <!-- 2026-12-17 沐燊：领证指南放在备婚百科内（民政局地址/电话/预约指引） -->
    <div class="lj-entry" @click="$router.push('/guide/license')">
      <span class="lj-entry__icon">💍</span>
      <div class="lj-entry__text">
        <div class="lj-entry__title">领证指南</div>
        <div class="lj-entry__sub">民政局地址 · 电话 · 领证预约指引</div>
      </div>
      <van-icon name="arrow" color="#c9a" />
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
.lj-entry { margin: 12px 14px 0; display: flex; align-items: center; gap: 12px; padding: 14px; background: #fff; border-radius: 14px; box-shadow: 0 2px 10px rgba(180, 120, 100, 0.08); }
.lj-entry__icon { font-size: 26px; line-height: 1; }
.lj-entry__text { flex: 1; min-width: 0; }
.lj-entry__title { font-size: 15px; font-weight: 600; color: #2b2b2b; }
.lj-entry__sub { margin-top: 4px; font-size: 12px; color: #999; }
</style>
