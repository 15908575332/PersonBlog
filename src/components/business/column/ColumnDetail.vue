<template>
    <div>
        <!-- 专栏 -->
        <!-- 导航（本页滚动发生在 .right-content 内层，window 不滚动，需用局部滚动状态控制显隐） -->
        <div class="nav-wrapper" :class="[navHidden ? 'navHiddenOut' : 'navHiddenIn']">
            <Navigation></Navigation>
        </div>
        <div id="columnDetail">
            <!-- 左侧目录 -->
            <div class="left-catalogue">
                <div class="column-title">
                    <!-- <img src="@/assets/icon/record/columnDetail/deploy.svg" alt=""> -->
                    {{ decryptedId }}
                </div>
                <div class="catalogue-item" :class="{ 'is-active': currentArticleId === article.article_id }"
                    v-for="article in columnDetail" :key="article.article_id"
                    @click="getCurrentArticleDetail(article.article_id)">
                    <div class="img_title">
                        <div class="catalogue-cover">
                            <LazyImage :src="article.cover_image_url" alt="img" />
                        </div>
                        <div class="catalogue-title">
                            <span>{{ article.title }}</span>
                            <p class="release-time">{{ dayjs(article.release_time).format('YYYY-MM-DD HH:mm:ss') }}</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 右侧内容区域 -->
            <div class="right-rapper">
                <div class="right-content" ref="rightContentRef" @scroll="onContentScroll">
                    <div class="content" v-if="currentArticleId">
                        <ListDetail :articleId="currentArticleId" :key="currentArticleId" :backTextHeight=20 />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, getCurrentInstance } from 'vue'
import { useRoute } from 'vue-router'
import CryptoJS from 'crypto-js';
const route = useRoute()
import dayjs from "dayjs";
import Navigation from '@/components/layout/NavigationMenu.vue'
import ListDetail from '@/components/business/essay/ListDetail.vue'
import { debounce } from '@/utils/debounce'

// 解密函数
const decryptTag = (encryptedTag) => {
    try {
        const bytes = CryptoJS.AES.decrypt(encryptedTag, import.meta.env.VITE_SECRET_KEY);
        return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
        console.error('解密失败:', error);
        return '';
    }
}
const decryptedId = ref(''); // 用于存储解密后的ID

//获取渲染数据
const instance = getCurrentInstance();
const $http = instance.appContext.config.globalProperties.$http;
const columnDetail = ref([]);

// 导航显隐：本页由 .right-content 内部滚动，全局 $isNavHidden 监听的是 window，故在此局部实现
const rightContentRef = ref(null);
const navHidden = ref(false);
const setNavHidden = debounce((scrollTop) => {
    navHidden.value = scrollTop > 200;
}, 100);
const onContentScroll = (e) => {
    setNavHidden(e.currentTarget?.scrollTop || 0);
};

//获取当前点击文章详情
const currentArticleId = ref(null);
const getCurrentArticleDetail = (article_id) => {
    currentArticleId.value = article_id || null;
    // 切换文章后内容回到顶部，导航同步恢复显示
    rightContentRef.value?.scrollTo({ top: 0 });
    navHidden.value = false;
};

const getColumnDataCount = async (master_tag) => {
    try {
        const response = await $http.get('main/getColumnArticles', {
            params: {
                master_tag
            }
        });
        columnDetail.value = response.articles || [];
        // 默认展示第一篇
        getCurrentArticleDetail(columnDetail.value[0]?.article_id);
    } catch (error) {
        console.error('获取专栏详情失败:', error);
    }
};
onMounted(() => {
    // 直接从路由参数获取并解密
    const encryptedId = route.params.id;
    decryptedId.value = decryptTag(encryptedId);
    getColumnDataCount(decryptedId.value);
});

</script>

<style scoped lang="scss">
#columnDetail {
    font-family: var(--app-font-family);
    display: flex;

    // 左侧目录
    .left-catalogue {
        position: absolute;
        left: 0;
        top: 0rem;
        width: 16rem;
        // background-color: var(--deco-light);
        overflow-y: auto;
        height: 100vh;
        padding: 1rem 0;
        -webkit-overflow-scrolling: touch;
        @include background(card-background);

        //栏目标题
        .column-title {
            font-size: 1.4rem;
            font-weight: bold;
            padding: 4rem 0 1rem 2rem;
            @include text-color(text-color);
        }

        // 每个目录项
        .catalogue-item {
            padding: 0.5rem 1rem;
            cursor: pointer;
            @include text-color(text-color);
            margin: 0.5rem 0;

            // 目录图片/标题
            .img_title {
                @include flexCenter(row, flex-start);
                gap: 1rem;

                .catalogue-cover {
                    min-width: 4.5rem;
                    min-height: 2.5rem;
                    border-radius: 0.2rem;

                    img {
                        width: 100%;
                        height: 100%;
                    }
                }

                .catalogue-title {
                    font-size: 0.9rem;
                    font-weight: bold;
                    @include flexCenter (column, flex-start);
                    gap: 0.8rem;

                    // 发布时间
                    .release-time {
                        font-size: 0.7rem;
                        margin: 0;
                        font-weight: 400;
                    }

                }
            }

            &:hover {
                @include background(primary-hover);
            }

            // 当前选中态：常亮标识（须位于 hover 之后，保证选中项不被 hover 覆盖）
            &.is-active {
                position: relative;
                // border-radius: 0.4rem;
                @include background(bg-card-glass);

                // 左侧强调竖条
                &::before {
                    content: '';
                    position: absolute;
                    right: 0;
                    top: 0.3rem;
                    bottom: 0.3rem;
                    width: 3px;
                    border-radius: 3px;
                    @include background(primary-color);
                }

                .catalogue-title span {
                    @include text-color(primary-color);
                }

                .release-time {
                    @include text-color(text-sec-color);
                }
            }
        }
    }

    // 右侧区域
    .right-rapper {
        flex: 1;
        overflow: hidden;

        // 右侧内容区域
        .right-content {
            position: fixed;
            right: 0;
            width: calc(100% - 16rem);
            height: 100%;
            overflow-y: auto;
            z-index: 0;

        }
    }
}
</style>