<script setup>
/**
 * 图片取色演示 · 沐燊 7/12 11:40
 *
 * 功能:
 *   - 输入图片 URL(本地或远程),实时提取主色
 *   - 展示 4 色体系(bannerBg / productColor / tagColor / tagBg)
 *   - 展示渐变背景 + 标签装饰 + 色块点缀(不渲染文字)
 *   - 自带 4 个示例图片(薇拉紫/韩国蓝/铂爵绿/周大福金)
 */
import { ref, computed } from 'vue'
import { extractAndDerive } from '../utils/imageColor'
import { pickContrastText, wcagContrast } from '../utils/marketTheme'

// 2026-07-12 沐燊 · 本地测试图（unsplash headless 被反爬拦截，用预生成的 100x100 测试图）
const SAMPLE_IMAGES = [
  { name: '紫色系 · #5A3C8C', url: '/test-images/purple.png' },
  { name: '蓝色系 · #3C82C8', url: '/test-images/blue.png' },
  { name: '绿色系 · #28A05A', url: '/test-images/green.png' },
  { name: '金色系 · #C89632', url: '/test-images/gold.png' }
]

const imageUrl = ref(SAMPLE_IMAGES[0].url)
const result = ref(null)
const loading = ref(false)
const error = ref('')
// 沐燊 7/12 11:55 手动覆盖入口（兑底）
const manualTextColor = ref('')  // 留空 = 自动撞色，填了 = 手动指定
const useManualText = ref(false)

async function runExtract() {
  if (!imageUrl.value) return
  loading.value = true
  error.value = ''
  result.value = null
  try {
    result.value = await extractAndDerive(imageUrl.value)
  } catch (e) {
    error.value = '取色失败:' + (e?.message || e)
  } finally {
    loading.value = false
  }
}

// 沐燊 7/12 11:55：手动覆盖优先级最高，不走自动撞色
const finalTextColor = computed(() => {
  if (useManualText.value && manualTextColor.value) return manualTextColor.value
  return result.value?.theme.textColor || '#ffffff'
})
const finalContrast = computed(() => {
  if (!result.value) return 0
  return Number(wcagContrast(finalTextColor.value, result.value.hex).toFixed(2))
})

function pickSample(url) {
  imageUrl.value = url
  runExtract()
}

// WCAG 安全护栏演示
function checkContrast(c1, c2) {
  return wcagContrast(c1, c2).toFixed(2)
}

// 初始化跑一次
runExtract()
</script>

<template>
  <div class="extract-demo">
    <h2 class="demo-title">🎨 图片取色演示</h2>
    <p class="demo-sub">沐燊 7/12 11:40 · Median Cut 算法 · 实时取色</p>

    <!-- 输入区 -->
    <div class="input-area">
      <input v-model="imageUrl" type="text" placeholder="粘贴图片 URL,回车取色" @keydown.enter="runExtract" />
      <button class="btn-run" :disabled="loading" @click="runExtract">
        {{ loading ? '取色中...' : '🎨 取色' }}
      </button>
    </div>

    <!-- 示例图片(4 个固定案例) -->
    <div class="samples">
      <button
        v-for="s in SAMPLE_IMAGES"
        :key="s.url"
        class="sample-btn"
        :class="{ active: imageUrl === s.url }"
        @click="pickSample(s.url)"
      >{{ s.name }}</button>
    </div>

    <!-- 错误 -->
    <div v-if="error" class="error-banner">❌ {{ error }}</div>

    <!-- 结果展示 -->
    <div v-if="result" class="result-area">
      <!-- 主色 + 4 色体系 -->
      <div class="main-color-row">
        <div class="main-color-swatch" :style="{ background: result.hex }">
          <span>主色</span>
        </div>
        <div class="main-color-info">
          <div class="main-color-hex">{{ result.hex.toUpperCase() }}</div>
          <div class="main-color-hsl">HSL({{ result.hsl.h }}, {{ result.hsl.s }}%, {{ result.hsl.l }}%)</div>
        </div>
      </div>

      <!-- 4 色体系 -->
      <h3 class="section-title">四色体系(同色相派生)</h3>
      <div class="theme-grid">
        <div class="theme-item">
          <div class="theme-swatch" :style="{ background: result.theme.bannerBg }">
            <span>bannerBg</span>
          </div>
          <div class="theme-hex">{{ result.theme.bannerBg }}</div>
        </div>
        <div class="theme-item">
          <div class="theme-swatch" :style="{ background: result.theme.productColor }">
            <span>productColor</span>
          </div>
          <div class="theme-hex">{{ result.theme.productColor }}</div>
        </div>
        <div class="theme-item">
          <div class="theme-swatch" :style="{ background: result.theme.tagColor, color: '#fff' }">
            <span>tagColor</span>
          </div>
          <div class="theme-hex">{{ result.theme.tagColor }}</div>
        </div>
        <div class="theme-item">
          <div class="theme-swatch" :style="{ background: result.theme.tagBg }">
            <span>tagBg</span>
          </div>
          <div class="theme-hex">{{ result.theme.tagBg }}</div>
        </div>
      </div>

      <!-- 应用预览:Banner 渐变 + 撞色文字 + 装饰标签 -->
      <h3 class="section-title">应用预览(撞色文字 + 装饰标签)</h3>
      <div class="banner-preview" :style="{ background: result.theme.gradient }">
        <div class="banner-overlay">
          <h4 class="banner-title" :style="{ color: finalTextColor }">标题撞色文字 · {{ finalTextColor }}</h4>
          <p class="banner-text" :style="{ color: finalTextColor }">
            正文撞色文字 · 背景主色 {{ result.hex }} · 对比度 {{ finalContrast }}
          </p>
          <div class="banner-tag" :style="{ color: result.theme.tagColor, background: result.theme.tagBg }">
            🏷️ 装饰标签(用提取色)
          </div>
          <div class="banner-deco" :style="{ color: result.theme.tagColor }">
            ✨ 装饰点缀(用提取色)
          </div>
        </div>
        <div class="banner-note">
          沐燊 7/12 11:55 · <b>撞色文字天然满足 WCAG 4.5</b> · 正文/价格/按钮均用撞色
        </div>
      </div>

      <!-- 沐燊 7/12 11:55：手动覆盖入口（兑底） -->
      <h3 class="section-title">手动覆盖入口（兑底机制）</h3>
      <div class="manual-override">
        <label class="override-row">
          <input type="checkbox" v-model="useManualText" />
          <span>启用手动指定文字色（不勾选则自动撞色）</span>
        </label>
        <div v-if="useManualText" class="override-picker">
          <label>文字色 HEX:&nbsp;</label>
          <input type="text" v-model="manualTextColor" placeholder="#ffffff 或 #1a1a1a" />
          <span class="override-preview" :style="{ background: result.hex, color: manualTextColor }">Aa 示例</span>
          <span :class="finalContrast >= 4.5 ? 'pass' : 'fail'">对比度 {{ finalContrast }} · {{ finalContrast >= 4.5 ? 'AA 达标' : '未达 AA' }}</span>
        </div>
      </div>

      <!-- WCAG 对比度护栏 -->
      <h3 class="section-title">WCAG 对比度护栏</h3>
      <div class="contrast-grid">
        <div class="contrast-item">
          <span>tagColor vs tagBg:</span>
          <span :class="parseFloat(checkContrast(result.theme.tagColor, result.theme.tagBg)) >= 4.5 ? 'pass' : 'fail'">
            {{ checkContrast(result.theme.tagColor, result.theme.tagBg) }}
          </span>
        </div>
        <div class="contrast-item">
          <span>最终文字 vs 主色:</span>
          <span :class="finalContrast >= 4.5 ? 'pass' : 'fail'">
            {{ finalContrast }} {{ finalContrast >= 4.5 ? '✓ AA 达标' : '✗ 未达 AA' }}
          </span>
        </div>
        <div class="contrast-item">
          <span>主色 vs 白底:</span>
          <span :class="parseFloat(checkContrast(result.hex, '#ffffff')) >= 4.5 ? 'pass' : 'fail'">
            {{ checkContrast(result.hex, '#ffffff') }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.extract-demo {
  max-width: 414px;
  margin: 0 auto;
  padding: 16px 12px;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif;
  background: #faf7f5;
  min-height: 100vh;
}

.demo-title { font-size: 22px; font-weight: 700; color: #333; margin-bottom: 4px; }
.demo-sub { font-size: 12px; color: #888; margin-bottom: 16px; }

.input-area { display: flex; gap: 8px; margin-bottom: 12px; }
.input-area input {
  flex: 1; height: 40px; padding: 0 12px;
  border: 1px solid #e0e0e0; border-radius: 8px;
  font-size: 13px; outline: none; background: #fff;
}
.btn-run {
  height: 40px; padding: 0 16px;
  background: linear-gradient(135deg, #E91E63, #C2185B);
  color: #fff; border: none; border-radius: 8px;
  font-size: 14px; font-weight: 600; cursor: pointer;
}

.samples { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
.sample-btn {
  padding: 6px 14px; border: 1px solid #e0e0e0; border-radius: 16px;
  background: #fff; font-size: 12px; cursor: pointer;
  color: #666; font-family: inherit;
}
.sample-btn.active {
  background: #E91E63; color: #fff; border-color: #E91E63;
}

.error-banner {
  padding: 12px; background: #FFEBEE; color: #C62828;
  border-radius: 8px; font-size: 13px; margin-bottom: 16px;
}

.result-area { background: #fff; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }

.main-color-row { display: flex; gap: 16px; align-items: center; margin-bottom: 20px; }
.main-color-swatch {
  width: 80px; height: 80px; border-radius: 12px;
  display: flex; align-items: flex-end; justify-content: center;
  padding-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.main-color-swatch span { color: #fff; font-size: 10px; font-weight: 600; }
.main-color-info .main-color-hex { font-size: 20px; font-weight: 700; color: #333; font-family: monospace; }
.main-color-info .main-color-hsl { font-size: 12px; color: #888; margin-top: 4px; }

.section-title {
  font-size: 14px; font-weight: 700; color: #333;
  margin: 20px 0 10px;
  padding-left: 8px; border-left: 3px solid #E91E63;
}

.theme-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.theme-item {
  border-radius: 8px; overflow: hidden;
  background: #fafafa;
}
.theme-swatch {
  height: 80px; display: flex; align-items: flex-end;
  justify-content: center; padding-bottom: 6px;
  font-size: 11px; font-weight: 600;
}
.theme-hex { padding: 6px 10px; font-size: 11px; color: #666; font-family: monospace; }

.banner-preview {
  height: 200px; border-radius: 12px;
  position: relative; overflow: hidden;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 20px; gap: 10px;
}
.banner-overlay {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 8px;
}
.banner-title { font-size: 18px; font-weight: 700; margin: 0; }
.banner-text { font-size: 12px; margin: 0; opacity: 0.9; }
.banner-tag {
  padding: 6px 14px; border-radius: 16px;
  font-size: 13px; font-weight: 600;
}
.banner-deco {
  padding: 4px 12px; font-size: 12px; font-weight: 700;
}
.banner-note {
  position: absolute; bottom: 10px; left: 10px; right: 10px;
  background: rgba(255,255,255,0.9); padding: 6px 10px;
  border-radius: 6px; font-size: 10px; color: #555; text-align: center;
}

/* 手动覆盖入口 */
.manual-override {
  background: #FFF8E1; border-radius: 8px; padding: 12px;
  border-left: 3px solid #FFB74D;
}
.override-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #555; cursor: pointer; }
.override-picker { margin-top: 10px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 13px; color: #555; }
.override-picker input[type="text"] {
  width: 120px; padding: 4px 8px; border: 1px solid #ddd; border-radius: 6px; font-family: monospace;
}
.override-preview {
  padding: 4px 14px; border-radius: 16px;
  font-size: 13px; font-weight: 600;
  border: 1px solid rgba(0,0,0,0.1);
}

.contrast-grid { display: flex; flex-direction: column; gap: 8px; }
.contrast-item {
  display: flex; justify-content: space-between;
  padding: 10px 14px; background: #fafafa; border-radius: 8px;
  font-size: 13px; color: #555;
}
.contrast-item .pass { color: #2E7D32; font-weight: 700; }
.contrast-item .fail { color: #C62828; font-weight: 700; }
</style>