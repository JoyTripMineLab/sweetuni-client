<!-- 喜事片场 · 角色设定（预设主角 + 自定义） -->
<template>
  <div class="roles">
    <div class="hint">角色设定写清「外貌 + 服装 + 动作方式」，全片保持一致。选定后会写进提示词的【固定角色】。</div>

    <div v-for="r in studio.roles" :key="r.id" class="role-card" :class="{ on: activeId === r.id }">
      <div class="rc-head">
        <div class="rc-name">{{ r.name }} <span v-if="r.tag" class="rc-tag">{{ r.tag }}</span></div>
        <button v-if="!r.builtin" class="mini danger" @click="remove(r)">删除</button>
      </div>
      <div class="rc-desc">{{ r.desc }}</div>
      <div class="rc-actions">
        <button class="mini primary" @click="apply(r)">{{ activeId === r.id ? '已设为当前主角' : '设为当前主角' }}</button>
        <button class="mini" @click="copyRole(r)">复制设定</button>
      </div>
    </div>

    <div class="add">
      <div class="add-title">新建角色</div>
      <input v-model="form.name" class="inp" placeholder="角色名，如：新娘 · 中式秀禾" />
      <textarea v-model="form.desc" class="area" rows="3" placeholder="外貌、动作与服饰：如 20 多岁新娘，白纱长拖尾，盘发别金饰，动作轻缓，全程保持服装与发型一致"></textarea>
      <button class="btn primary" @click="add">添加到角色库</button>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { showToast } from 'vant'
import { studio, currentWork, touch, saveStudio, uid } from '../../composables/useStudioStore'

const activeId = computed(() => currentWork() ? currentWork().hero.presetId : '')
const form = reactive({ name: '', desc: '' })
const role = ref(null)

function apply(r) {
  const w = currentWork()
  if (!w) { showToast({ message: '先到首页选一套模板开工', duration: 1600 }); return }
  w.hero.presetId = r.id
  w.hero.desc = r.desc
  if (!w.hero.name) w.hero.name = r.name
  touch(w)
  showToast({ message: '已设为「' + r.name + '」', duration: 1400 })
}
async function copyRole(r) {
  try { await navigator.clipboard.writeText(r.desc); showToast({ message: '角色设定已复制', duration: 1200 }) }
  catch (e) { showToast({ message: '复制失败', duration: 1200 }) }
}
function add() {
  if (!form.name.trim() || !form.desc.trim()) { showToast({ message: '角色名和设定都要填', duration: 1400 }); return }
  studio.roles.unshift({ id: uid(), name: form.name.trim(), desc: form.desc.trim(), tag: '自定义' })
  form.name = ''
  form.desc = ''
  saveStudio()
  showToast({ message: '已添加到角色库', duration: 1200 })
}
function remove(r) {
  const i = studio.roles.findIndex((x) => x.id === r.id)
  if (i >= 0) studio.roles.splice(i, 1)
  saveStudio()
}
</script>

<style scoped>
.hint { font-size: 12px; color: #8d7a72; line-height: 1.6; background: #fff; border: 1px solid #f2e7e2; border-radius: 10px; padding: 10px 12px; margin-bottom: 12px; }
.role-card { background: #fff; border: 1px solid #f2e7e2; border-radius: 12px; padding: 12px; margin-bottom: 10px; }
.role-card.on { border-color: #e5a79c; background: #fffaf8; }
.rc-head { display: flex; align-items: center; justify-content: space-between; }
.rc-name { font-size: 14px; font-weight: 700; color: #3a2b26; }
.rc-tag { font-size: 10px; background: #fdf3e2; color: #b3832f; padding: 1px 6px; border-radius: 6px; margin-left: 4px; }
.rc-desc { font-size: 12px; color: #7d6b63; line-height: 1.6; margin-top: 6px; }
.rc-actions { display: flex; gap: 8px; margin-top: 10px; }
.mini { border: 1px solid #eddcd4; background: #fff; color: #7a5a4e; font-size: 11px; padding: 5px 10px; border-radius: 8px; }
.mini.primary { background: #c8382f; border-color: #c8382f; color: #fff; }
.mini.danger { color: #c8382f; border-color: #f4d6d2; }
.add { background: #fff; border: 1px solid #f2e7e2; border-radius: 12px; padding: 12px; margin-top: 16px; }
.add-title { font-size: 14px; font-weight: 700; color: #3a2b26; margin-bottom: 8px; }
.inp, .area { width: 100%; border: 1px solid #eddcd4; border-radius: 8px; padding: 9px 10px; font-size: 13px; color: #3a2b26; margin-bottom: 8px; outline: none; background: #fffaf8; font-family: inherit; }
.btn { width: 100%; border: none; border-radius: 10px; padding: 11px; font-size: 14px; font-weight: 600; }
.btn.primary { background: #c8382f; color: #fff; }
</style>
