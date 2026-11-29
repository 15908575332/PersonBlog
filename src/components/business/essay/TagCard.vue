<template>
  <div class="tag-card">
    <div class="tag-card__title">
      <svg class="tag-card__title-icon" viewBox="0 0 20 20" fill="none">
        <path
          d="M3 5.5A2.5 2.5 0 015.5 3h3.08a2 2 0 011.41.59l5.42 5.42a2 2 0 010 2.82l-3.58 3.58a2 2 0 01-2.82 0l-5.42-5.42A2 2 0 013 8.58V5.5z"
          stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        <circle cx="6.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
      <span>标签云</span>
    </div>

    <div class="tag-card__cloud">
      <span v-for="(tag, index) in tags" :key="tag.id || tag.name" class="tag-card__pill"
        :class="[`tag-card__pill--${badgeVariant(index)}`, { 'tag-card__pill--active': activeId === (tag.id || tag.name) }]"
        @click="$emit('select', tag)">
        <span class="tag-card__pill-dot"></span>
        {{ tag.name }}
      </span>
    </div>

    <div v-if="!tags || tags.length === 0" class="tag-card__empty">
      <p>还没有标签</p>
      <p>发布文章时添加标签吧</p>
    </div>
  </div>
</template>

<script setup>
// 徽章配色：照搬 B 项目 Badges & Tags 第一行的 6 种 glass-badge 变体
const BADGE_VARIANTS = ['aqua', 'violet', 'rose', 'amber', 'lime', 'error']

const props = defineProps({
  tags: {
    type: Array,
    default: () => [],
  },
  activeId: {
    type: [String, Number],
    default: null,
  },
})

defineEmits(['select'])

// 标签数超过变体数时，循环复用前面的配色
function badgeVariant(index) {
  return BADGE_VARIANTS[index % BADGE_VARIANTS.length]
}
</script>

<style scoped lang="scss">
.tag-card {
  box-shadow: var(--shadow-card-outline);
  border-radius: 0.6rem;
  padding: 0.5rem;
}

.tag-card__title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem;
  // margin-bottom: 1rem;
  // padding-bottom: 0.6rem;
  border-bottom: 1px solid rgba(var(--mask-rgb), 0.06);

  // background-color: rebeccapurple;
  span {
    font-size: 0.95rem;
    font-weight: 650;
    color: var(--text-color);
    letter-spacing: 0.02em;
  }
}

.tag-card__title-icon {
  width: 1rem;
  height: 1rem;
  color: var(--text-sec-color);
  flex-shrink: 0;
}

.tag-card__cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  padding: 1rem 0;
}

.tag-card__pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border-radius: 9999px;
  border: 1px solid transparent;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1.4;
  cursor: pointer;
  user-select: none;
  transition:
    transform 0.15s ease,
    filter 0.15s ease,
    box-shadow 0.15s ease;

  // 所有配色变体统一：hover 仅向上偏移 2px，不改背景/滤镜，避免文字与底色对比降低
  &:hover {
    transform: translateY(-2px);
  }

  &:active {
    transform: scale(0.96);
    filter: brightness(0.92);
    transition-duration: 0.06s;
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  &--active {
    filter: brightness(0.88) saturate(1.15);
    font-weight: 700;
  }

  &--aqua {
    background: rgba(94, 231, 223, 0.2);
    border-color: rgba(94, 231, 223, 0.4);
    color: #5ee7df;
  }

  &--violet {
    background: rgba(180, 144, 245, 0.2);
    border-color: rgba(180, 144, 245, 0.4);
    color: #b490f5;
  }

  &--rose {
    background: rgba(247, 168, 196, 0.2);
    border-color: rgba(247, 168, 196, 0.4);
    color: #f7a8c4;
  }

  &--amber {
    background: rgba(255, 210, 127, 0.2);
    border-color: rgba(255, 210, 127, 0.4);
    color: #ffd27f;
  }

  &--lime {
    background: rgba(168, 240, 138, 0.2);
    border-color: rgba(168, 240, 138, 0.4);
    color: #a8f08a;
  }

  &--error {
    background: rgba(239, 68, 68, 0.2);
    border-color: rgba(239, 68, 68, 0.4);
    color: #f87171;
  }
}

// 呼吸点：照搬 B 项目 .glass-badge__dot（6px 圆点 + pulse-badge 脉动）
.tag-card__pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
  animation: pulse-badge 2s ease infinite;
}

@keyframes pulse-badge {

  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }

  50% {
    opacity: 0.4;
    transform: scale(0.7);
  }
}

.tag-card__empty {
  text-align: center;
  padding: 1rem 0;
  color: var(--text-muted);

  p:first-child {
    font-size: 0.85rem;
    margin-bottom: 0.2rem;
  }

  p:last-child {
    font-size: 0.7rem;
    opacity: 0.7;
  }
}

// 浅色主题：页面底为 #e8f0fa，霓虹变体色作为文字对比不足（aqua 仅 1.23:1），
// 仅下沉文字色到可读水平，底色/边框仍保留 20% 同色透明，形态不变
[data-theme="light"] {
  .tag-card__pill {
    &--aqua {
      color: #0e7490;
    }

    &--violet {
      color: #6d3fc4;
    }

    &--rose {
      color: #be185d;
    }

    &--amber {
      color: #a16207;
    }

    &--lime {
      color: #4d7c0f;
    }

    &--error {
      color: #dc2626;
    }
  }
}
</style>
