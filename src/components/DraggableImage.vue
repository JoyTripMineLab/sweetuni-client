<!-- 拖拽图片组件（沐燊 7/12 23:50 商家增强：拖拽编辑器 + 用户端静态锁定） -->
<!-- 文档依据：图7-10 细节长图类，禁止后台裁切，商家端可拖拽，用户端静态锁定 -->
<!-- 规则：object-fit: none 不压缩，position absolute + transform translate 定位 -->
<template>
  <div
    ref="containerRef"
    class="draggable-img"
    :class="{ 'is-draggable': draggable, 'is-loaded': isLoaded }"
    :style="{ height: containerHeight, overflow: 'hidden' }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  >
    <!-- 图片层：用 transform translate 定位 -->
    <img
      ref="imgRef"
      :src="src"
      class="draggable-img__el"
      :style="imgStyle"
      alt=""
      draggable="false"
      @load="onImgLoad"
      @dragstart.prevent
    />

    <!-- 占位 -->
    <div v-if="!src" class="draggable-img__placeholder">
      <slot name="placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
      </slot>
    </div>

    <!-- 重置按钮（仅商家端可拖拽时显示） -->
    <button
      v-if="draggable && (offsetX !== 0 || offsetY !== 0)"
      class="draggable-img__reset"
      @click.stop="resetOffset"
      title="重置位置"
    >
      ⟲
    </button>

    <!-- 拖拽模式提示 -->
    <div v-if="draggable && src && isLoaded" class="draggable-img__hint">
      <span>拖动调整位置</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  // 容器高度(像素或字符串如 '72px')
  containerHeight: { type: String, default: '72px' },
  // 容器宽度(默认 100%)
  containerWidth: { type: String, default: '100%' },
  // 是否可拖拽（商家端 true / 用户端 false）
  draggable: { type: Boolean, default: false },
  // 初始偏移（用户端读取数据库存储的偏移）
  initialX: { type: Number, default: 0 },
  initialY: { type: Number, default: 0 },
  // 是否限制在可视框内
  bounded: { type: Boolean, default: true },
})

const emit = defineEmits(['update', 'change'])

const imgRef = ref(null)
const containerRef = ref(null)
const isLoaded = ref(false)
const naturalW = ref(0)
const naturalH = ref(0)
const containerW = ref(0)
const containerH = ref(0)

// 偏移量（像素）
const offsetX = ref(props.initialX)
const offsetY = ref(props.initialY)

// 拖拽状态
const isDragging = ref(false)
const dragStartX = ref(0)
const dragStartY = ref(0)
const dragOriginX = ref(0)
const dragOriginY = ref(0)

// 计算图片渲染尺寸（自然像素，不压缩）
const renderedSize = computed(() => ({
  width: naturalW.value,
  height: naturalH.value,
}))

// 计算最大偏移（防止图片超出可视框）
const maxOffset = computed(() => {
  if (!props.bounded) return { x: Infinity, y: Infinity }
  return {
    x: Math.max(0, (renderedSize.value.width - containerW.value) / 2),
    y: Math.max(0, (renderedSize.value.height - containerH.value) / 2),
  }
})

// 图片样式
const imgStyle = computed(() => {
  const { width, height } = renderedSize.value
  if (!width || !height) return { opacity: 0 }
  // 计算缩放比例（图片要至少覆盖容器，不留空白）
  const scaleX = (containerW.value * 1.5) / width
  const scaleY = (containerH.value * 1.5) / height
  const scale = Math.max(scaleX, scaleY, 1) // 至少覆盖 1.5 倍容器，确保可拖拽
  // 居中 + 应用 transform
  const tx = offsetX.value
  const ty = offsetY.value
  return {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: `${width}px`,
    height: `${height}px`,
    transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(${scale})`,
    transformOrigin: 'center center',
    maxWidth: 'none',       // 重要：不压缩
    maxHeight: 'none',      // 重要：不压缩
    objectFit: 'none',      // 文档要求：不压缩
    userSelect: 'none',
    WebkitUserSelect: 'none',
    touchAction: props.draggable ? 'none' : 'auto',
    pointerEvents: props.draggable ? 'auto' : 'none', // 用户端不可交互
    cursor: props.draggable ? (isDragging.value ? 'grabbing' : 'grab') : 'default',
  }
})

function measureContainer() {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  containerW.value = rect.width
  containerH.value = rect.height
}

function onImgLoad() {
  if (!imgRef.value) return
  naturalW.value = imgRef.value.naturalWidth
  naturalH.value = imgRef.value.naturalHeight
  measureContainer()
  isLoaded.value = true
  // 校正初始偏移在边界内
  clampOffset()
  emit('load', { width: naturalW.value, height: naturalH.value })
}

function clampOffset() {
  if (!props.bounded) return
  offsetX.value = Math.max(-maxOffset.value.x, Math.min(maxOffset.value.x, offsetX.value))
  offsetY.value = Math.max(-maxOffset.value.y, Math.min(maxOffset.value.y, offsetY.value))
}

function resetOffset() {
  offsetX.value = 0
  offsetY.value = 0
  emit('update', { x: 0, y: 0 })
  emit('change', { x: 0, y: 0 })
}

// ===== 拖拽逻辑（pointer events 统一 touch + mouse） =====
function onPointerDown(e) {
  if (!props.draggable || !isLoaded.value) return
  isDragging.value = true
  dragStartX.value = e.clientX
  dragStartY.value = e.clientY
  dragOriginX.value = offsetX.value
  dragOriginY.value = offsetY.value
  // 捕获 pointer（避免拖出容器丢失事件）
  e.currentTarget?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e) {
  if (!isDragging.value || !props.draggable) return
  const dx = e.clientX - dragStartX.value
  const dy = e.clientY - dragStartY.value
  let newX = dragOriginX.value + dx
  let newY = dragOriginY.value + dy
  if (props.bounded) {
    newX = Math.max(-maxOffset.value.x, Math.min(maxOffset.value.x, newX))
    newY = Math.max(-maxOffset.value.y, Math.min(maxOffset.value.y, newY))
  }
  offsetX.value = newX
  offsetY.value = newY
}

function onPointerUp(e) {
  if (!isDragging.value) return
  isDragging.value = false
  e.currentTarget?.releasePointerCapture?.(e.pointerId)
  emit('update', { x: offsetX.value, y: offsetY.value })
  emit('change', { x: offsetX.value, y: offsetY.value })
}

// 监听外部传入的 initialX/Y 变化
watch(() => [props.initialX, props.initialY], ([nx, ny]) => {
  offsetX.value = nx || 0
  offsetY.value = ny || 0
  clampOffset()
})

// 窗口尺寸变化重新测量
onMounted(() => {
  measureContainer()
  window.addEventListener('resize', measureContainer)
  if (imgRef.value?.complete && imgRef.value.naturalWidth) {
    onImgLoad()
  }
})
</script>

<style scoped>
.draggable-img {
  position: relative;
  width: 100%;
  background: #f5f5f5;
  border-radius: 0;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
}
.draggable-img.is-draggable {
  cursor: grab;
}
.draggable-img.is-draggable:active,
.draggable-img.is-draggable.is-loaded {
  /* 提示可拖拽 */
}

.draggable-img__el {
  display: block;
  pointer-events: none; /* 避免 img 自身拦截事件 */
}

.draggable-img__placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #aaa;
}
.draggable-img__placeholder svg {
  width: 28px;
  height: 28px;
}

.draggable-img__reset {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0,0,0,0.6);
  color: #fff;
  border: none;
  font-size: 14px;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.draggable-img__hint {
  position: absolute;
  bottom: 6px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0,0,0,0.55);
  color: #fff;
  padding: 3px 10px;
  border-radius: 10px;
  font-size: 10px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s;
}
.draggable-img.is-draggable.is-loaded:hover .draggable-img__hint {
  opacity: 1;
}
</style>