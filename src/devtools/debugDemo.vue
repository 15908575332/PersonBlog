<template>
    <div ref="wrapperRef" class="lazy-image-wrapper" :style="{ backgroundColor: placeholderColor }">
        <!-- 加载动画层：三齿轮咬合（几何取自 cog-loading-animation，纯 CSS 驱动，不依赖 jQuery） -->
        <div v-if="status === 'loading'" class="lazy-image-spinner">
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
            </div>
        </div>

        <!-- 真实图片 -->
        <img v-show="status === 'loaded'" :src="resolvedSrc" :alt="alt" class="lazy-image-real"
            :class="{ 'lazy-image-fade-in': status === 'loaded' }" @load="onLoad" @error="onError" />

        <!-- 图片加载完成后渲染的插槽内容 -->
        <slot v-if="status === 'loaded'" />

        <!-- 错误降级 -->
        <div v-if="status === 'error'" class="lazy-image-error">
            <svg viewBox="0 0 80 80" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- 头部轮廓 -->
                <circle cx="40" cy="40" r="36" stroke="currentColor" stroke-width="2.5" />
                <!-- 腮红 -->
                <ellipse cx="22" cy="44" rx="7" ry="4" fill="currentColor" opacity="0.12" />
                <ellipse cx="58" cy="44" rx="7" ry="4" fill="currentColor" opacity="0.12" />
                <!-- 左眼 × -->
                <line x1="27" y1="32" x2="35" y2="40" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
                <line x1="35" y1="32" x2="27" y2="40" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
                <!-- 右眼 × -->
                <line x1="45" y1="32" x2="53" y2="40" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
                <line x1="53" y1="32" x2="45" y2="40" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
                <!-- 汗滴 -->
                <path d="M60 24 Q62 30 58 34 Q54 30 60 24Z" fill="currentColor" opacity="0.25" />
                <!-- 嘴 -->
                <path d="M33 50 Q40 46 47 50" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            <h2>加载失败</h2>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = withDefaults(
    defineProps < {
        src: string
    alt?: string
    placeholderColor?: string
    spinnerSize?: string // 齿轮组基准尺寸（大齿轮直径），整组等比缩放
    loadTimeout?: number
    } > (),
    {
        alt: '',
        placeholderColor: 'var(--deco-light)', // 跨主题固定浅色，暗色主题下不变深
        spinnerSize: '46px',
        loadTimeout: Number(import.meta.env.VITE_LAZY_IMAGE_LOAD_TIMEOUT) || 15000,
    },
)

const emit = defineEmits < {
    load: [event: Event]
  error: [event: Event]
  timeout: []
} > ()

type Status = 'idle' | 'loading' | 'loaded' | 'error'
const status = ref < Status > ('idle')
const resolvedSrc = ref('')
const wrapperRef = ref < HTMLDivElement | null > (null)
let observer: IntersectionObserver | null = null
let loadTimer: ReturnType<typeof setTimeout> | null = null

function clearLoadTimer() {
    if (loadTimer !== null) {
        clearTimeout(loadTimer)
        loadTimer = null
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
    resolvedSrc.value = props.src
    clearLoadTimer()
    loadTimer = setTimeout(() => {
        status.value = 'error'
        emit('timeout')
    }, props.loadTimeout)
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
    width: calc(174 * var(--cog-unit));
    height: calc(218 * var(--cog-unit));
}

.cog {
    position: absolute;
    transform-origin: 50% 50%;

    // 单个轮体：三个圆角方块互成 30° 叠出齿形
    &__tooth {
        position: absolute;
        inset: 0;
        border-radius: 10%;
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

    &--large {
        top: 0;
        left: calc(33 * var(--cog-unit));
        width: calc(100 * var(--cog-unit));
        height: calc(100 * var(--cog-unit));
        color: rgb(var(--primary-color-rgb));
        animation: lazy-image-cog-spin var(--cog-duration) linear infinite;
    }

    &--medium {
        top: calc(128 * var(--cog-unit));
        left: calc(10 * var(--cog-unit));
        width: calc(80 * var(--cog-unit));
        height: calc(80 * var(--cog-unit));
        color: rgba(var(--primary-color-rgb), 0.62);
        animation: lazy-image-cog-spin-reverse var(--cog-duration) 0.1s linear infinite;
    }

    &--small {
        top: calc(115 * var(--cog-unit));
        left: calc(112 * var(--cog-unit));
        width: calc(60 * var(--cog-unit));
        height: calc(60 * var(--cog-unit));
        color: rgba(var(--primary-color-rgb), 0.42);
        animation: lazy-image-cog-spin-small calc(var(--cog-duration) * 1.02) 0.4s linear infinite;
    }
}

.lazy-image-error {
    position: absolute;
    inset: 0; //铺满整个容器
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(var(--mask-rgb), 0.25); // 固定深灰前景，白底可见
    background-color: var(--deco-light); // 跨主题固定浅色底
    z-index: 1;
    @include flexCenter(column, center);
    font-size: clamp(12px, 8cqw, 22px);
    gap: 0.5rem;
    // transition:
    //   background-color 0.3s ease,
    //   color 0.3s ease;
    /* 漫画网点纸风格背景 */
    background-image: radial-gradient(circle, rgba(var(--mask-rgb), 0.06) 1px, transparent 1px);
    background-size: 12px 12px;
    z-index: 0;

    h2 {
        font-size: 0.9em;
        margin: 0;
        color: rgba(var(--mask-rgb), 0.55); // 白底上可读，不随主题变浅
    }
}

.lazy-image-error svg {
    width: 2em;
    height: 2em;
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
