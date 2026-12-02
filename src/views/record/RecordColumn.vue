<template>
    <div id="recordColumn">
        <!-- 导航 -->
        <div class="nav-wrapper" :class="[$isNavHidden ? 'navHiddenOut' : 'navHiddenIn']">
            <Navigation></Navigation>
        </div>
        <div class="category__content">
            <!-- 左：书脊（竖排标题 + 站点计数） -->
            <aside class="spine">
                <div class="spine__title">
                    <em>专栏</em>
                    <span>记录</span>
                </div>
                <div class="spine__stats">
                    <div class="spine__stat">
                        <b>{{ specialColumn.length }}</b>
                        <span>专栏</span>
                    </div>
                    <div class="spine__stat">
                        <b>{{ tagTotal }}</b>
                        <span>标签</span>
                    </div>
                </div>
                <div class="spine__mark">COLUMN / RECORD</div>
            </aside>
            <!-- 中：轮播 + 专栏列表 -->
            <div class="main__column">
                <!-- carousel -->
                <div class="carousel">
                    <div class="specific__content">
                        <!-- 数据就绪后再挂载：carousel-3d 在 total=0 时 mounted 会把 currentIndex 算成 -1，
                             导致所有 slide 停留在 opacity:0/visibility:hidden，直到 autoplay 5s 才恢复 -->
                        <carousel-3d v-if="spliceData.length" :disable3d="true" :width="1180" :height="651"
                            :autoplay="true" :autoplayTimeout="5000" :display="true">
                            <slide v-for="(item, index) in spliceData" :key="index" :index="index">
                                <a class="image">
                                    <a-badge-ribbon color="var(--deco-danger)" text="推荐"></a-badge-ribbon>
                                    <LazyImage :src="item.cover_image_url" alt="Image" />
                                    <div class="item__count">
                                        <h1>{{ item.title }}</h1>
                                        <ul>
                                            <li>
                                                <img src="@/assets/icon/record/recordList/countCat-icon.svg" alt="cat">
                                                <span>{{ item.heat }}</span>
                                            </li>
                                            <li>
                                                <img src="@/assets/icon/record/recordList/like.svg" alt="message">
                                                <span>{{ item.like_count }}</span>
                                            </li>
                                        </ul>
                                    </div>
                                </a>
                            </slide>
                        </carousel-3d>
                    </div>
                </div>
                <section>
                    <div class="menu">
                        <div class="flex__layout">
                            <img src="@/assets/icon/record/recordList/specialColumn-icon.svg" alt=" img">
                            <span>专栏</span>
                        </div>
                        <div class="flex__layout">
                            <img src="@/assets/icon/record/recordList/orange-icon.svg" alt="img">
                        </div>
                    </div>
                    <div class="content__container" v-for="module in specialColumn" :key="module.category_id"
                        data-aos="fade-left">
                        <div class="content__container__title">
                            <h1>{{ module.nav_btn_title }}</h1>
                        </div>
                        <div class="content__container__list">
                            <div class="content__items" v-for="(tag, index) in module.tags" :key="tag.master_tag"
                                @click="gotoClomunDetail(tag.master_tag, module.category_id)">
                                <img :src="`https://picsum.photos/seed/pb${tag.coverIndex}/1920/1080`"
                                    :alt="tag.coverIndex">
                                {{ tag.coverIndex }}
                                <div class="text">
                                    <h1 class="count" :style="`--btn-color: ${assistanceColorByIndex(index)};`">
                                        {{ tag.tag_count }}</h1>
                                    <h2 class="intrduce">{{ tag.master_tag }}</h2>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
            <!-- 右：信息栏（热门推荐 + 标签分布） -->
            <aside class="rail">
                <div class="rail__block">
                    <div class="rail__head">
                        <span>热门推荐</span>
                        <i>TOP {{ railRecents.length }}</i>
                    </div>
                    <ul class="rail__list">
                        <li v-for="(item, index) in railRecents" :key="index">
                            <span class="rail__index">{{ String(index + 1).padStart(2, '0') }}</span>
                            <p>{{ item.title }}</p>
                            <i>{{ item.heat }}</i>
                        </li>
                    </ul>
                </div>
                <div class="rail__block">
                    <div class="rail__head">
                        <span>标签分布</span>
                        <i>TOP {{ tagRank.length }}</i>
                    </div>
                    <ul class="rail__tags">
                        <li v-for="tag in tagRank" :key="tag.name" :style="`--w: ${tag.percent};`">
                            <span>{{ tag.name }}</span>
                            <b>{{ tag.count }}</b>
                        </li>
                    </ul>
                </div>
            </aside>
        </div>
    </div>
</template>
<script setup>
import Navigation from '@/components/layout/NavigationMenu.vue';
import { ref, computed, onMounted } from 'vue';
import articleApi from '@/api/modules/article';
import { useMainStore } from '@/stores/maincontent';
const mainStore = useMainStore();
import { useRouter } from 'vue-router';
const router = useRouter();
import { assistanceColorByIndex } from '@/styles/palette';

//标题栏
const specialColumn = ref([]);
//轮播推荐数据（后端按推荐标记 + 热度取前 8 篇）
const recommendData = ref([]);
const spliceData = computed(() => recommendData.value.slice(0, 8));
console.log(spliceData)
const getRecommendArticles = async () => {
    try {
        const data = await articleApi.getHotArticles(8);
        recommendData.value = data?.result ?? [];
    } catch (error) {
        console.error('获取轮播推荐失败:', error);
        recommendData.value = [];
    }
};

// 封面图总数：picsum 图片 seed pb1 ~ pb50
const COVER_COUNT = 50;
// 标签名 -> 稳定哈希，保证同一标签每次刷新命中同一张封面
const hashTag = (name) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = (hash * 31 + name.charCodeAt(i)) % 100000;
    }
    return hash;
};
// 给一组标签分配互不重复的封面序号；哈希撞位时顺延到下一个空位
const assignCoverIndex = (tags, used) => {
    [...tags]
        .sort((a, b) => String(a.master_tag).localeCompare(String(b.master_tag)))
        .forEach((tag) => {
            let index = hashTag(String(tag.master_tag)) % COVER_COUNT;
            for (let step = 0; step < COVER_COUNT && used.has(index); step++) {
                index = (index + 1) % COVER_COUNT;
            }
            used.add(index);
            tag.coverIndex = index + 1;
        });
};

const getSpecialColumn = async () => {
    await mainStore.fetchNavData();
    const promises = mainStore.navData.map(async (module) => {
        try {
            const response = await articleApi.getColumnData(module.category_id);
            const columnData = Array.isArray(response.columnData) ? response.columnData : [];

            return {
                ...module,
                tags: columnData
            };
        } catch (error) {
            // 单个分类失败不拖垮整页
            console.error(`获取分类 ${module.category_id} 的专栏数据失败:`, error);
            return {
                ...module,
                tags: []
            };
        }
    });
    const result = await Promise.all(promises);
    // 全部分类取回后统一分配：整页封面固定且互不重复
    const used = new Set();
    result.forEach((module) => assignCoverIndex(module.tags, used));
    specialColumn.value = result;
};
//书脊：标签总数（各分类标签累加）
const tagTotal = computed(() => specialColumn.value.reduce((sum, module) => sum + (module.tags?.length || 0), 0));
//右栏：热门推荐取轮播数据前 4 条，不额外请求接口
const railRecents = computed(() => spliceData.value.slice(0, 4));
//右栏：标签分布，跨分类同名标签合并取较大值，按文章数降序取前 6，首位归一化成刻度宽度
const tagRank = computed(() => {
    const merged = new Map();
    specialColumn.value.forEach((module) => {
        (module.tags || []).forEach((tag) => {
            const name = String(tag.master_tag);
            const count = Number(tag.tag_count) || 0;
            merged.set(name, Math.max(merged.get(name) ?? 0, count));
        });
    });
    const sorted = [...merged.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    const max = sorted.length ? sorted[0][1] : 0;
    return sorted.map(([name, count]) => ({
        name,
        count,
        percent: max ? Math.round((count / max) * 100) : 0
    }));
});
//跳转详情页
import CryptoJS from 'crypto-js';
const gotoClomunDetail = (tag, category_id) => {
    router.push({
        name: 'columnDetail',
        params: {
            id: encryptTag(tag) // 传递加密后的ID
        }
    });
}
//AES加密函数
const encryptTag = (tag) => {
    // 使用 crypto-js 或其他加密库
    return CryptoJS.AES.encrypt(
        tag,
        import.meta.env.VITE_SECRET_KEY // 使用环境变量中的密钥
    ).toString();
}

onMounted(() => {
    getRecommendArticles();
    getSpecialColumn();
});

</script>
<style scoped lang="scss">
#recordColumn {
    font-family: var(--app-font-family);
    width: 100%;
    height: 100%;
    //内容盒子宽度：三栏（方案 A 书脊 11rem + 轮播 60rem + 信息栏 19rem + 间距 4rem）
    $category_content_width: 85rem;
    $spine_width: 11rem;
    @include flexCenter(column, center);
    // 导航栏 fixed 在 top: 20px（高度约 3rem），内容纵向居中且总高超出视口时顶部会被上推贴住导航，
    // 这里用 padding-top 预留「导航高度 + 与轮播卡的呼吸间距」
    padding-top: 3rem;

    //内容
    .category__content {
        width: $category_content_width;
        margin: 4rem 0;
        // 书脊 | 轮播（方案 A：原尺寸 1200×662，栏宽 60rem）| 信息栏
        display: grid;
        grid-template-columns: $spine_width minmax(0, 60rem) minmax(0, 19rem);
        gap: 2rem;
        align-items: start;

        .carousel {
            animation: clipDiamondIn 1s both;

            .specific__content {
                width: 100%;
                transition: all 0.3s;
                position: relative;
                border-radius: 0.5rem;
                overflow: hidden;
                background: rgba(255, 255, 255, 0.06);
                border: 1px solid rgba(255, 255, 255, 0.18);
                backdrop-filter: blur(60px);
                -webkit-backdrop-filter: blur(60px);
                // 暗色主题：只保留静态玻璃阴影，不做 edge-glow 呼吸光晕
                box-shadow:
                    0 8px 32px rgba(0, 0, 0, 0.28),
                    inset 0 1px 0 rgba(255, 255, 255, 0.3);

                // .glass::before 顶部反射（压在内容之下）
                &::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 50%);
                    pointer-events: none;
                    border-radius: inherit;
                    z-index: -1;
                }

                // .footer__cta-orb 青紫光斑（伪元素实现，不新增 DOM）
                &::after {
                    content: '';
                    position: absolute;
                    top: -60px;
                    right: -40px;
                    width: 180px;
                    height: 180px;
                    background: radial-gradient(circle, #5ee7df, #b490f5);
                    opacity: 0.2;
                    filter: blur(40px);
                    pointer-events: none;
                    z-index: -1;
                    animation:
                        specific-liquid-morph 6s ease-in-out infinite,
                        specific-float 5s ease-in-out infinite;
                }

                // 亮色主题：照搬 B 项目 [data-theme="light"] 覆盖；呼吸光晕仅在亮色挂载
                [data-theme='light'] & {
                    animation: specific-edge-glow-light 5s ease-in-out infinite;

                    &::before {
                        background: linear-gradient(135deg, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0) 50%);
                    }

                    &::after {
                        background: radial-gradient(circle, #0891b2, #6d28d9);
                        opacity: 0.14;
                    }
                }

                @keyframes specific-edge-glow-light {

                    0%,
                    100% {
                        box-shadow:
                            0 8px 32px rgba(0, 0, 0, 0.1),
                            inset 0 1px 0 rgba(255, 255, 255, 0.9),
                            0 0 0 0 rgba(94, 231, 223, 0);
                    }

                    50% {
                        box-shadow:
                            0 8px 32px rgba(0, 0, 0, 0.1),
                            inset 0 1px 0 rgba(255, 255, 255, 0.9),
                            0 0 30px 6px rgba(94, 231, 223, 0.35);
                    }
                }

                @keyframes specific-liquid-morph {
                    0% {
                        border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
                    }

                    25% {
                        border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%;
                    }

                    50% {
                        border-radius: 50% 60% 30% 60% / 40% 40% 70% 60%;
                    }

                    75% {
                        border-radius: 60% 40% 60% 30% / 60% 70% 40% 50%;
                    }

                    100% {
                        border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
                    }
                }

                @keyframes specific-float {

                    0%,
                    100% {
                        transform: translateY(0);
                    }

                    50% {
                        transform: translateY(-12px);
                    }
                }

                .carousel-3d-container {
                    .carousel-3d-slide {
                        border-radius: 0.5rem;

                        &::after {
                            content: '';
                            position: absolute;
                            top: 0;
                            left: 0;
                            width: 100%;
                            height: 100%;
                            background-image: linear-gradient(0deg, rgba(var(--mask-rgb), 0.6), transparent 15%);
                            border-radius: 0.5rem;
                        }
                    }
                }

                .image {
                    width: 100%;
                    height: 100%;
                    display: inline-block;
                    background-color: black;

                    &:hover {
                        cursor: pointer;
                    }

                    img {
                        width: 100%;
                        height: 100%;
                    }
                }

                &:hover {
                    cursor: grab;
                }
            }

            // 计数
            .item__count {
                position: absolute;
                bottom: 1rem;
                left: 1rem;
                z-index: 1;

                h1 {
                    font-size: 1.3rem;
                    font-weight: 700;
                    padding: 0.5rem 0;
                }

                ul {
                    @include flexCenter(row, flex-start);

                    li {
                        @include flexCenter(row, center);
                        font-size: 1rem;
                        margin-right: 1rem;

                        img {
                            padding-right: 0.1rem;
                            height: 0.8rem !important;
                            transform: scale(1) !important;
                        }
                    }
                }
            }
        }

        section {
            animation: zoomInUp 0.6s ease-out;

            .menu {
                @include flexCenter(row, space-between);
                border-bottom: 1px dashed var(--border-strong);
                padding: 0.2rem;
                padding-top: 2rem;


                .flex__layout {
                    @include flexCenter(row, center);
                    justify-content: flex-start;

                    img {
                        width: 1.2rem;
                        margin-right: 0.5rem;
                    }

                    span {
                        font-size: 1rem;
                        color: var(--text-muted);
                    }
                }

            }

            .content__container {

                .content__container__title {
                    padding: 1rem 0;

                    h1 {
                        font-size: 1rem;
                        font-weight: 700;
                        width: fit-content;
                        position: relative;

                        &::after {
                            content: '';
                            position: absolute;
                            bottom: -2px;
                            left: 0;
                            width: 2rem;
                            height: 0.1rem;
                            background-color: red;
                        }
                    }
                }

                .content__container__list {
                    @include flexCenter(row, flex-start);
                    gap: 1rem;
                    flex-wrap: wrap;

                    .content__items {
                        position: relative;
                        color: white;
                        height: 5rem;
                        width: 9rem;
                        border-radius: 0.3rem;
                        overflow: hidden;

                        &::after {
                            content: '';
                            position: absolute;
                            z-index: 1;
                            top: 0;
                            left: 0;
                            width: 100%;
                            height: 100%;
                            background-color: rgba(var(--mask-rgb), .3);
                        }

                        img {
                            width: 100%;
                            height: 100%;
                        }

                        .text {
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            width: 100%;
                            transform: translate(-50%, -50%);
                            z-index: 2;
                            @include flexCenter(column, center);
                            row-gap: 0.5rem;

                            h1 {
                                padding: 0.2rem 0.8rem;
                                background-color: var(--btn-color);
                                border-radius: 4px;
                            }

                            h2 {
                                font-size: 0.9rem;
                                font-weight: 700;
                                width: 100%;
                                text-align: center;
                                max-width: 90%;
                                overflow: hidden;
                                text-overflow: ellipsis;
                                white-space: nowrap;
                            }

                        }
                    }

                }
            }
        }

        // 中栏：轮播 + 专栏列表
        .main__column {
            min-width: 0;
        }

        // 左：书脊（方案 A：竖排标题 + 竖排副标 + 竖排计数 + 竖排英文标记）
        .spine {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 1rem;
            padding-top: 0.4rem;
            padding-left: 1.2rem;
            border-left: 1px dashed var(--border-strong);
            animation: spineIn 0.8s ease-out both;

            &__title {
                display: flex;
                flex-direction: row;
                align-items: flex-start;
                gap: 1rem;

                em {
                    font-style: normal;
                    font-size: 1.5rem;
                    letter-spacing: 0.34em;
                    color: var(--text-color);
                    writing-mode: vertical-rl;
                }

                span {
                    font-size: 0.92rem;
                    letter-spacing: 0.5em;
                    color: var(--text-muted);
                    writing-mode: vertical-rl;
                }
            }

            &__stats {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                gap: 0.9rem;
                padding-left: 0.9rem;
                border-left: 1px solid var(--border-default);
            }

            &__stat {
                display: flex;
                flex-direction: column;

                b {
                    font-size: 1.1rem;
                    font-weight: 700;
                    line-height: 1.1;
                    color: var(--text-color);
                }

                span {
                    font-size: 0.7rem;
                    color: var(--text-muted);
                }
            }

            &__mark {
                font-size: 0.7rem;
                letter-spacing: 0.18em;
                color: var(--text-muted);
                white-space: nowrap;
                writing-mode: vertical-rl;
            }
        }

        // 右：信息栏（热门推荐 + 标签分布）
        .rail {
            min-width: 0;
            display: flex;
            flex-direction: column;
            gap: 1.6rem;
            padding-top: 0.4rem;
            animation: railIn 0.8s ease-out both;

            &__head {
                @include flexCenter(row, space-between);
                align-items: baseline;
                padding-bottom: 0.6rem;
                border-bottom: 1px solid var(--border-default);

                span {
                    font-size: 0.95rem;
                    font-weight: 700;
                    color: var(--text-color);
                }

                i {
                    font-style: normal;
                    font-size: 0.68rem;
                    letter-spacing: 0.05rem;
                    color: var(--text-muted);
                }
            }

            &__list {
                list-style: none;
                padding-top: 0.4rem;

                li {
                    display: flex;
                    align-items: flex-start;
                    gap: 0.55rem;
                    padding: 0.55rem 0.4rem;
                    border-radius: 0.3rem;
                    transition: background-color 0.25s, transform 0.25s;

                    &:hover {
                        background-color: rgba(var(--mask-rgb), 0.06);
                        transform: translateX(0.2rem);
                    }
                }

                .rail__index {
                    flex: none;
                    font-size: 0.72rem;
                    font-weight: 700;
                    line-height: 1.5;
                    color: var(--primary-color);
                }

                p {
                    flex: 1;
                    min-width: 0;
                    font-size: 0.8rem;
                    line-height: 1.5;
                    color: var(--text-sec-color);
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                i {
                    flex: none;
                    font-style: normal;
                    font-size: 0.68rem;
                    line-height: 1.6;
                    color: var(--text-muted);
                }
            }

            &__tags {
                list-style: none;
                padding-top: 0.5rem;

                li {
                    position: relative;
                    @include flexCenter(row, space-between);
                    padding-bottom: 0.85rem;

                    // 轨道
                    &::before,
                    &::after {
                        content: '';
                        position: absolute;
                        left: 0;
                        bottom: 0.4rem;
                        height: 0.15rem;
                        border-radius: 1rem;
                    }

                    // 轨道底色
                    &::before {
                        width: 100%;
                        background-color: rgba(var(--mask-rgb), 0.08);
                    }

                    // 刻度：宽度 = 该标签文章数 / 首位标签文章数
                    &::after {
                        width: calc(var(--w) * 1%);
                        background-color: var(--primary-color);
                        opacity: 0.55;
                    }

                    span {
                        font-size: 0.78rem;
                        color: var(--text-sec-color);
                        max-width: 9rem;
                        overflow: hidden;
                        white-space: nowrap;
                        text-overflow: ellipsis;
                    }

                    b {
                        font-size: 0.7rem;
                        font-weight: 700;
                        color: var(--text-muted);
                    }
                }
            }
        }

        // 窄屏（≤1360px）回退：与方案 A 一致，改单栏、隐藏书脊、信息栏移到下方
        @media (max-width: 1360px) {
            display: block;
            width: 60rem;

            .spine {
                display: none;
            }

            .rail {
                margin-top: 2rem;
            }
        }

    }

    @keyframes spineIn {
        from {
            opacity: 0;
            transform: translateX(-1rem);
        }

        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @keyframes railIn {
        from {
            opacity: 0;
            transform: translateX(1rem);
        }

        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .box__shadow {
        box-shadow: 0px 0px 6px 4px rgba(var(--mask-rgb), 0.1);
    }
}
</style>
