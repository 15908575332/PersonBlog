<template>
    <div class="notify-host" role="region" aria-label="全局通知">
        <div v-for="placement in PLACEMENTS" :key="placement" class="notify-layer"
            :class="[`notify-layer--${placement}`, { 'is-full': isFull(placement) }]">
            <TransitionGroup name="notify">
                <div v-for="item in itemsOf(placement)" :key="item.id" class="notify"
                    :class="[`notify--${item.tone}`, { 'is-clickable': !!item.onClick }]" role="alert"
                    @click="handleClick(item)">
                    <div class="notify__icon">
                        <span v-if="item.tone === 'loading'" class="notify__spinner"></span>
                        <span v-else>{{ item.icon }}</span>
                    </div>
                    <div class="notify__main">
                        <div class="notify__title">{{ item.title }}</div>
                        <div v-if="item.desc" class="notify__desc">{{ item.desc }}</div>
                    </div>
                    <button v-if="item.closable" type="button" class="notify__close" aria-label="关闭通知"
                        @click.stop="closeNotify(item.id)">✕</button>
                </div>
            </TransitionGroup>
        </div>
    </div>
</template>

<script setup>
import { notifyState, closeNotify } from '@/composables/useNotify';

// 三向定位层：默认居中（对齐原 message），topLeft 供页头通知卡片使用
const PLACEMENTS = ['topCenter', 'topLeft', 'topRight'];

const itemsOf = (placement) => notifyState.items.filter((item) => item.placement === placement);

// 该定位层是否已经占满：占满时离场节点直接让位，同屏卡片数不会超过 maxCount
const isFull = (placement) => {
    const live = notifyState.items.filter(
        (item) => item.placement === placement && item.duration > 0,
    );
    return live.length >= notifyState.maxCount;
};

const handleClick = (item) => {
    if (typeof item.onClick === 'function') item.onClick();
};
</script>

<style scoped lang="scss">
// 顶部安全偏移：导航栏 .nav-wrapper 为 fixed、top 20px、高约 46px，
// 底边约 66px；通知层统一落在导航栏下沿之外，避免遮挡导航（尤其首页欢迎卡片）
$notify-top-offset: 5rem;

.notify-host {
    position: fixed;
    inset: 0;
    z-index: 1200;
    pointer-events: none;

    // 亮色/暗色主题下的卡片底色
    --notify-bg: var(--bg-card-glass);
}

.notify-layer {
    position: absolute;
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: min(20rem, calc(100vw - 2rem));
}

.notify-layer--topCenter {
    top: $notify-top-offset;
    left: 50%;
    transform: translateX(-50%);
    align-items: center;
}

.notify-layer--topLeft {
    top: $notify-top-offset;
    left: 1.5rem;
    align-items: flex-start;
}

.notify-layer--topRight {
    top: $notify-top-offset;
    right: 1.5rem;
    align-items: flex-end;
}

.notify {
    --notify-tone-rgb: var(--primary-color-rgb);

    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-width: 10rem;
    padding: 8px 16px;
    border-radius: 14px;
    overflow: hidden;
    pointer-events: auto;
    background: var(--notify-bg);
    backdrop-filter: blur(14px) saturate(160%);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
    border: 1px solid var(--border-default);
    box-shadow: var(--shadow-card), inset 0 1px 0 rgba(var(--highlight-rgb), 0.65);
    transition: box-shadow 0.28s var(--transition-timing);

    // 顶部液态反光层
    &::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background: linear-gradient(135deg, rgba(var(--highlight-rgb), 0.55), rgba(var(--highlight-rgb), 0) 58%);
    }

    >* {
        position: relative;
        z-index: 1;
    }

    &.is-clickable {
        cursor: pointer;

        &:hover {
            box-shadow: var(--shadow-elevated), inset 0 1px 0 rgba(var(--highlight-rgb), 0.65);
        }
    }
}

.notify--success {
    --notify-tone-rgb: var(--deco-success-rgb);
}

.notify--error {
    --notify-tone-rgb: var(--primary-sub-rgb);
}

.notify--warning {
    --notify-tone-rgb: var(--color-accent-rgb);
}

.notify--info {
    --notify-tone-rgb: var(--shadow-color-rgb);
}

.notify__icon {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    font-size: 0.78rem;
    line-height: 1;
    color: rgb(var(--notify-tone-rgb));
    background: rgba(var(--notify-tone-rgb), 0.14);
}

.notify__spinner {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid rgba(var(--notify-tone-rgb), 0.25);
    border-top-color: rgb(var(--notify-tone-rgb));
    animation: notifySpin 0.7s linear infinite;
}

.notify__main {
    flex: 1 1 auto;
    min-width: 0;
}

.notify__title {
    font-size: 0.9rem;
    font-family: var(--app-font-family);
    font-weight: 600;
    line-height: 1.45;
    color: var(--text-color);
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}

.notify__desc {
    margin-top: 3px;
    font-size: 0.78rem;
    line-height: 1.5;
    color: var(--text-sec-color);
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}

.notify__close {
    flex-shrink: 0;
    align-self: flex-start;
    padding: 0;
    width: 18px;
    height: 18px;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.68rem;
    line-height: 1;
    cursor: pointer;
    transition: color 0.2s ease, background-color 0.2s ease;

    &:hover {
        color: var(--text-color);
        background: rgba(var(--mask-rgb), 0.08);
    }
}

// 进场：下落入场（保持原有效果）
.notify-enter-active {
    transition: opacity 0.26s ease, transform 0.3s var(--transition-timing);
}

.notify-enter-from {
    opacity: 0;
    transform: translateY(-12px) scale(0.96);
}

// 退场：比进场更慢更长，先慢后快；只做位移 + 淡出，去掉缩放，
// 避免毛玻璃 backdrop-filter 在缩放过程中反复重采样导致闪烁。
// 关键：不再 position: absolute，元素留在文档流里直到动画结束，
// layer 宽度不会塌陷，单条时不会横向跳、多条时动画也不会被中断。
.notify-leave-active {
    pointer-events: none;
    backface-visibility: hidden;
    will-change: opacity, transform;
    transition:
        opacity 0.38s cubic-bezier(0.4, 0, 0.6, 1),
        transform 0.38s cubic-bezier(0.4, 0, 0.6, 1);
}

.notify-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}

// 补位节奏与退场对齐，避免离场元素与上移元素重叠错位
.notify-move {
    transition: transform 0.38s var(--transition-timing);
}

// 该层已满：离场节点不再占位也不再显示，把位置直接让给新入场的卡片，
// 保证同屏可见卡片数不超过 maxCount，也不会出现新旧卡片动画叠加
.notify-layer.is-full .notify-leave-active {
    display: none;
}

@keyframes notifySpin {
    to {
        transform: rotate(360deg);
    }
}
</style>
