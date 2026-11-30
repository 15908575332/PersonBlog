<template>
    <div v-if="isVisible" ref="rootRef" class="glass-modal-backdrop modal-overlay" @click.self="closeModal">
        <div class="glass-modal modal-content" :class="animationClass" :style="sizeVars" @click.stop>
            <button class="glass-modal__close" type="button" aria-label="关闭" @click="closeModal">
                <img src="@/assets/icon/base/icons8-close-50.png" alt="close">
            </button>

            <header v-if="hasHeader" class="glass-modal__header">
                <slot name="header">
                    <p v-if="label" class="glass-modal__label">{{ label }}</p>
                    <h3 class="glass-modal__title">{{ title }}</h3>
                </slot>
            </header>

            <div class="glass-modal__body">
                <slot></slot>
            </div>

            <footer v-if="hasFooter" class="glass-modal__footer">
                <slot name="footer"></slot>
            </footer>
        </div>
    </div>
</template>

<script>
// 模块级共享：多个弹窗实例同时打开时共用一个锁定计数，避免先关闭的实例提前解锁背景
// root 记录当前锁定时的弹窗根节点，用于放行弹窗内部的滚动
const scrollLockState = { count: 0, entries: [], root: null };

// 视口滚动改用事件拦截：不改 window 滚动位置、不动页面布局，
// 避免 body 变 fixed / overflow 归零时触发 scroll 事件导致导航栏、吸顶等依赖滚动状态的组件回弹
// 允许滚动的区域：弹窗自身子树，以及挂到 body 上的第三方浮层（下拉、日期、气泡等）
const PASS_THROUGH_SELECTOR = '.ant-select-dropdown, .ant-picker-dropdown, .ant-popover, .ant-dropdown, .ant-modal-root, .emoji-picker-popover';
const isInsideLockRoot = (target) => {
    if (!target || typeof target.closest !== 'function') return false;
    if (scrollLockState.root && scrollLockState.root.contains(target)) return true;
    return Boolean(target.closest(PASS_THROUGH_SELECTOR));
};

const onLockWheel = (event) => {
    if (isInsideLockRoot(event.target)) return;
    event.preventDefault();
};

const onLockTouchMove = (event) => {
    if (isInsideLockRoot(event.target)) return;
    event.preventDefault();
};

const LOCK_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
const onLockKeyDown = (event) => {
    if (isInsideLockRoot(event.target)) return;
    if (LOCK_KEYS.includes(event.key)) event.preventDefault();
};

const addViewportLock = () => {
    window.addEventListener('wheel', onLockWheel, { passive: false, capture: true });
    window.addEventListener('touchmove', onLockTouchMove, { passive: false, capture: true });
    window.addEventListener('keydown', onLockKeyDown, true);
};

const removeViewportLock = () => {
    window.removeEventListener('wheel', onLockWheel, { capture: true });
    window.removeEventListener('touchmove', onLockTouchMove, { capture: true });
    window.removeEventListener('keydown', onLockKeyDown, true);
};
</script>

<script setup>
import { ref, watch, computed, useSlots, onBeforeUnmount } from 'vue';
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
    // 以下宽高均可由父组件自定义，支持数字（按 px）或带单位字符串（如 '34rem'、'90vh'）
    // 不传则沿用样式表默认值：宽 min(500px, 90vw)、高自适应内容且不超过 80vh
    width: {
        type: [String, Number],
        default: '',
    },
    height: {
        type: [String, Number],
        default: '',
    },
    maxWidth: {
        type: [String, Number],
        default: '',
    },
    maxHeight: {
        type: [String, Number],
        default: '',
    },
});

const emit = defineEmits(['close']);
const slots = useSlots();

// 弹窗打开时的背景滚动锁：锁定文档内所有可滚动容器（弹窗自身子树除外）
const rootRef = ref(null);
let locked = false;

// 收集文档内自身可滚动且有溢出内容的元素，排除弹窗自身子树（弹窗内部滚动需保留）
// body 独自处理（视口滚动改用 position: fixed 锁），这里只处理内层滚动容器
const collectScrollableNodes = (skipRoot) => {
    const nodes = [];
    document.querySelectorAll('body *').forEach((el) => {
        if (skipRoot && (el === skipRoot || skipRoot.contains(el))) return;
        if (el.scrollHeight - el.clientHeight <= 1) return;
        const { overflowY } = window.getComputedStyle(el);
        if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
            nodes.push(el);
        }
    });
    return nodes;
};

// 切换 overflow 后部分浏览器会在下一帧丢弃滚动位置，此处立即与下一帧各纠正一次
const restoreEntriesPosition = () => {
    const apply = () => {
        scrollLockState.entries.forEach((entry) => {
            if (entry.el.scrollTop !== entry.scrollTop) entry.el.scrollTop = entry.scrollTop;
            if (entry.el.scrollLeft !== entry.scrollLeft) entry.el.scrollLeft = entry.scrollLeft;
        });
    };
    apply();
    requestAnimationFrame(apply);
};

const lockBackgroundScroll = () => {
    if (locked) return;
    if (scrollLockState.count === 0) {
        scrollLockState.root = rootRef.value;
        // 内层滚动容器：仅切 overflow，并记录原滚动位置
        scrollLockState.entries = collectScrollableNodes(rootRef.value).map((el) => ({
            el,
            overflowY: el.style.overflowY,
            scrollTop: el.scrollTop,
            scrollLeft: el.scrollLeft,
        }));
        scrollLockState.entries.forEach(({ el }) => {
            el.style.overflowY = 'hidden';
        });
        restoreEntriesPosition();
        // 视口滚动：拦 wheel / touchmove / 键盘，不改变页面滚动位置与布局
        addViewportLock();
    }
    scrollLockState.count += 1;
    locked = true;
};

const unlockBackgroundScroll = () => {
    if (!locked) return;
    locked = false;
    scrollLockState.count = Math.max(scrollLockState.count - 1, 0);
    if (scrollLockState.count === 0) {
        removeViewportLock();
        scrollLockState.entries.forEach(({ el, overflowY, scrollTop, scrollLeft }) => {
            el.style.overflowY = overflowY;
            if (el.scrollTop !== scrollTop) el.scrollTop = scrollTop;
            if (el.scrollLeft !== scrollLeft) el.scrollLeft = scrollLeft;
        });
        scrollLockState.entries = [];
        scrollLockState.root = null;
    }
};

const animationClass = computed(() => `animation-${props.animationType}`);
const hasHeader = computed(() => Boolean(props.label || props.title || slots.header));
const hasFooter = computed(() => Boolean(slots.footer));

// 数字按 px 处理，字符串原样保留（允许 rem / vh / calc 等）
const toSize = (value) => (typeof value === 'number' ? `${value}px` : value);

// 仅输出父组件显式传入的尺寸，未传的维度不生成变量，交由样式表默认值兜底
const sizeVars = computed(() => {
    const vars = {};
    if (props.width) vars['--modal-width'] = toSize(props.width);
    if (props.height) vars['--modal-height'] = toSize(props.height);
    if (props.maxWidth) vars['--modal-max-width'] = toSize(props.maxWidth);
    if (props.maxHeight) vars['--modal-max-height'] = toSize(props.maxHeight);
    return vars;
});

const closeModal = () => {
    emit('close');
};

watch(() => props.isVisible, (newValue) => {
    if (newValue) {
        lockBackgroundScroll();
    } else {
        unlockBackgroundScroll();
    }
}, { flush: 'post', immediate: true });

onBeforeUnmount(() => {
    unlockBackgroundScroll();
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
        // 尺寸可由父组件通过 width / height / maxWidth / maxHeight 灵活指定
        width: var(--modal-width, min(500px, 90vw));
        max-width: var(--modal-max-width, 90vw);
        height: var(--modal-height, auto);
        max-height: var(--modal-max-height, 80vh);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: 10px;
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
        @include flexCenter(center, center);
        cursor: pointer;
        z-index: 20;
        // 关闭图标为对称 X 形，旋转 90° 视觉不可辨；改为 45°（X→+）并补过渡让动效可见
        transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);

        img {
            display: block;
            width: 0.75rem;
            height: 0.75rem;
            opacity: 0.75;
            transition: opacity 180ms ease;
        }

        &:hover {
            transform: rotate(90deg) scale(1.1);
        }

        [data-theme='dark'] & {

            img {
                filter: invert(1) brightness(1.8);
                opacity: 0.7;
            }

            &:hover {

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
