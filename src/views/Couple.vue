<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getJoyEvents } from '../api/joy.js'
import { safeJsonParse, safeJsonSet, safeBack } from '../utils/safeStorage'

// 头条情侣 · 甜蜜联盟
// 当前周期：每周轮换展示

const router = useRouter()

const thisWeek = ref({
  no: '第 12 周',
  range: '2026-06-22 ~ 2026-06-28',
  couples: [
    {
      rank: 1,
      names: '阿泽 & 阿宁',
      city: '南阳',
      story: '他从修车行老板变成她的专属司机。她说"我就想嫁个踏实的人"。三年了，他每天送她上下班，没请过一次假。',
      storyIcon: '🚗',
      date: '2024-09-09',
      votes: 12_394,
      tag: '朴实守护',
      photos: ['💍', '🌻', '🍜']
    },
    {
      rank: 2,
      names: '程序员老周 & 小学苗苗',
      city: '深圳',
      story: '他写代码的时候，她在旁批作业。最美的情话是 1 万次 git commit 之后的"我愿意"。',
      storyIcon: '💻',
      date: '2024-10-20',
      votes: 9_823,
      tag: '同行同行',
      photos: ['⌨️', '📚', '🌿']
    },
    {
      rank: 3,
      names: '喜盟 · 集体婚礼 50 对',
      city: '南阳',
      story: '5 月 20 日，50 对新人在南阳府衙共结连理。其中一对是相恋 21 年的青梅竹马。',
      storyIcon: '🏯',
      date: '2026-05-20',
      votes: 18_293,
      tag: '集体婚礼',
      photos: ['🏯', '💐', '🎎']
    },
    {
      rank: 4,
      names: '海归阿楠 & 律师 Tara',
      city: '上海',
      story: '英国回来的他和女律师。在一起后她说"我从打官司变成打离婚案，变成打一辈子有孩子的事情"。',
      storyIcon: '⚖️',
      date: '2024-11-08',
      votes: 7_512,
      tag: '双向奔赴',
      photos: ['🍵', '📜', '🌸']
    },
    {
      rank: 5,
      names: '李师傅 & 春梅',
      city: '郑州',
      story: '李师傅是焊工，春梅是超市收银。结婚那天他自己做的不锈钢婚车，成了全城热搜。',
      storyIcon: '🔧',
      date: '2024-12-25',
      votes: 6_842,
      tag: '手工匠心',
      photos: ['🔧', '🚐', '💐']
    },
    {
      rank: 6,
      names: '贝贝 & 大熊',
      city: '杭州',
      story: '异地 4 年，她每次飞过去他都会做一桌菜。他厨艺从"泡面"毕业到"米其林"。',
      storyIcon: '🍳',
      date: '2025-01-12',
      votes: 5_619,
      tag: '为爱下厨',
      photos: ['🍳', '🛬', '🌹']
    }
  ]
})

// 2026-07-12 修白屏:顶层 JSON.parse 用 safeJsonParse 兜底
const votedSet = ref(new Set(safeJsonParse('couple_votes', [])))

function vote(c) {
  const key = `${c.rank}`
  const s = new Set(votedSet.value)
  if (s.has(key)) {
    s.delete(key)
    c.votes--
    showToast('已撤回投票')
  } else {
    s.add(key)
    c.votes++
    showToast({ message: `您为 ${c.names} 投了一票 💕`, duration: 1500 })
  }
  votedSet.value = s
  safeJsonSet('couple_votes', [...s])
}

function fmtNum(n) {
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

const showNominate = ref(false)
const nominate = ref({ names: '', city: '', story: '' })

function submitNominate() {
  if (!nominate.value.names || !nominate.value.story) {
    showToast('请写明新人名字和故事')
    return
  }
  showNominate.value = false
  nominate.value = { names: '', city: '', story: '' }
  showToast({ message: '已提交审核，下周头条见 💕', duration: 2000 })
}

async function fetchFromApi() {
  try {
    const res = await getJoyEvents({ joy_type: 'couple', sort: 'featured', limit: 30 })
    if (res.code === 0 && res.data.list && res.data.list.length > 0) {
      thisWeek.value.couples = res.data.list.map(j => ({
        rank: 0, names: '情侣 #' + j.id,
        city: j.location_city || '未知',
        story: j.content || j.title,
        storyIcon: '💑', date: j.joy_time || j.created_at,
        votes: j.like_count || 0, tag: '甜蜜',
        photos: ['💍', '🌻', '🍜']
      }))
      return true
    }
  } catch (e) { console.log('couple feed fetch failed, fallback to local:', e.message) }
  return false
}

onMounted(async () => {
  await fetchFromApi()
  document.title = '头条情侣 · 甜蜜联盟'
})
</script>

<template>
  <div class="couple-page">
    <van-nav-bar title="头条情侣" left-arrow @click-left="safeBack(router)">
      <template #right>
        <van-icon name="plus" size="18" @click="showNominate = true" />
      </template>
    </van-nav-bar>

    <!-- 头图 + 周期 -->
    <div class="hero-banner">
      <div class="hero-icon">💞</div>
      <div class="hero-title">本周头条情侣</div>
      <div class="hero-week">{{ thisWeek.no }} · {{ thisWeek.range }}</div>
    </div>

    <!-- 排行榜 -->
    <div class="rank-list">
      <div v-for="c in thisWeek.couples" :key="c.rank" class="rank-card">
        <div class="rank-badge">No.{{ c.rank }}</div>
        <div class="rank-tag">{{ c.tag }}</div>
        <div class="rank-names">{{ c.names }}</div>
        <div class="rank-city">📍 {{ c.city }} · {{ c.date }} 喜结</div>
        <div class="rank-story">
          <span class="story-icon">{{ c.storyIcon }}</span>
          {{ c.story }}
        </div>
        <div class="rank-photos">
          <div v-for="p in c.photos" :key="p" class="photo-cell">{{ p }}</div>
        </div>
        <div class="rank-bottom">
          <div class="vote-count">💕 {{ fmtNum(c.votes) }} 人心动</div>
          <div
            class="vote-btn"
            :class="{ voted: votedSet.has(String(c.rank)) }"
            @click="vote(c)"
          >
            {{ votedSet.has(String(c.rank)) ? '❤️ 已投票' : '🤍 投一票' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 提名入口 -->
    <div class="nominate-section" @click="showNominate = true">
      <div class="nominate-card">
        <div class="nominate-icon">🌟</div>
        <div class="nominate-text">
          <div class="nominate-title">身边有动人爱情？</div>
          <div class="nominate-sub">推荐他们登上头条，温暖更多相信爱的人</div>
        </div>
        <div class="nominate-arrow">→</div>
      </div>
    </div>

    <!-- 提名弹层 -->
    <van-popup v-model:show="showNominate" position="bottom" round :style="{ maxHeight: '80vh' }">
      <div class="nominate-popup">
        <div class="popup-header">
          <span class="cancel" @click="showNominate = false">取消</span>
          <span class="title">推荐情侣</span>
          <span class="submit" @click="submitNominate">提交</span>
        </div>
        <p class="popup-tip">告诉我们 TA 的故事，被选中的会在下周头条展示 🌹</p>
        <van-cell-group inset>
          <van-field v-model="nominate.names" label="新人" placeholder="如：阿明 & 小桃" />
          <van-field v-model="nominate.city" label="城市" placeholder="所在城市" />
        </van-cell-group>
        <van-field
          v-model="nominate.story" type="textarea" rows="6"
          placeholder="TA 的故事：相识、相知、相守的任何片段..." maxlength="300"
          show-word-limit class="popup-text"
        />
      </div>
    </van-popup>
  </div>

    <div class="float-publish" @click="$router.push('/publish')">📝 我也要记录</div>
</template>

<style scoped>
.couple-page { background: linear-gradient(180deg, #fff0f5 0%, #fafafa 100%); min-height: 100vh; padding-bottom: 40px; }

.hero-banner {
  text-align: center;
  padding: 24px 16px;
  background: linear-gradient(135deg, #fce4ec, #fff3e0);
}
.hero-icon { font-size: 56px; margin-bottom: 6px; }
.hero-title {
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #e8477c, #c2185b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 4px;
}
.hero-week { font-size: 12px; color: #888; }

.rank-list { padding: 16px; display: flex; flex-direction: column; gap: 14px; }
.rank-card {
  background: white;
  border-radius: 16px;
  padding: 18px;
  position: relative;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  border: 1px solid #fce4ec;
}
.rank-card:nth-child(1) { background: linear-gradient(135deg, #fff8e1, #fff); border-color: #ffd700; }
.rank-card:nth-child(2) { background: linear-gradient(135deg, #f5f5f5, #fff); }
.rank-card:nth-child(3) { background: linear-gradient(135deg, #fff3e0, #fff); }

.rank-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 12px;
  background: linear-gradient(135deg, #e8477c, #c2185b);
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-weight: 600;
}
.rank-tag {
  display: inline-block;
  font-size: 11px;
  padding: 2px 8px;
  background: #fce4ec;
  color: #c2185b;
  border-radius: 8px;
  margin-bottom: 8px;
}
.rank-names {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.rank-city {
  font-size: 12px;
  color: #888;
  margin-bottom: 14px;
}
.rank-story {
  font-size: 14px;
  color: #555;
  line-height: 1.7;
  padding: 10px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 12px;
}
.story-icon { font-size: 20px; margin-right: 6px; }
.rank-photos {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}
.photo-cell {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #fce4ec, #fff);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
}
.rank-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px dashed #f5e1e8;
}
.vote-count { font-size: 13px; color: #888; }
.vote-btn {
  padding: 6px 16px;
  border-radius: 16px;
  background: #f5f5f5;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}
.vote-btn.voted { background: linear-gradient(135deg, #fce4ec, #fff); color: #c2185b; font-weight: 600; }

.nominate-section { padding: 0 16px 24px; }
.nominate-card {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(232, 71, 124, 0.08);
  cursor: pointer;
}
.nominate-icon { font-size: 32px; margin-right: 12px; }
.nominate-text { flex: 1; }
.nominate-title { font-size: 15px; color: #333; font-weight: 600; margin-bottom: 2px; }
.nominate-sub { font-size: 12px; color: #888; }
.nominate-arrow { font-size: 20px; color: #c2185b; }

.nominate-popup { background: white; padding-bottom: 20px; }
.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f5f5f5;
}
.cancel, .submit { font-size: 14px; color: #666; cursor: pointer; }
.submit { color: #e8477c; font-weight: 600; }
.title { font-size: 15px; font-weight: 600; color: #333; }
.popup-tip { padding: 16px; font-size: 13px; color: #888; }
.popup-text { margin: 12px 16px; }
</style>
