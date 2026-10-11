<!--
  TagInput.vue · 发布页标签输入组件
  未央 2026-10-12 · P2-4-3 子组件拆分(从 GoodItemPublish.vue 抽离)
  
  Props:
    tags         当前标签数组(双向绑定)
    suggestions  推荐标签数组
    maxTags      最多标签数(默认 10)
    placeholder 输入框占位符
  
  Emits:
    add(tag)   添加新标签
    remove(idx) 移除标签
-->
<template>
  <div class="gi-tags-row">
    <span
      v-for="(tag, idx) in tags"
      :key="idx"
      class="gi-tag"
    >
      #{{ tag }}
      <span class="gi-tag-remove" @click="emit('remove', idx)">×</span>
    </span>
    <input
      v-model="inputText"
      class="gi-tag-input"
      :placeholder="placeholder"
      @keyup.enter="handleAdd"
      @blur="handleAdd"
    />
  </div>
  <div v-if="suggestions && suggestions.length" class="gi-tag-suggest">
    <span class="gi-tag-suggest-label">推荐:</span>
    <span
      v-for="s in suggestions"
      :key="s"
      class="gi-tag-suggest-item"
      @click="addSuggestion(s)"
    >
      #{{ s }}
    </span>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  tags: { type: Array, required: true },
  suggestions: { type: Array, default: () => [] },
  maxTags: { type: Number, default: 10 },
  placeholder: { type: String, default: '+ 自定义' }
})

const emit = defineEmits(['add', 'remove'])

const inputText = ref('')

function handleAdd() {
  const v = inputText.value.trim().replace(/^#/, '')
  if (v && !props.tags.includes(v) && props.tags.length < props.maxTags) {
    emit('add', v)
  }
  inputText.value = ''
}

function addSuggestion(s) {
  if (!props.tags.includes(s) && props.tags.length < props.maxTags) {
    emit('add', s)
  }
}
</script>
