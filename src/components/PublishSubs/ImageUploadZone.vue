<!--
  ImageUploadZone.vue · 发布页 9 图上传组件
  未央 2026-10-12 · P2-4-3b: 9 图上传子组件拆分(从 GoodItemPublish.vue 抽离)
  
  包含: 3 个 zone (主视觉/多角度/细节) + 9 图槽位 + 拖拽预览 + 删除 + 缩放
  
  Props:
    images          图片 URL 数组(reactive,长度 10,index 0-9)
    uploadZones     zone 配置数组(main/angle/detail)
    detailTemplate  细节区当前模板(1 或 3)
    offsets         拖拽位置 reactive 对象
  
  Emits:
    remove-image(idx)       删除图片
    offset-update(idx, evt) 拖拽位置变化
    slot-click(idx)         点击槽位(触发文件选择)
    preview(idx)            放大预览
    template-toggle()       细节模板切换
-->
<template>
  <div class="gi-zone-list">
    <div v-for="zone in uploadZones" :key="zone.key" class="gi-zone">
      <div class="gi-zone-label">
        <span class="gi-zone-dot" :class="zone.dotClass"></span>
        <h5>{{ zone.title }}</h5>
        <p>{{ zone.hint }}</p>
        <button v-if="zone.key === 'detail'" class="gi-template-toggle" @click="emit('template-toggle')">
          {{ detailTemplateLabel }}
        </button>
        <label v-if="zone.key === 'angle'" class="gi-watermark-toggle">
          <input type="checkbox" :checked="watermarkEnabled" @change="emit('watermark-toggle', $event.target.checked)" />
          <span>水印</span>
        </label>
      </div>

      <!-- 模板 1: 横向 banner 3列 -->
      <div v-if="zone.key === 'detail' && detailTemplate === 1" class="gi-zone-grid gi-zone-grid--banner">
        <div
          v-for="slotIdx in zone.slots"
          :key="slotIdx"
          class="gi-slot gi-slot--banner"
          :class="{ filled: !!images[slotIdx - 1] }"
          @click="emit('slot-click', slotIdx - 1)"
        >
          <span class="gi-slot-num">{{ slotIdx }}</span>
          <span v-if="zone.slotType" class="gi-slot-type" :class="zone.slotType">{{ zone.slotLabel }}</span>
          <DraggableImage
            v-if="images[slotIdx - 1]"
            :src="images[slotIdx - 1]"
            container-height="72px"
            :initial-x="offsets[slotIdx - 1]?.x || 0"
            :initial-y="offsets[slotIdx - 1]?.y || 0"
            :draggable="true"
            @update="emit('offset-update', slotIdx - 1, $event)"
          />
          <div v-else class="gi-slot-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            <span class="gi-slot-label">上传</span>
          </div>
          <span v-if="images[slotIdx - 1]" class="gi-slot-remove" @click.stop="emit('remove-image', slotIdx - 1)">×</span>
        </div>
      </div>

      <!-- 默认网格（主视觉 3:4 / 多角度 1:1 / 细节模板2 1:1） -->
      <div v-else-if="!(zone.key === 'detail' && detailTemplate === 3)" class="gi-zone-grid" :class="zone.gridClass">
        <div
          v-for="slotIdx in zone.slots"
          :key="slotIdx"
          class="gi-slot"
          :class="[zone.slotClass, { filled: !!images[slotIdx - 1] }]"
          @click="emit('slot-click', slotIdx - 1)"
        >
          <span class="gi-slot-num">{{ slotIdx }}</span>
          <span v-if="zone.slotType" class="gi-slot-type" :class="zone.slotType">{{ zone.slotLabel }}</span>
          <DraggableImage
            v-if="images[slotIdx - 1]"
            :src="images[slotIdx - 1]"
            container-height="100%"
            :initial-x="offsets[slotIdx - 1]?.x || 0"
            :initial-y="offsets[slotIdx - 1]?.y || 0"
            :draggable="true"
            @update="emit('offset-update', slotIdx - 1, $event)"
          />
          <div v-else class="gi-slot-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            <span class="gi-slot-label">上传</span>
          </div>
          <span v-if="images[slotIdx - 1]" class="gi-slot-remove" @click.stop="emit('remove-image', slotIdx - 1)">×</span>
          <div v-if="zone.key === 'main' && images[slotIdx - 1] && watermarkEnabled" class="gi-slot-watermark">
            520.baby 甜蜜联盟
          </div>
          <button v-if="images[slotIdx - 1]" class="gi-slot-zoom" @click.stop="emit('preview', slotIdx - 1)" title="放大预览">🔍</button>
        </div>
      </div>

      <!-- 模板 3: 7-9 图文左右交替 -->
      <div v-if="zone.key === 'detail' && detailTemplate === 3" class="gi-detail-rows">
        <div v-for="(slotIdx, i) in zone.slots" :key="slotIdx"
             class="gi-detail-row"
             :class="{ 'gi-detail-row--right': i % 2 === 1 }">
          <div class="gi-slot gi-slot--detail" :class="{ filled: !!images[slotIdx - 1] }" @click="emit('slot-click', slotIdx - 1)">
            <span class="gi-slot-num">{{ slotIdx }}</span>
            <span class="gi-slot-type t-detail">细节</span>
            <DraggableImage
              v-if="images[slotIdx - 1]"
              :src="images[slotIdx - 1]"
              container-height="100%"
              :initial-x="offsets[slotIdx - 1]?.x || 0"
              :initial-y="offsets[slotIdx - 1]?.y || 0"
              :draggable="true"
              @update="emit('offset-update', slotIdx - 1, $event)"
            />
            <div v-else class="gi-slot-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              <span class="gi-slot-label">上传</span>
            </div>
            <span v-if="images[slotIdx - 1]" class="gi-slot-remove" @click.stop="emit('remove-image', slotIdx - 1)">×</span>
          </div>
          <div class="gi-detail-comment">
            <div class="gi-comment-badge">细节描述</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import DraggableImage from '../DraggableImage.vue'

const props = defineProps({
  images: { type: Array, required: true },
  uploadZones: { type: Array, required: true },
  detailTemplate: { type: Number, default: 1 },
  offsets: { type: Object, default: () => ({}) },
  watermarkEnabled: { type: Boolean, default: true }
})

const emit = defineEmits([
  'remove-image',
  'offset-update',
  'slot-click',
  'preview',
  'template-toggle',
  'watermark-toggle'
])

const detailTemplateLabels = {
  1: '横版 banner',
  3: '图文交替'
}

const detailTemplateLabel = computed(() => detailTemplateLabels[props.detailTemplate] || '横版 banner')
</script>
