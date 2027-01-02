<!--
  Studio.vue · 喜事片场（2027-01-02 沐燊拍板：/studio，整体复刻 www.kingalexren.com 整套能力）
  5 tab：创作首页 / 作品库 / 免费模板 / 角色设定 / 商城
  纯前端 P0：不联网，作品存 localStorage（比参考站多存一层，刷新不丢）
-->
<template>
  <div class="studio-page">
    <header class="studio-head">
      <button class="head-back" type="button" @click="goBack">
        <van-icon name="arrow-left" size="18" />
      </button>
      <div class="head-title">喜事片场</div>
      <div class="head-search">
        <van-icon name="search" size="15" />
        <input v-model="studio.query" placeholder="搜模板 / 作品" />
      </div>
    </header>

    <nav class="studio-tabs">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        class="tab-btn"
        :class="{ on: studio.tab === t.key }"
        @click="switchTab(t.key)"
      >{{ t.label }}</button>
    </nav>

    <main class="studio-body">
      <StudioEditor v-if="studio.tab === 'editor'" />
      <StudioHome v-else-if="studio.tab === 'home'" />
      <StudioWorks v-else-if="studio.tab === 'works'" />
      <StudioTemplates v-else-if="studio.tab === 'templates'" />
      <StudioRoles v-else-if="studio.tab === 'roles'" />
      <StudioShop v-else-if="studio.tab === 'shop'" />
    </main>
  </div>
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import StudioHome from '../components/studio/StudioHome.vue'
import StudioWorks from '../components/studio/StudioWorks.vue'
import StudioTemplates from '../components/studio/StudioTemplates.vue'
import StudioRoles from '../components/studio/StudioRoles.vue'
import StudioShop from '../components/studio/StudioShop.vue'
import StudioEditor from '../components/studio/StudioEditor.vue'
import { studio, loadStudio, saveStudio } from '../composables/useStudioStore'

const router = useRouter()
const tabs = [
  { key: 'home', label: '创作首页' },
  { key: 'works', label: '作品库' },
  { key: 'templates', label: '免费模板' },
  { key: 'roles', label: '角色设定' },
  { key: 'shop', label: '商城' },
]

function switchTab(key) {
  studio.tab = key
  saveStudio()
  window.scrollTo(0, 0)
}

function goBack() {
  if (studio.tab === 'editor') { switchTab('home'); return }
  if (window.history.length > 1) router.back()
  else router.push('/')
}

onMounted(() => { loadStudio() })
watch(() => studio.tab, () => saveStudio())
</script>

<style scoped>
.studio-page { min-height: 100vh; background: #faf7f5; padding-bottom: 40px; }
.studio-head {
  position: sticky; top: 0; z-index: 20;
  display: flex; align-items: center; gap: 10px;
  padding: 12px 14px; background: #fff; border-bottom: 1px solid #f0e7e3;
}
.head-back { border: none; background: #f7efec; width: 32px; height: 32px; border-radius: 50%; color: #8a5a4a; display: flex; align-items: center; justify-content: center; }
.head-title { font-size: 16px; font-weight: 700; color: #3a2b26; white-space: nowrap; }
.head-search { flex: 1; display: flex; align-items: center; gap: 6px; background: #f6f1ef; border-radius: 18px; padding: 6px 12px; color: #b09890; min-width: 0; }
.head-search input { flex: 1; border: none; background: transparent; outline: none; font-size: 13px; color: #3a2b26; min-width: 0; }
.studio-tabs { position: sticky; top: 57px; z-index: 19; display: flex; gap: 8px; padding: 10px 14px; background: #fff; overflow-x: auto; border-bottom: 1px solid #f0e7e3; }
.tab-btn { flex: 0 0 auto; border: none; background: #f7f1ee; color: #8a6a5e; font-size: 13px; padding: 7px 14px; border-radius: 16px; }
.tab-btn.on { background: #c8382f; color: #fff; font-weight: 600; }
.studio-body { padding: 14px; }
</style>
