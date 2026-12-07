<template>
  <div ref="wrapperRef" class="lazy-image-wrapper" :style="{ backgroundColor: placeholderColor }">
    <!-- 加载动画层：三齿轮咬合（几何取自 cog-loading-animation，纯 CSS 驱动，不依赖 jQuery） -->
    <div v-if='status === "loading"' class="lazy-image-spinner">
      <div class="cog-loader" :style="{ '--cog-size': spinnerSize, '--cog-hole': placeholderColor }">
        <div class="cog cog--large">
          <span class="cog__tooth"></span>
          <span class="cog__tooth cog__tooth--b"></span>
          <span class="cog__tooth cog__tooth--c"></span>
          <span class="cog__hole"></span>
        </div>
        <div class="cog cog--medium">
          <span class="cog__tooth"></span>
          <span class="cog__tooth cog__tooth--b"></span>
          <span class="cog__tooth cog__tooth--c"></span>
          <span class="cog__hole"></span>
        </div>
        <div class="cog cog--small">
          <span class="cog__tooth"></span>
          <span class="cog__tooth cog__tooth--b"></span>
          <span class="cog__tooth cog__tooth--c"></span>
          <span class="cog__hole"></span>
        </div>
        <!-- 中心柔光圈：圆内清晰、圆外白雾弥散 -->
        <span class="cog-loader__glow"></span>
        <!-- 文案：齿轮组下方居中 -->
        <span class="cog-loader__text">loading</span>
      </div>
    </div>

    <!-- 真实图片 -->
    <img v-show="status === 'loaded'" :src="resolvedSrc || undefined" :alt="alt" class="lazy-image-real"
      :class="{ 'lazy-image-fade-in': status === 'loaded' }" @load="onLoad" @error="onError" />

    <!-- 图片加载完成后渲染的插槽内容 -->
    <slot v-if="status === 'loaded'" />

    <!-- 错误降级：loading 时三枚齿轮在咬合转动，失败时只剩一枚停在原地、从中裂开错位 -->
    <div v-if="status === 'error'" class="lazy-image-error" role="img"
      :aria-label="alt ? `${alt} 加载失败` : '图片加载失败'">
      <svg class="lazy-image-error__mark" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <clipPath :id="`${errorClipId}-l`">
            <path d="M -8 -8 H 27 L 23.5 18 L 33 27.5 L 25 43 L 29.5 62 H -8 Z" />
          </clipPath>
          <clipPath :id="`${errorClipId}-r`">
            <path d="M 29.4 -8 H 72 V 72 H 31.9 L 27.4 43 L 35.4 27.5 L 25.9 18 Z" />
          </clipPath>
        </defs>
        <!-- 裂缝：先画一道余温色细线，齿轮裂开后从缝隙里透出来 -->
        <path class="lazy-image-error__seam" d="M 27 2 L 23.5 18 L 33 27.5 L 25 43 L 29.5 62" />
        <!-- 左半块 -->
        <path class="lazy-image-error__half" :d="COG_PATH" :clip-path="`url(#${errorClipId}-l)`" fill-rule="evenodd" />
        <!-- 右半块：整体错开半个齿距 -->
        <path class="lazy-image-error__half lazy-image-error__half--right" :d="COG_PATH"
          :clip-path="`url(#${errorClipId}-r)`" fill-rule="evenodd" />
      </svg>
      <span class="lazy-image-error__text">加载失败</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string
    alt?: string
    placeholderColor?: string
    spinnerSize?: string // 齿轮组基准尺寸（大齿轮直径），整组等比缩放
    loadTimeout?: number
  }>(),
  {
    alt: '',
    placeholderColor: 'var(--deco-light)', // 跨主题固定浅色，暗色主题下不变深
    spinnerSize: '46px',
    loadTimeout: Number(import.meta.env.VITE_LAZY_IMAGE_LOAD_TIMEOUT) || 15000,
  },
)

const emit = defineEmits<{
  load: [event: Event]
  error: [event: Event]
  timeout: []
}>()

type Status = 'idle' | 'loading' | 'loaded' | 'error'

// 失败态齿轮外形（8 齿 + 中心孔，evenodd 挖空），与 loading 三齿轮同源几何
const COG_PATH =
  'M 27.56 13.52 L 28.8 6.7 A 25.5 25.5 0 0 1 35.2 6.7 L 36.44 13.52 A 19 19 0 0 1 41.93 15.8 ' +
  'L 47.63 11.85 A 25.5 25.5 0 0 1 52.15 16.37 L 48.2 22.07 A 19 19 0 0 1 50.48 27.56 ' +
  'L 57.3 28.8 A 25.5 25.5 0 0 1 57.3 35.2 L 50.48 36.44 A 19 19 0 0 1 48.2 41.93 ' +
  'L 52.15 47.63 A 25.5 25.5 0 0 1 47.63 52.15 L 41.93 48.2 A 19 19 0 0 1 36.44 50.48 ' +
  'L 35.2 57.3 A 25.5 25.5 0 0 1 28.8 57.3 L 27.56 50.48 A 19 19 0 0 1 22.07 48.2 ' +
  'L 16.37 52.15 A 25.5 25.5 0 0 1 11.85 47.63 L 15.8 41.93 A 19 19 0 0 1 13.52 36.44 ' +
  'L 6.7 35.2 A 25.5 25.5 0 0 1 6.7 28.8 L 13.52 27.56 A 19 19 0 0 1 15.8 22.07 ' +
  'L 11.85 16.37 A 25.5 25.5 0 0 1 16.37 11.85 L 22.07 15.8 Z ' +
  'M 40.6 32 A 8.6 8.6 0 1 0 23.4 32 A 8.6 8.6 0 1 0 40.6 32 Z'

// 同页多个实例时 clipPath id 不能重复
const errorClipId = `lazy-img-err-${Math.random().toString(36).slice(2, 8)}`

const status = ref<Status>('idle')
const resolvedSrc = ref('')
const wrapperRef = ref<HTMLDivElement | null>(null)
let observer: IntersectionObserver | null = null
let loadTimer: ReturnType<typeof setTimeout> | null = null

// [调试用] 本地模拟图片加载延时：进入视口后先保持 loading，延时结束才真正发起图片请求，
// 便于反复观察齿轮动画。改为 0 即恢复真实加载时序（调试完记得改回 0）。
const DEBUG_LOAD_DELAY = 0;
let debugDelayTimer: ReturnType<typeof setTimeout> | null = null

function clearLoadTimer() {
  if (loadTimer !== null) {
    clearTimeout(loadTimer)
    loadTimer = null
  }
  if (debugDelayTimer !== null) {
    clearTimeout(debugDelayTimer)
    debugDelayTimer = null
  }
}

function onLoad(e: Event) {
  clearLoadTimer()
  status.value = 'loaded'
  emit('load', e)
}

function onError(e: Event) {
  clearLoadTimer()
  status.value = 'error'
  emit('error', e)
}

function startLoad() {
  status.value = 'loading'
  clearLoadTimer()

  // 真正发起图片请求（赋值 src）并开始超时计时
  const beginRequest = () => {
    debugDelayTimer = null
    resolvedSrc.value = props.src
    loadTimer = setTimeout(() => {
      status.value = 'error'
      emit('timeout')
    }, props.loadTimeout)
  }

  // [调试用] 先吊住 loading 动画，延时后再请求真实图片
  if (DEBUG_LOAD_DELAY > 0) {
    debugDelayTimer = setTimeout(beginRequest, DEBUG_LOAD_DELAY)
  } else {
    beginRequest()
  }
}

onMounted(() => {
  if (!wrapperRef.value) return

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          startLoad()
          observer?.unobserve(entry.target)
          observer?.disconnect()
          observer = null
        }
      })
    },
    {
      rootMargin: '200px',
      threshold: 0,
    },
  )

  observer.observe(wrapperRef.value)
})

onUnmounted(() => {
  observer?.disconnect()
  clearLoadTimer()
})

watch(
  () => props.src,
  (newSrc) => {
    if (newSrc && newSrc !== resolvedSrc.value) {
      clearLoadTimer()
      status.value = 'idle'
      resolvedSrc.value = ''
      if (wrapperRef.value) {
        observer?.disconnect()
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                startLoad()
                observer?.unobserve(entry.target)
                observer?.disconnect()
                observer = null
              }
            })
          },
          { rootMargin: '200px', threshold: 0 },
        )
        observer.observe(wrapperRef.value)
      }
    }
  },
)
</script>

<style scoped lang="scss">
.lazy-image-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  container-type: inline-size; //声明为尺寸容器
}

.lazy-image-real {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
}

.lazy-image-real.lazy-image-fade-in {
  animation: lazy-image-fade-in 0.4s ease-in forwards;
}

.lazy-image-spinner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  z-index: 1;
  pointer-events: none;
}

/* 齿轮组：1 单位 = 大齿轮直径的 1/100，整体随 --cog-size 等比缩放；
   容器较小（图标、小封面）时按容器宽度收敛，避免溢出 */
.cog-loader {
  --cog-base: calc(var(--cog-size, 46px) / 100);
  --cog-unit: var(--cog-base);
  --cog-unit: min(var(--cog-base), 0.4cqw);
  --cog-duration: 10s;
  position: relative;
  flex: none;
  // 齿轮组 + 柔光圈 + 文案的整体外框（以单位计：164 × 244）
  width: calc(164 * var(--cog-unit));
  height: calc(244 * var(--cog-unit));

  // 中心柔光圈：圆内保持清晰，圆外以白色弥散压淡，边缘带内阴影暗角
  &__glow {
    display: block;
    position: absolute;
    top: calc(1 * var(--cog-unit));
    left: 0;
    width: calc(150 * var(--cog-unit));
    height: calc(150 * var(--cog-unit));
    border-radius: 50%;
    box-shadow:
      0 0 0 1000px rgba(var(--highlight-rgb), 0.67),
      0 0 calc(19 * var(--cog-unit)) 0 rgba(var(--mask-rgb), 0.16) inset;
    z-index: 2;
    pointer-events: none;
  }

  // 文案：与柔光圈同宽居中，落在齿轮组下方；置于白雾之上保证可读
  &__text {
    display: block;
    position: absolute;
    top: calc(230 * var(--cog-unit));
    left: 0;
    width: calc(150 * var(--cog-unit));
    text-align: center;
    font-size: calc(20 * var(--cog-unit));
    font-weight: 500;
    line-height: 1;
    letter-spacing: 0.16em;
    text-indent: 0.16em;
    color: rgba(var(--mask-rgb), 0.38);
    white-space: nowrap;
    z-index: 3;
    pointer-events: none;
    user-select: none;
  }
}

.cog {
  position: absolute;
  z-index: 1;
  transform-origin: 50% 50%;

  // 单个轮体：三个圆角方块互成 30° 叠出齿形
  &__tooth {
    position: absolute;
    inset: 0;
    border-radius: var(--cog-radius, 10%);
    background-color: currentColor;
    transform-origin: 50% 50%;
  }

  &__tooth--b {
    transform: rotate(30deg);
  }

  &__tooth--c {
    transform: rotate(60deg);
  }

  // 中心孔：与占位底色同色，等效于挖空
  &__hole {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 50%;
    height: 50%;
    margin: -25% 0 0 -25%;
    border-radius: 50%;
    background-color: var(--cog-hole, var(--deco-light));
  }

  // 位置按原版块级文档流 + relative 偏移还原，并整体右移 25u 对齐柔光圈外框：
  // 大轮 (0,0)、中轮 (-24,128)、小轮 (79,115)
  &--large {
    top: 0;
    left: calc(25 * var(--cog-unit));
    width: calc(100 * var(--cog-unit));
    height: calc(100 * var(--cog-unit));
    --cog-radius: calc(10 * var(--cog-unit));
    color: rgb(var(--primary-color-rgb));
    animation: lazy-image-cog-spin var(--cog-duration) linear infinite;
  }

  &--medium {
    top: calc(128 * var(--cog-unit));
    left: calc(1 * var(--cog-unit));
    width: calc(80 * var(--cog-unit));
    height: calc(80 * var(--cog-unit));
    --cog-radius: calc(6 * var(--cog-unit));
    color: rgb(var(--primary-sub-rgb));
    animation: lazy-image-cog-spin-reverse var(--cog-duration) 0.1s linear infinite;
  }

  &--small {
    top: calc(115 * var(--cog-unit));
    left: calc(104 * var(--cog-unit));
    width: calc(60 * var(--cog-unit));
    height: calc(60 * var(--cog-unit));
    --cog-radius: calc(5 * var(--cog-unit));
    color: rgb(var(--color-accent-rgb));
    animation: lazy-image-cog-spin calc(var(--cog-duration) * 1.02) 0.4s linear infinite;
  }
}

/* 失败态与 loading 共用一套语言：同一块固定浅底、同一字距的小字；
   机械在转 = 加载中，机械停转并裂开 = 加载失败。
   前景固定走 --mask-rgb（两个主题都恒为 0,0,0），浅底上才始终可读 */
.lazy-image-error {
  position: absolute;
  inset: 0; // 铺满整个容器
  z-index: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  overflow: hidden;
  font-size: clamp(11px, 7.4cqw, 20px);
  background-color: var(--deco-light); // 跨主题固定浅色底
  color: rgba(var(--mask-rgb), 0.22);
  animation: lazy-image-error-in 0.3s ease-out both;

  // 四周轻微压暗，像断电后余辉散尽的边缘
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    box-shadow: inset 0 0 2.6em rgba(var(--mask-rgb), 0.05);
  }

  &__mark {
    display: block;
    width: 2.6em;
    height: 2.6em;
    overflow: visible;
  }

  &__half {
    fill: currentColor;
  }

  // 右半块从中缝错开：一次性到位，不做循环
  &__half--right {
    transform-box: view-box;
    transform-origin: 32px 32px;
    transform: translate(1.8px, 1.2px) rotate(2deg);
    animation: lazy-image-error-crack 0.45s cubic-bezier(0.2, 0.7, 0.3, 1) both;
  }

  // 裂缝：从缝隙里透出的一线余温色
  &__seam {
    fill: none;
    stroke: rgba(var(--color-accent-rgb), 0.42);
    stroke-width: 2.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  // 与 loading 文案同规格：同字距、同字重
  &__text {
    font-size: 0.92em;
    font-weight: 500;
    line-height: 1;
    letter-spacing: 0.16em;
    text-indent: 0.16em;
    color: rgba(var(--mask-rgb), 0.48);
    white-space: nowrap;
  }
}

// 极小的缩略图只留图形，避免文案挤压
@container (max-width: 64px) {
  .lazy-image-error__text {
    display: none;
  }
}

@keyframes lazy-image-error-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes lazy-image-error-crack {
  from {
    transform: translate(0, 0) rotate(0deg);
  }

  to {
    transform: translate(1.8px, 1.2px) rotate(2deg);
  }
}

@media (prefers-reduced-motion: reduce) {

  .lazy-image-error,
  .lazy-image-error__half--right {
    animation: none;
  }
}

@keyframes lazy-image-fade-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes lazy-image-cog-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@keyframes lazy-image-cog-spin-reverse {
  from {
    transform: rotate(16deg);
  }

  to {
    transform: rotate(-344deg);
  }
}

@keyframes lazy-image-cog-spin-small {
  from {
    transform: rotate(4deg);
  }

  to {
    transform: rotate(364deg);
  }
}
</style>
