<template>
    <div class="pagination-container" :style="{ '--pagination-progress': `${progressPercent}%` }">
        <div class="pagination-list">
            <!-- 首页 -->
            <button v-if="showEndingButtons" type="button" class="paginate-buttons first-page-button"
                :class="{ 'paginate-button-disabled': isFirstPage }" :disabled="isFirstPage" aria-label="第一页"
                @click="goTo(1)">«</button>

            <!-- 上一页 -->
            <button type="button" class="paginate-buttons back-btn" :class="{ 'paginate-button-disabled': isFirstPage }"
                :disabled="isFirstPage" aria-label="上一页" @click="goTo(currentPage - 1)">
                <span>‹</span>
            </button>

            <!-- 页码 / 省略号 -->
            <template v-for="item in pageItems" :key="item.key">
                <button v-if="item.type === 'page'" type="button" class="paginate-buttons"
                    :class="{ 'active-page': item.value === currentPage }" @click="goTo(item.value)">
                    {{ item.value }}
                </button>
                <span v-else class="paginate-buttons breakpoint-buttons">{{ item.content }}</span>
            </template>

            <!-- 下一页 -->
            <button type="button" class="paginate-buttons next-btn" :class="{ 'paginate-button-disabled': isLastPage }"
                :disabled="isLastPage" aria-label="下一页" @click="goTo(currentPage + 1)">
                <span>›</span>
            </button>

            <!-- 末页 -->
            <button v-if="showEndingButtons" type="button" class="paginate-buttons last-page-button"
                :class="{ 'paginate-button-disabled': isLastPage }" :disabled="isLastPage" aria-label="最后一页"
                @click="goTo(totalPages)">»</button>
        </div>

        <!-- 底部进度横线 + 当前位置圆点（参照 scrollable-pagination-neon-theme 的 .progress-bar / .progress-point） -->
        <div class="pagination-progress" role="progressbar" :aria-valuemin="1" :aria-valuemax="totalPages"
            :aria-valuenow="currentPage" :aria-valuetext="`第 ${currentPage} 页 / 共 ${totalPages} 页`">
            <div class="progress-bar">
                <span class="progress-point"></span>
            </div>
        </div>
    </div>
</template>

<script setup>
// 通用分页组件：替换 vue-awesome-paginate，样式由各页面 @include pagination-styles 提供
import { computed } from "vue";

const props = defineProps({
    // 总条数
    totalItems: { type: Number, default: 0 },
    // 每页条数
    itemsPerPage: { type: Number, default: 10 },
    // 当前页（v-model）
    modelValue: { type: Number, default: 1 },
    // 最多同时展示的页码数
    maxPagesShown: { type: Number, default: 5 },
    // 是否展示首页/末页按钮
    showEndingButtons: { type: Boolean, default: true },
    // 是否展示省略号断点
    showBreakpointButtons: { type: Boolean, default: true },
});

const emit = defineEmits(["update:modelValue", "click"]);

const totalPages = computed(() => {
    const per = Math.max(1, props.itemsPerPage);
    return Math.max(1, Math.ceil((props.totalItems || 0) / per));
});

// 父组件传入的页码越界时按边界值渲染，避免出现空页
const currentPage = computed(() => {
    const page = Number(props.modelValue) || 1;
    return Math.min(Math.max(1, page), totalPages.value);
});

const isFirstPage = computed(() => currentPage.value <= 1);
const isLastPage = computed(() => currentPage.value >= totalPages.value);

// 进度百分比：首页 0%、末页 100%，单页时停在起点
const progressPercent = computed(() => {
    if (totalPages.value <= 1) return 0;
    return ((currentPage.value - 1) / (totalPages.value - 1)) * 100;
});

// 计算需要渲染的页码序列：窗口居中于当前页，首尾用省略号收拢
const pageItems = computed(() => {
    const total = totalPages.value;
    const max = Math.max(3, props.maxPagesShown);
    const cur = currentPage.value;
    const items = [];

    if (total <= max) {
        for (let i = 1; i <= total; i++) {
            items.push({ type: "page", value: i, key: `page-${i}` });
        }
        return items;
    }

    let start = cur - Math.floor(max / 2);
    let end = start + max - 1;
    if (start < 1) {
        start = 1;
        end = max;
    }
    if (end > total) {
        end = total;
        start = total - max + 1;
    }

    // 窗口紧贴首尾时直接把边界页并入窗口，不留只剩一页的省略号
    if (props.showBreakpointButtons) {
        if (start === 2) start = 1;
        if (end === total - 1) end = total;
    }

    const needLeftBreak = props.showBreakpointButtons && start > 2;
    const needRightBreak = props.showBreakpointButtons && end < total - 1;

    if (needLeftBreak) {
        items.push({ type: "page", value: 1, key: "page-1" });
        items.push({ type: "break", content: "…", key: "break-left" });
    }

    for (let i = start; i <= end; i++) {
        items.push({ type: "page", value: i, key: `page-${i}` });
    }

    if (needRightBreak) {
        items.push({ type: "break", content: "…", key: "break-right" });
        items.push({ type: "page", value: total, key: `page-${total}` });
    }

    return items;
});

const goTo = (page) => {
    const target = Math.min(Math.max(1, Number(page) || 1), totalPages.value);
    if (target === currentPage.value) return;
    emit("update:modelValue", target);
    emit("click", target);
};
</script>
