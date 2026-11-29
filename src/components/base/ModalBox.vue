<template>
    <div v-if="isVisible" class="glass-modal-backdrop modal-overlay" @click.self="closeModal">
        <div class="glass-modal modal-content" :class="animationClass" @click.stop>
            <button class="glass-modal__close" type="button" aria-label="关闭" @click="closeModal">
                <img src="@/assets/icon/base/icons8-close-50.png" alt="close">
            </button>

            <header v-if="hasHeader" class="glass-modal__header">
                <slot name="header">
                    <p v-if="label" class="glass-modal__label">{{ label }}</p>
                    <h3 class="glass-modal__title">{{ title }}</h3>
                </slot>
            </header>

            <div class="glass-modal__body modal-body">
                <slot></slot>
            </div>

            <footer v-if="hasFooter" class="glass-modal__footer">
                <slot name="footer"></slot>
            </footer>
        </div>
    </div>
</template>

<script setup>
import { watch, computed, useSlots, onBeforeUnmount } from 'vue';
const props = defineProps({
    isVisible: Boolean,
    // 默认走液态玻璃入场动效；保留历史动画类型以兼容既有调用方
    animationType: {
        type: String,
        default: 'liquidIn',
    },
    // 头部小标签（对应 B 项目 .glass-card__label）
    label: {
        type: String,
        default: '',
    },
    // 头部标题
    title: {
        type: String,
        default: '',
    },
});

const emit = defineEmits(['close']);
const slots = useSlots();

const animationClass = computed(() => `animation-${props.animationType}`);
const hasHeader = computed(() => Boolean(props.label || props.title || slots.header));
const hasFooter = computed(() => Boolean(slots.footer));

const closeModal = () => {
    emit('close');
};

watch(() => props.isVisible, (newValue) => {
    if (newValue) {
        document.body.classList.add('no-scroll');
    } else {
        document.body.classList.remove('no-scroll');
    }
});

onBeforeUnmount(() => {
    document.body.classList.remove('no-scroll');
});
</script>

<style scoped lang="scss">
.glass-modal-backdrop {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 16px;
    // 亮色主题遮罩（B 项目 [data-theme="light"] 取值）
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    z-index: 998;
    cursor: pointer;
    animation: glassBackdropIn 360ms ease both;

    [data-theme='dark'] & {
        background: rgba(0, 0, 0, 0.5);
    }

    .glass-modal {
        position: relative;
        box-sizing: border-box;
        width: min(500px, 90vw);
        max-width: 90vw;
        max-height: 80vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: 32px;
        padding: 0;
        cursor: auto;
        user-select: none;
        // 亮色主题面板（B 项目 [data-theme="light"] .glass-modal 取值）
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid rgba(15, 23, 42, 0.12);
        box-shadow: 0 32px 80px rgba(0, 0, 0, 0.18), 0 8px 24px rgba(0, 0, 0, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(32px);
        -webkit-backdrop-filter: blur(32px);

        [data-theme='dark'] & {
            background: rgba(16, 20, 40, 0.92);
            border-color: rgba(255, 255, 255, 0.16);
            box-shadow: 0 32px 80px rgba(0, 0, 0, 0.55), 0 8px 24px rgba(0, 0, 0, 0.35),
                inset 0 1px 0 rgba(255, 255, 255, 0.12);
        }

        // 顶部高光渐变条
        &::before {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 2px;
            background: linear-gradient(90deg, #0891b2 0%, #6d28d9 50%, #be185d 100%);
            z-index: 10;
            pointer-events: none;
        }

        [data-theme='dark'] &::before {
            background: linear-gradient(90deg, #5ee7df 0%, #b490f5 50%, #f7a8c4 100%);
        }

        &.animation-liquidIn {
            animation: glassModalIn 600ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        &.animation-clipRectSpIn {
            animation: clipRectSpIn 1s both;
        }

        &.animation-zoomIn {
            animation: zoomIn 1s both;
        }

        &.animation-spaceInUp {
            animation: spaceInUp 1s both;
        }

        &.animation-slideUpFromBottom {
            animation: slideUpFromBottom 0.7s ease forwards;
            will-change: transform, opacity;
        }
    }

    .glass-modal__close {
        position: absolute;
        top: 16px;
        right: 16px;
        width: 32px;
        height: 32px;
        padding: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        border: 1px solid rgba(15, 23, 42, 0.14);
        background: rgba(15, 23, 42, 0.06);
        cursor: pointer;
        z-index: 20;
        transition: background 180ms ease, border-color 180ms ease,
            transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);

        img {
            display: block;
            width: 0.75rem;
            height: 0.75rem;
            opacity: 0.75;
            transition: opacity 180ms ease;
        }

        &:hover {
            background: rgba(15, 23, 42, 0.12);
            transform: rotate(90deg) scale(1.1);

            img {
                opacity: 1;
            }
        }

        [data-theme='dark'] & {
            border-color: rgba(255, 255, 255, 0.15);
            background: rgba(255, 255, 255, 0.08);

            img {
                filter: invert(1) brightness(1.8);
                opacity: 0.7;
            }

            &:hover {
                background: rgba(255, 255, 255, 0.16);

                img {
                    opacity: 1;
                }
            }
        }
    }

    .glass-modal__header {
        flex: 0 0 auto;
        padding: 32px 32px 16px;
        border-bottom: 1px solid rgba(15, 23, 42, 0.08);
        background: rgba(15, 23, 42, 0.02);

        [data-theme='dark'] & {
            border-bottom-color: rgba(255, 255, 255, 0.08);
            background: rgba(255, 255, 255, 0.04);
        }
    }

    .glass-modal__label {
        margin: 0 0 8px;
        font-size: 0.68rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: rgba(15, 23, 42, 0.45);

        [data-theme='dark'] & {
            color: inherit;
            opacity: 0.55;
        }
    }

    .glass-modal__title {
        margin: 0 0 12px;
        font-size: clamp(1.4rem, 2.5vw, 1.75rem);
        line-height: 1.15;
        font-weight: 600;

        [data-theme='dark'] & {
            color: #fff;
        }
    }

    // 内容区：唯一滚动层，关闭按钮置于其外层因而始终固定
    .glass-modal__body {
        flex: 1 1 auto;
        min-height: 0;
        box-sizing: border-box;
        padding: 32px;
        overflow-y: auto;
        overflow-x: hidden;
        overscroll-behavior: contain;
    }

    .glass-modal__footer {
        flex: 0 0 auto;
        display: flex;
        gap: 12px;
        padding: 16px 32px 32px;
    }

    @keyframes glassBackdropIn {
        from {
            opacity: 0;
        }

        to {
            opacity: 1;
        }
    }

    @keyframes glassModalIn {
        from {
            opacity: 0;
            transform: translateY(24px) scale(0.96);
        }

        to {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }

    @keyframes clipRectSpIn {
        0% {
            opacity: 0;
            transform-origin: 50% 50%;
            transform: scale(2, 2);
            -webkit-filter: blur(90px);
        }

        100% {
            opacity: 1;
            transform-origin: 50% 50%;
            transform: scale(1, 1);
            -webkit-filter: blur(0px);
        }
    }

    @keyframes zoomIn {
        from {
            opacity: 0;
            transform: scale3d(0.3, 0.3, 0.3);
        }

        50% {
            opacity: 1;
        }
    }

    @keyframes spaceInUp {
        0% {
            opacity: 0;
            transform-origin: 50% 0%;
            transform: scale(0.2) translate(0%, -200%);
        }

        100% {
            opacity: 1;
            transform-origin: 50% 0%;
            transform: scale(1) translate(0%, 0%);
        }
    }

    @keyframes slideUpFromBottom {
        0% {
            opacity: 0;
            transform: translateY(100vh);
        }

        100% {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @media (max-width: 480px) {
        .glass-modal__header {
            padding: 24px 20px 12px;
        }

        .glass-modal__body {
            padding: 20px;
        }

        .glass-modal__footer {
            padding: 12px 20px 24px;
        }
    }
}
</style>
