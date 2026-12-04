<template>
    <div class="notif-list" :class="{ 'is-clickable': clickable }" role="list">
        <div v-for="(item, index) in items" :key="item.id ?? index" class="notif"
            :class="[`notif--${item.tone || 'primary'}`, { 'is-shift': hoverShift }]" role="listitem"
            :tabindex="clickable ? 0 : undefined" @click="onSelect(item, index)"
            @keydown.enter.prevent="onSelect(item, index)" @keydown.space.prevent="onSelect(item, index)">
            <div class="notif__icon">
                <slot name="icon" :item="item" :index="index">{{ item.icon || defaultIcon(item.tone) }}</slot>
            </div>
            <div class="notif__main">
                <div class="notif__title">{{ item.title }}</div>
                <div v-if="item.desc" class="notif__desc">{{ item.desc }}</div>
            </div>
            <span v-if="item.time" class="notif__time">{{ item.time }}</span>
        </div>

        <div v-if="showEmpty && !items.length" class="notif__empty">{{ emptyText }}</div>
    </div>
</template>

<script setup>
// 公用通知列表组件：只负责渲染与交互透传，数据、点击行为、扩展图标全部由父组件提供
const props = defineProps({
    // 通知数据：[{ id?, icon?, title, desc?, time?, tone? }]
    items: { type: Array, default: () => [] },
    // 整条是否可点击（可点击时补 tabindex 与键盘触发）
    clickable: { type: Boolean, default: false },
    // 悬浮右移动效（源 UI Kit 的 hover 效果）
    hoverShift: { type: Boolean, default: true },
    // 无数据时是否显示占位文案
    showEmpty: { type: Boolean, default: true },
    emptyText: { type: String, default: '暂无通知' }
});

const emit = defineEmits(['select']);

// tone 与图标兜底：父组件传了 item.icon 时优先用传入的
const TONE_ICONS = {
    primary: '✦',
    success: '✓',
    warning: '⚠',
    danger: '✕',
    info: 'ℹ'
};

const defaultIcon = (tone) => TONE_ICONS[tone || 'primary'] || TONE_ICONS.primary;

const onSelect = (item, index) => {
    if (!props.clickable) return;
    emit('select', item, index);
};
</script>

<style scoped lang="scss">
.notif-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;

    &.is-clickable .notif {
        cursor: pointer;
    }
}

.notif {
    // tone 色由以下修饰类覆盖，默认取项目主色
    --notif-tone-rgb: var(--primary-color-rgb);

    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 20px;
    border-radius: 14px;
    overflow: hidden;
    background: var(--bg-card-glass);
    backdrop-filter: blur(14px) saturate(160%);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
    border: 1px solid var(--border-default);
    box-shadow: var(--shadow-card), inset 0 1px 0 rgba(var(--highlight-rgb), 0.65);
    transition: transform 0.28s var(--transition-timing), box-shadow 0.28s var(--transition-timing),
        background-color 0.28s ease;

    // 顶部液态反光层
    &::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background: linear-gradient(135deg, rgba(var(--highlight-rgb), 0.55), rgba(var(--highlight-rgb), 0) 58%);
    }

    // 保证内容压在反光层之上
    >* {
        position: relative;
        z-index: 1;
    }

    &.is-shift:hover {
        transform: translateX(6px);
        box-shadow: var(--shadow-elevated), inset 0 1px 0 rgba(var(--highlight-rgb), 0.65);
    }
}

.notif--success {
    --notif-tone-rgb: var(--deco-success-rgb);
}

.notif--warning {
    --notif-tone-rgb: var(--color-accent-rgb);
}

.notif--danger {
    --notif-tone-rgb: var(--primary-sub-rgb);
}

.notif--info {
    --notif-tone-rgb: var(--shadow-color-rgb);
}

.notif__icon {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    font-size: 1rem;
    line-height: 1;
    color: rgb(var(--notif-tone-rgb));
    background: rgba(var(--notif-tone-rgb), 0.14);
}

.notif__main {
    flex: 1 1 auto;
    min-width: 0;
}

.notif__title {
    font-size: 0.92rem;
    font-weight: 550;
    line-height: 1.45;
    color: var(--text-color);
    margin-bottom: 3px;
}

.notif__desc {
    font-size: 0.78rem;
    line-height: 1.5;
    color: var(--text-sec-color);
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}

.notif__time {
    flex-shrink: 0;
    margin-left: auto;
    font-size: 0.72rem;
    color: var(--text-muted);
    white-space: nowrap;
}

.notif__empty {
    padding: 18px 0;
    text-align: center;
    font-size: 0.78rem;
    color: var(--text-placeholder);
}
</style>
