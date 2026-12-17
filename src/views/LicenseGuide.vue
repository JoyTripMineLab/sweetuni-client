<!-- LicenseGuide.vue · 领证指南 (2026-12-17 沐燊：放在备婚百科内，提供民政局地址、电话、领证预约指引) -->
<template>
  <div class="lj-page">
    <van-nav-bar title="领证指南" left-arrow @click-left="$router.back()" />

    <div class="lj-hero">
      <div class="lj-hero__emoji">💍</div>
      <div class="lj-hero__title">领证指南</div>
      <div class="lj-hero__sub">选对日子，带齐材料，一次办好</div>
    </div>

    <!-- 民政局地址 / 电话 -->
    <section class="lj-card">
      <div class="lj-card__title">🏛️ 民政局地址 · 电话</div>
      <div class="lj-city-row">
        <span class="lj-city-label">当前城市</span>
        <span class="lj-city-name">{{ currentCity && currentCity.name ? currentCity.name : '未选择' }}</span>
        <span class="lj-city-switch" @click="$router.push('/city')">切换 ›</span>
      </div>
      <div class="lj-empty">
        本地区民政局地址与电话数据正在接入中，接入后这里会按城市列出各婚姻登记处。
      </div>
    </section>

    <!-- 领证预约指引 -->
    <section class="lj-card">
      <div class="lj-card__title">📱 领证预约指引</div>
      <ol class="lj-steps">
        <li><b>确认登记地</b>：一般到双方任一方户口所在地的婚姻登记处办理。</li>
        <li><b>线上预约</b>：通过当地民政局官网 / 政务服务平台 / 微信小程序选择登记处与时段（多数地区支持提前 1–30 天预约）。</li>
        <li><b>准备材料</b>：双方身份证、户口簿原件；2 寸双方近期半身免冠合影照片 3 张（部分地区现场可拍）；再婚需携带离婚证或法院判决书等。</li>
        <li><b>现场办理</b>：按预约时段到场 → 取号 → 填写声明书 → 审核 → 宣誓 → 领取结婚证。</li>
      </ol>
    </section>

    <!-- 小贴士 -->
    <section class="lj-card">
      <div class="lj-card__title">💡 小贴士</div>
      <ul class="lj-tips">
        <li>领证日期可在「择吉日」里先查宜忌再定。</li>
        <li>各地材料要求略有差异，出发前建议电话确认登记处。</li>
        <li>照片建议提前拍好（红底双人合影），现场排队更省时间。</li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { useCity } from '../composables/useCity'
const { currentCity } = useCity()
</script>

<style scoped>
.lj-page { min-height: 100vh; background: linear-gradient(180deg, #fffaf2 0%, #fff 30%); padding-bottom: 32px; }
.lj-hero { padding: 28px 24px 8px; text-align: center; }
.lj-hero__emoji { font-size: 44px; line-height: 1; }
.lj-hero__title { margin-top: 8px; font-size: 20px; font-weight: 600; color: #2b2b2b; }
.lj-hero__sub { margin-top: 6px; font-size: 13px; color: #999; }
.lj-card { margin: 14px 14px 0; padding: 16px; background: #fff; border-radius: 14px; box-shadow: 0 2px 10px rgba(180, 120, 100, 0.08); }
.lj-card__title { font-size: 15px; font-weight: 600; color: #8c2f39; margin-bottom: 10px; }
.lj-city-row { display: flex; align-items: center; gap: 8px; font-size: 13px; margin-bottom: 10px; }
.lj-city-label { color: #999; }
.lj-city-name { color: #333; font-weight: 500; }
.lj-city-switch { margin-left: auto; color: #c04851; }
.lj-empty { font-size: 13px; color: #999; line-height: 1.7; background: #faf6f2; border-radius: 10px; padding: 12px; }
.lj-steps, .lj-tips { margin: 0; padding-left: 1.2em; font-size: 13px; color: #444; line-height: 1.8; }
.lj-steps li, .lj-tips li { margin-bottom: 4px; }
</style>
