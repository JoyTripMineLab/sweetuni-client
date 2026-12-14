<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

import { safeBack } from '../utils/safeStorage'
const router = useRouter()
// 经典情诗 / 喜文（沐燊 5/15 交付内容 · 28 首选 12 首）
const works = ref([
  {
    id: 1,
    title: '关雎',
    author: '诗经·周南',
    dynasty: '先秦',
    excerpt: '关关雎鸠，在河之洲。窈窕淑女，君子好逑。',
    tag: '经典',
    hot: true
  },
  {
    id: 2,
    title: '蒹葭',
    author: '诗经·秦风',
    dynasty: '先秦',
    excerpt: '蒹葭苍苍，白露为霜。所谓伊人，在水一方。',
    tag: '经典'
  },
  {
    id: 3,
    title: '鹊桥仙·纤云弄巧',
    author: '秦观',
    dynasty: '宋',
    excerpt: '两情若是久长时，又岂在朝朝暮暮。',
    tag: '七夕'
  },
  {
    id: 4,
    title: '上邪',
    author: '汉乐府',
    dynasty: '汉',
    excerpt: '山无陵，江水为竭。冬雷震震，夏雨雪。天地合，乃敢与君绝。',
    tag: '誓言',
    hot: true
  },
  {
    id: 5,
    title: '静女',
    author: '诗经·邶风',
    dynasty: '先秦',
    excerpt: '静女其姝，俟我于城隅。爱而不见，搔首踟蹰。',
    tag: '经典'
  },
  {
    id: 6,
    title: '子衿',
    author: '诗经·郑风',
    dynasty: '先秦',
    excerpt: '青青子衿，悠悠我心。纵我不往，子宁不嗣音？',
    tag: '相思'
  },
  {
    id: 7,
    title: '卜算子·我住长江头',
    author: '李之仪',
    dynasty: '宋',
    excerpt: '我住长江头，君住长江尾。日日思君不见君，共饮长江水。',
    tag: '相思'
  },
  {
    id: 8,
    title: '锦瑟',
    author: '李商隐',
    dynasty: '唐',
    excerpt: '此情可待成追忆？只是当时已惘然。',
    tag: '追忆'
  },
  {
    id: 9,
    title: '离思五首·其四',
    author: '元稹',
    dynasty: '唐',
    excerpt: '曾经沧海难为水，除却巫山不是云。',
    tag: '誓言',
    hot: true
  },
  {
    id: 10,
    title: '鹊桥仙·七夕',
    author: '范成大',
    dynasty: '宋',
    excerpt: '双星良夜，耕慵织懒，应被群仙相妒。',
    tag: '七夕'
  },
  {
    id: 11,
    title: '南有嘉鱼',
    author: '诗经·小雅',
    dynasty: '先秦',
    excerpt: '南有樛木，甘瓠累之。君子有酒，嘉宾式燕绥之。',
    tag: '宴飨'
  },
  {
    id: 12,
    title: '桃夭',
    author: '诗经·周南',
    dynasty: '先秦',
    excerpt: '桃之夭夭，灼灼其华。之子于归，宜其室家。',
    tag: '婚嫁',
    hot: true
  }
])

const activeTag = ref('全部')
const tags = ['全部', '经典', '相思', '誓言', '七夕', '婚嫁', '宴飨', '追忆']

const filtered = ref(works.value)

function setTag(t) {
  activeTag.value = t
  if (t === '全部') filtered.value = works.value
  else filtered.value = works.value.filter(w => w.tag === t)
}

const current = ref(null)
function read(w) {
  current.value = w
}
function close() {
  current.value = null
}

onMounted(() => {
  document.title = '喜阅 · 甜蜜联盟'
})
</script>

<template>
  <div class="works-page">
    <van-nav-bar title="喜阅 · 经典情诗" left-arrow @click-left="safeBack(router)" />

    <!-- 头部文案 -->
    <div class="header-poem">
      <div style="font-size: 28px;">📜</div>
      <div style="font-size: 14px; line-height: 1.6; color: var(--xi-ink-500); margin-top: 8px;">
        喜事文化，<br>从一首诗开始。
      </div>
    </div>

    <!-- 标签栏 -->
    <div class="tag-bar">
      <span v-for="t in tags" :key="t" class="tag" :class="{active: activeTag === t}" @click="setTag(t)">{{ t }}</span>
    </div>

    <!-- 诗词卡片 -->
    <div class="works-list">
      <div v-for="w in filtered" :key="w.id" class="work-card" @click="read(w)">
        <div class="work-header">
          <span class="work-dynasty">{{ w.dynasty }}</span>
          <span v-if="w.hot" class="hot-tag">🔥 经典</span>
        </div>
        <div class="work-title">{{ w.title }}</div>
        <div class="work-author">{{ w.author }}</div>
        <div class="work-excerpt">{{ w.excerpt }}</div>
        <div class="work-tag">{{ w.tag }}</div>
      </div>
    </div>

    <!-- 全文弹窗 -->
    <div v-if="current" class="modal-overlay" @click.self="close">
      <div class="modal">
        <div class="modal-dynasty">{{ current.dynasty }} · {{ current.author }}</div>
        <div class="modal-title">{{ current.title }}</div>
        <div class="modal-content">{{ current.excerpt }}</div>
        <div style="text-align: center; margin-top: 24px;">
          <button class="close-btn" @click="close">收卷</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.works-page { background: #faf6f0; min-height: 100vh; padding-bottom: 20px; }
.header-poem {
  text-align: center;
  padding: 24px 20px;
  background: linear-gradient(135deg, #fff8e7, #faf6f0);
}
.tag-bar {
  display: flex; gap: 8px;
  padding: 12px 16px;
  background: white;
  overflow-x: auto;
  border-bottom: 1px solid #f0e8d8;
}
.tag {
  padding: 5px 12px;
  border-radius: 14px;
  font-size: 12px;
  color: var(--xi-ink-400);
  background: #f5f0e6;
  white-space: nowrap;
  flex-shrink: 0;
}
.tag.active { background: #c2185b; color: white; }

.works-list { padding: 16px; }
.work-card {
  background: #fff;
  border-radius: 8px;
  padding: 18px;
  margin-bottom: 12px;
  border: 1px solid #f0e8d8;
  position: relative;
  transition: transform .15s;
}
.work-card:active { transform: scale(0.98); }
.work-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
.work-dynasty { font-size: 11px; color: var(--xi-ink-300); }
.hot-tag { font-size: 11px; color: #ff4757; }
.work-title { font-size: 20px; font-weight: 700; color: #2a2a2a; margin-bottom: 4px; }
.work-author { font-size: 13px; color: var(--xi-ink-400); margin-bottom: 10px; }
.work-excerpt {
  font-size: 14px;
  line-height: 1.8;
  color: #444;
  font-family: "STKaiti", "KaiTi", serif;
  letter-spacing: 0.5px;
}
.work-tag {
  position: absolute;
  top: 14px;
  right: 14px;
  font-size: 10px;
  color: #c2185b;
  background: #fce4ec;
  padding: 2px 6px;
  border-radius: 3px;
}

.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; padding: 20px;
}
.modal {
  background: #fff8e7;
  border: 2px solid #d4a14a;
  border-radius: 8px;
  padding: 32px 24px;
  width: 100%; max-width: 360px;
  position: relative;
  box-shadow: 0 8px 32px rgba(212,161,74,0.3);
}
.modal-dynasty { font-size: 12px; color: var(--xi-ink-400); text-align: center; margin-bottom: 8px; }
.modal-title { font-size: 28px; font-weight: 700; text-align: center; margin-bottom: 20px; color: #2a2a2a; }
.modal-content {
  font-size: 18px;
  line-height: 2;
  text-align: center;
  color: #2a2a2a;
  font-family: "STKaiti", "KaiTi", serif;
  letter-spacing: 1px;
}
.close-btn {
  background: #c2185b;
  color: white;
  border: none;
  padding: 8px 32px;
  border-radius: 16px;
  font-size: 13px;
}
</style>