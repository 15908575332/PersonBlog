<template>
  <div class="recordContent" :class="{ 'overflow-hidden': isInputOpen }">
    <!-- 导航 -->
    <div class="nav-wrapper" :class="[$isNavHidden ? 'navHiddenOut' : 'navHiddenIn']">
      <Navigation></Navigation>
    </div>
    <div class="backVideo">
      <video src="@/assets/videos/349107.mp4" autoplay loop></video>
    </div>
    <!-- 搜索栏 -->
    <div class="search" :class="{ search__open: isInputOpen }">
      <span class="closeInput" @click="inputBlur">×</span>
      <form class="search__form" @submit.prevent="handleSearch">
        <input type="text" ref="inputSearch" v-model="searchQuery" placeholder="请输入搜索内容" @focus="inputFocus" />
        <img src=" @/assets/icon/essay/informalEssaySearch.svg" @click="handleSearch" />
      </form>
      <div class="search__suggestion">
        <h3>一些有用的建议</h3>
        <div class="suggestion-tags">
          <span v-for="tag in tags.slice(0, 15)" :key="tag" class="suggestion-tag"
            @click="setTagToInput(tag.master_tag)">#{{ tag.master_tag }}</span>
        </div>
      </div>
    </div>
    <!-- 搜索结果 -->
    <div v-if="isSearching" class="search__result">
      <div class="menu search-result-menu">
        <div class="flex__layout">
          <img src=" @/assets/icon/record/recordList/search_result.svg" alt="advocate" style="width: 1.5rem;" />
          <span>“{{ searchTitle }}”</span>
        </div>
        <div class="flex__layout">
          <img src=" @/assets/icon/essay/informalEssayMore.svg" alt="informalEssayMore" />
          <span>MORE</span>
        </div>
      </div>
      <!-- 搜索结果为空 -->
      <div v-if="!searchResult.length > 0" class="noSearchResult">
        <div class="noSearchResult__img">
          <img src=" @/assets/img/record/content/noSearchResults.png" alt="noSearchResult" />
          <p>暂无搜索结果</p>
        </div>
      </div>
      <!-- 搜索结果渲染-->
      <div v-else>
        <div class="search_content_aera">
          <div class="search_item" v-for="item in searchResult" :key="item.article_id"
            :style="{ background: generateRandomGradient(item.article_id) }" @click="listDetail(item.article_id)"
            data-aos="zoom-in">
            <!-- 图片和一些数据 -->
            <div class="search_result_image">
              <LazyImage :src="item.cover_image_url" @load="onLoad" @error="onError" alt="Image" />
              <ul class="item_count">
                <li v-if="item.cover_video_url !== null">
                  <img src="@/assets/icon/record/recordList/countPlay-icon.svg" alt="play" />
                  <span>3</span>
                </li>
                <!-- 预览量 -->
                <li>
                  <img src="@/assets/icon/record/recordList/countCat-icon.svg" alt="cat" />
                  <span>{{ item.heat }}</span>
                </li>
                <!-- 点赞量 -->
                <li>
                  <img src="@/assets/icon/record/recordList/like.svg" alt="message" />
                  <span>{{ item.like_count }}</span>
                </li>
              </ul>
            </div>
            <h1>{{ item.title }}</h1>
            <div class="box-content">
              <h3 class="title">{{ item.sub_tag }}</h3>
              <span class="post">Web designer</span>
              <ul class="icon">
                <li><a href="#">♥</a></li>
                <li><a href="#">1</a></li>
              </ul>
            </div>
          </div>
        </div>
        <!-- 分页 -->
        <div class="paginate">
          <vue-awesome-paginate v-if="searchPagination.total > 0" :total-items="searchPagination.total"
            v-model="searchPagination.pageNum" :items-per-page="searchPagination.pageSize" :max-pages-shown="5"
            back-button-class="back-btn" next-button-class="next-btn" :show-ending-buttons="true"
            :show-breakpoint-buttons="true" @click="onClickHandler">
            <template #prev-button>
              <span>«</span>
            </template>

            <template #next-button>
              <span>»</span>
            </template>
          </vue-awesome-paginate>
        </div>
      </div>
    </div>
    <!-- 内容区域 -->
    <div v-else class="main__content">
      <!-- 导航栏 -->
      <div class="nav__card">
        <ul>
          <li class="nav__item" v-for="(module, index) in navContent" :key="module.order_id"
            @click="toggleMoudle(module.category_id, index)"
            :class="{ nav__itemActive: isActive == module.category_id }">
            <div class="hoverBanner" :style="{ opacity: isActive == module.category_id ? 1 : 0 }"></div>
            <a href="#">
              <div class="profile__picture">
                <LazyImage :src="module.category_img_url" alt="icon" />
              </div>
              <div>
                <h1>{{ module.nav_btn_title }}</h1>
                <p>{{ module.nav_btn_subtitle }}</p>
              </div>
            </a>
          </li>
        </ul>
      </div>

      <div class="content__container">
        <!-- 推荐位 -->
        <section v-if="advocateItems && advocateItems.length > 0">
          <div class="menu advocate-menu">
            <div class="flex__layout">
              <img src=" @/assets/icon/record/recordList/advocate.svg" alt="advocate" style="width: 2.9rem;" />
            </div>
            <div class="flex__layout">
              <img src=" @/assets/icon/essay/informalEssayMore.svg" alt="informalEssayMore" />
              <span class="advocate-more">MORE</span>
            </div>
          </div>
          <div class="content_aera advocate">
            <div class="specific__content" v-for="item in advocateItems" :key="item.id">
              <div v-if="item.has_advocate">
                <a class="image" @click="listDetail(item.article_id)" data-aos="zoom-in">
                  <LazyImage :src="item.cover_image_url" @load="onLoad" @error="onError" alt="Image" />
                  <button v-if="item.cover_video_url !== null && playButtonReview" class="play-button"></button>
                  <div class="item__count">
                    <ul>
                      <li v-if="item.cover_video_url !== null">
                        <img src="@/assets/icon/record/recordList/countPlay-icon.svg" alt="play" />
                        <span>3</span>
                      </li>
                      <!-- 预览量 -->
                      <li>
                        <img src="@/assets/icon/record/recordList/countCat-icon.svg" alt="cat" />
                        <span>{{ item.heat }}</span>
                      </li>
                      <!-- 点赞量 -->
                      <li>
                        <img src="@/assets/icon/record/recordList/like.svg" alt="message" />
                        <span>{{ item.like_count }}</span>
                      </li>
                    </ul>
                  </div>
                </a>
                <div class="text__content">
                  <!-- 发布 -->
                  <h1>{{ item.title }}</h1>
                  <div class="release">
                    <span>{{ item.username }}</span><span>{{ release_time_format(item.release_time) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <!-- 常规内容 -->
        <section>
          <div class="menu">
            <div class="flex__layout" v-if="navContent.length > 0">
              <img src=" @/assets/icon/essay/informalEssayMenu.svg" alt="informalEssayMenu" />
              <span>{{ navContent[currentIndex || 0].nav_btn_title }}</span>
            </div>
            <div class="flex__layout">
              <img src=" @/assets/icon/essay/informalEssayMore.svg" alt="informalEssayMore" />
              <span>MORE</span>
            </div>
          </div>
          <div class="content_aera">
            <div class="specific__content" v-for="item in paginatedItems" :key="item.id">
              <a class="image" @click="listDetail(item.article_id)" data-aos="zoom-in">
                <video v-if="item.cover_video_url" class="videos" :src="item.cover_video_url" loop playsinline
                  preload="metadata">
                </video>
                <LazyImage v-else :src="item.cover_image_url" @load="onLoad" @error="onError" alt="Image" />
                <button v-if="item.cover_video_url !== null && playButtonReview" class="play-button"></button>
                <div class="item__count">
                  <ul>
                    <li v-if="item.cover_video_url !== null">
                      <img src="@/assets/icon/record/recordList/countPlay-icon.svg" alt="play" />
                      <span>3</span>
                    </li>
                    <!-- 预览量 -->
                    <li>
                      <img src="@/assets/icon/record/recordList/countCat-icon.svg" alt="cat" />
                      <span>{{ item.heat }}</span>
                    </li>
                    <!-- 点赞量 -->
                    <li>
                      <img src="@/assets/icon/record/recordList/like.svg" alt="message" />
                      <span>{{ item.like_count }}</span>
                    </li>
                  </ul>
                </div>
              </a>
              <div class="text__content">
                <!-- 发布 -->
                <h1>{{ item.title }}</h1>
                <div class="release">
                  <span>{{ item.username }}</span><span>{{ release_time_format(item.release_time) }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
        <!-- 分页 -->
        <div class="paginate">
          <vue-awesome-paginate v-if="totalItems > 0" :total-items="totalItems" v-model="currentPage"
            :items-per-page="pageSize" :max-pages-shown="5" back-button-class="back-btn" next-button-class="next-btn"
            :show-breakpoint-buttons="true" @click="onClickHandler">
            <template #prev-button>
              <span>«</span>
            </template>

            <template #next-button>
              <span>»</span>
            </template>
          </vue-awesome-paginate>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import Navigation from "@/components/layout/NavigationMenu.vue";
import { useRouter } from "vue-router"; //引入路由相关的api
const route = useRouter(); // 实例化路由
import { useMainStore } from "@/stores/maincontent";
const mainStore = useMainStore();
import articleApi from "@/api/modules/article";
import utils from "@/utils/getAssetsFile";
import AOS from "aos";
import { useAuthStore } from '@/stores/auth';
import {
  onMounted,
  computed,
  ref,
  nextTick,
  getCurrentInstance
} from "vue";
const authStore = useAuthStore();
const $http = getCurrentInstance().appContext.config.globalProperties.$http;

/** ------------------------ 搜索结果处理 ------------------------ */
const isInputOpen = ref(false); // 控制搜索框的打开状态
const isSearching = ref(false); // 控制搜索结果的显示状态
const searchQuery = ref(""); // 搜索关键词
const searchResult = ref([]); // 搜索结果
const searchPagination = ref({ // 搜索结果分页信息
  total: 0,
  pageNum: 1,
  pageSize: 10,
  totalPages: 0
});
const searchTitle = ref('');
const inputBlur = () => {
  isInputOpen.value = false;
};
const inputFocus = () => {
  isInputOpen.value = true;
};
const inputSearch = ref(null); // 用于获取input元素
function setTagToInput(tag) {
  searchQuery.value = tag;
  isInputOpen.value = true;
  nextTick(() => {
    inputSearch.value && inputSearch.value.focus(); // 确保input元素存在后再聚焦
  })
  handleSearch();
}
const handleSearch = async () => {
  isSearching.value = true; // 开始搜索，显示搜索结果区域
  if (searchQuery.value.trim() === "") {
    return; // 避免空搜索
  }
  try {
    const res = await $http.get('/main/searchTags', {
      params: {
        keyword: searchQuery.value,
        pageNum: searchPagination.value.pageNum,
        pageSize: searchPagination.value.pageSize
      }
    });
    searchResult.value = res.data?.results || [];
    searchTitle.value = res.data?.searchKey || '搜索结果';
    searchPagination.value = res?.pagination || {};
    searchQuery.value = '';
    inputBlur();
    // 输入框失去焦点
    inputSearch.value.blur();

  } catch (error) {
    console.error('搜索失败:', error);
    isSearching.value = false; // 搜索失败，隐藏搜索结果区域
  }
}
//搜索结果随机背景色（主题感知）
const generateRandomGradient = (seed) => {
  // 使用文章ID作为种子，确保同一文章每次显示相同的渐变
  const seedNum = seed ? String(seed).split('').reduce((a, b) => a + b.charCodeAt(0), 0) : Math.random();
  const angle = Math.floor(seedNum % 360);

  // 主题感知的渐变方案
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  if (isDark) {
    // 暗色主题：深色背景 + 主题色微光
    const darkGradients = [
      `linear-gradient(${angle}deg, rgba(var(--primary-color-rgb),.1) 0%, rgba(var(--mask-rgb),.9) 100%)`,
      `linear-gradient(${angle}deg, rgba(var(--primary-sub-rgb),.1) 0%, rgba(var(--mask-rgb),.9) 100%)`,
      `linear-gradient(${angle}deg, rgba(var(--color-accent-rgb),.1) 0%, rgba(var(--mask-rgb),.9) 100%)`
    ];
    const index = Math.floor(seedNum % darkGradients.length);
    return darkGradients[index];
  } else {
    // 亮色主题：柔和渐变
    const lightGradients = [
      `linear-gradient(${angle}deg, rgba(var(--primary-color-rgb),.15) 0%, rgba(var(--highlight-rgb),.9) 100%)`,
      `linear-gradient(${angle}deg, rgba(var(--primary-sub-rgb),.15) 0%, rgba(var(--highlight-rgb),.9) 100%)`,
      `linear-gradient(${angle}deg, rgba(var(--color-accent-rgb),.15) 0%, rgba(var(--highlight-rgb),.9) 100%)`
    ];
    const index = Math.floor(seedNum % lightGradients.length);
    return lightGradients[index];
  }
};
/** ------------------------ 导航数据 ------------------------ */
const navContent = ref([]);
const fetchNavData = async () => {
  await mainStore.fetchNavData();
  navContent.value = mainStore.navData;
  if (navContent.value.length > 0) {
    toggleMoudle(navContent.value[0].category_id);
  }
}


/** ------------------------格式化时间------------------------ */
import dayjs from "dayjs";
import 'dayjs/locale/zh-cn';
const release_time_format = ((date) => {
  return dayjs(date).format('YYYY-MM-DD');
})

/** ------------------------内容数据------------------------ */
const contentData = ref([]); // 当前分类的文章
const articleTags = ref([]); // 当前分类的标签
const articleLoading = ref(false); // 当前分类是否在请求中
const mainContent = computed(() => {
  return contentData.value || [];
})
const advocateItems = computed(() =>
  mainContent.value.filter(item => item.has_advocate === 1)
)
const tags = computed(() => {
  return articleTags.value;
})
const isActive = ref(); //当前激活导航
const currentId = ref(); //设置当前ID
const currentIndex = ref(0); // 当前选中的导航索引

const toggleMoudle = async (category_id = null, index) => {
  isActive.value = category_id;
  currentId.value = category_id;
  currentIndex.value = index;
  articleLoading.value = true;
  try {
    const data = await articleApi.getArticleInfo(category_id, authStore.user.userId);
    contentData.value = data?.result ?? [];
    articleTags.value = data?.tags ?? [];
  } catch (error) {
    // 该分类没有文章时后端返回 404，按空列表处理，避免整块区域空白
    contentData.value = [];
    articleTags.value = [];
    if (error?.response?.status !== 404) {
      console.error("获取分类文章失败:", error);
    }
  } finally {
    articleLoading.value = false;
  }
  onClickHandler(1);
};
const
  playButtonReview = ref(false), // 用于控制图片加载状态
  onLoad = () => {
    if (!articleLoading.value) {
      // 图片加载完成后执行的逻辑
      playButtonReview.value = true;
    }
  },
  onError = () => {
    // 图片加载失败后执行的逻辑
    console.error("图片加载失败");
  };
//传入需要渲染的id，与查询参数fatherId，跳转到listDetail页面
const listDetail = (id) => {
  route.push({
    name: "listDetail",
    params: {
      id: id,
    },
  });
};

// 分页
var currentPage = ref(1); // 当前页码
var pageSize = ref(10); // 每页显示的项数
var paginatedItems = ref([]); // 存储分页后的项目列表，实际页面渲染的数据集
var totalItems = computed(() => {
  // 总项数（通常你会从服务器获取这个值，但在这里我们直接知道）
  return mainContent.value.length;
});
const onClickHandler = (page) => {
  currentPage.value = page;
  calculatePaginatedItems();
};
const calculatePaginatedItems = () => {
  //计算和更新分页后的项目列表
  const startIndex = (currentPage.value - 1) * pageSize.value;
  const endIndex = startIndex + pageSize.value;
  //提取数组中从startIndex到endIndex（不包括endIndex）的部分，这部分即为当前页的项目列表
  paginatedItems.value = mainContent.value.slice(startIndex, endIndex);
};
onMounted(() => {
  fetchNavData();
  AOS.init({
    offset: 110,
  });
});
</script>

<style lang="scss">
.recordContent {
  font-family: var(--app-font-family);
  user-select: none;
  min-height: 100vh;
  $main_content_width: 60rem;

  // 背景视频
  .backVideo {
    width: 100%;
    height: 25rem;
    overflow: hidden;
    @include background('bg-image-fallback');
    animation: zoomInDown 0.6s ease-out;
    border-bottom: none;
    position: relative;

    video {
      width: 100vw;
      width: 100%;
      height: 100%;
      object-fit: cover;
      @include background('bg-image-fallback');
      display: block;
    }

    &::after {
      content: "";
      @include mask-overlay(rgba(var(--mask-rgb), 0.1));
      pointer-events: none;
    }
  }

  .search {
    @include flexCenter(center, center);
    height: 100px;
    width: 100%;
    position: absolute;
    top: 15vh;

    .closeInput {
      position: absolute;
      top: 10vh;
      right: 30vw;
      color: var(--primary-color);
      font-size: 1.5rem;
      cursor: pointer;
      z-index: 2;
      opacity: 0;
    }

    .search__form {
      transform: scale3d(0.9, 0.9, 1);
      transition: transform 0.5s;
      transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);

      input {
        border-radius: 1rem;
        border: 2px solid var(--primary-color);
        padding: 0.3rem 1rem;
        padding-right: 2rem;
        width: 20rem;
        color: var(--text-color);
        font-size: 0.9rem;
        display: flex;
        font-family: var(--app-font-family);
        align-items: center;
        background-color: transparent;
        letter-spacing: 0.01em;

        &::placeholder {
          color: var(--text-on-dark);
          font-size: 0.9rem;
        }
      }

      img {
        width: 1.2rem;
        transition: all 0.3s;
        position: absolute;
        top: 0.2rem;
        right: 0.5rem;

        &:hover {
          cursor: pointer;
          transform: scale(1.1);
        }
      }
    }

    .search__suggestion {
      width: 40vw;
      position: absolute;
      top: 25vh;
      z-index: -1;

      .suggestion-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.8rem;
        margin-top: 0.5rem;
      }

      .suggestion-tag {
        display: inline-block;
        background: var(--bg-tag);
        border: 1px solid var(--primary-color);
        color: var(--text-on-dark);
        border-radius: 1rem;
        padding: 0.2rem 0.8rem;
        font-size: 0.95rem;
        cursor: pointer;
        opacity: 0;
        transform: translate3d(0, 100px, 0);
        transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
        pointer-events: none;
      }

      .suggestion-tag:hover {
        background: var(--primary-sub);
        color: var(--text-on-dark);
        transition: all ease 0.4s;
      }

      h3,
      .suggestion-tag {
        opacity: 0;
        transform: translate3d(0, 100px, 0);
        transition: opacity 0.2s, transform 0.5s;
        transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
      }

      h3 {
        padding: 1rem 0;
        font-size: 1.2rem;
        color: var(--primary-color);
      }
    }

    &::before {
      content: "";
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      background: var(--bg-overlay);
      opacity: 0;
      transition: opacity 0.5s;
      transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
      z-index: 1;
    }
  }

  // 搜索框激活时
  .search__open {
    .closeInput {
      opacity: 1;
      transition: opacity 0.5s;
      transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
    }

    .search__form {
      z-index: 2;
      transform: translate3d(0, 15vh, 0) translate3d(0, -50%, 0) scale3d(1.2, 1.2, 1);
    }

    .search__suggestion {
      display: block;
      z-index: 2;

      .suggestion-tag,
      h3 {
        opacity: 1;
        transform: translate3d(0, 0, 0);
        transition: opacity 0.5s, transform 0.5s;
        transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
        pointer-events: auto;
      }

      .suggestion-tag {
        transition-delay: 0.1s;
      }
    }

    &::before {
      opacity: 1;
      pointer-events: auto; // 激活时才拦截点击
    }
  }

  // 搜索结果区域
  .search__result {
    width: 100%;
    max-width: $main_content_width;
    margin: 0 auto;
    padding: 0 1rem;
    position: relative;
    z-index: 0;

    .menu {
      @include flexCenter(row, space-between);
      border-bottom: 1px solid var(--border-subtle);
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
          color: var(--primary-sub);
        }
      }
    }

    .search-result-menu {
      border-color: var(--primary-color);
    }

    .noSearchResult {
      padding: 2rem 0;

      .noSearchResult__img {
        @include flexCenter(column, center);

        img {
          width: 20rem;
        }

        p {
          font-size: 1rem;
          @include text-color('text-sec-color');
        }
      }
    }

    // 搜索结果内容区域
    .search_content_aera {
      @include flexCenter(column, flex-start);
      gap: 1rem;
      flex-wrap: wrap;
      padding: 1.5rem 0.5rem;

      .search_item {
        overflow: hidden;
        position: relative;
        @include flexCenter(row, flex-start);
        width: 100%;
        height: 8rem;
        padding: 0.2rem;
        border-radius: 0.75rem;
        z-index: 1;
        border: 1px solid var(--border-subtle);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
          box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1),
          border-color 0.18s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-elevated);
          border-color: var(--border-default);

          &::before {
            opacity: 1;
            right: -6%;
          }

          &::after {
            opacity: 1;
            top: -113%;
          }

          .box-content {
            right: 5%;
          }
        }

        &::before,
        &::after {
          content: "";
          background: radial-gradient(circle at 23% 70%, rgba(var(--highlight-rgb), 0.8), var(--bg-surface) 30%);
          width: 20%;
          height: 150%;
          opacity: 0;
          transform: rotate(40deg);
          position: absolute;
          top: -20%;
          right: -25%;
          z-index: 1;
          transition: all 0.5s ease;
        }

        &::after {
          background: rgba(var(--highlight-rgb), 0.5);
          right: auto;
          right: 9%;
          top: -131%;
        }

        .search_result_image {
          width: 20%;
          height: 100%;
          position: relative;
          border-radius: 0.2rem;
          overflow: hidden;
          @include background('bg-image-fallback');

          img {
            width: 100%;
            height: 100%;
          }

          .item_count {
            position: absolute;
            bottom: 0.2rem;
            left: 0.2rem;
            display: flex;

            li {
              @include flexCenter(row, center);
              margin-right: 0.2rem;

              img {
                width: 0.9rem;
                margin-right: 0.2rem;
              }

              span {
                font-size: 0.8rem;
                color: white;
                font-weight: 700;
              }
            }
          }
        }

        h1 {
          font-weight: 700;
          font-size: 1rem;
          margin-left: 1rem;
          @include text-color('text-color');
        }

        .box-content {
          text-align: right;
          transform: translateY(-50%);
          position: absolute;
          top: 50%;
          right: -100%;
          z-index: 2;
          transition: all .5s;

          .title {
            @include text-color('text-color');
            font-size: 23px;
            font-weight: 700;
            text-transform: uppercase;
            margin: 0 0 3px 0;
          }

          .post {
            font-size: 16px;
            text-transform: capitalize;
            margin: 0 0 10px;
            display: block;
            color: var(--text-sec-color);
          }

          .icon {
            padding: 0;
            margin: 0;
            list-style: none;

            li {
              display: inline-block;
              margin: 0 4px;

              a {
                @include text-color('text-color');
                background-color: var(--card-background);
                font-size: 18px;
                text-align: center;
                line-height: 35px;
                height: 35px;
                width: 35px;
                border-radius: 50%;
                display: block;
                transition: all 0.3s;

                &:hover {
                  @include text-color('card-background');
                  background-color: var(--text-color);
                  border-radius: 10%;
                  box-shadow: 0 0 5px var(--text-color) inset;
                }
              }
            }
          }
        }

        @media only screen and (max-width:990px) {
          .box {
            margin: 0 0 30px;
          }
        }

        @media only screen and (max-width:479px) {
          .box .title {
            font-size: 20px;
          }
        }
      }
    }

    // 搜索结果分页
    .paginate {
      @include pagination-styles;
    }
  }

  // 内容区域
  .main__content {
    width: 100%;
    max-width: $main_content_width;
    margin: 0 auto;
    padding: 0 1rem;
    animation: zoomInUp 0.6s ease-out;
    background: transparent;
    margin-top: -1px;
    border-top: none;

    .nav__card {
      ul {
        width: 100%;
        max-width: $main_content_width;
        @include flexCenter(row, space-around);
        gap: 0.5rem;
      }

      .nav__itemActive {
        transform: translateY(-60%) !important;

        h1 {
          color: var(--text-color) !important;
        }
      }

      .nav__item {
        height: 100%;
        transform: translateY(-50%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
          box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1),
          border-color 0.18s ease;
        border-radius: 0.875rem;
        background-color: var(--bg-card-glass);
        border: 1px solid var(--border-subtle);
        overflow: hidden;

        p {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .hoverBanner {
          width: 100%;
          height: 100%;
          position: absolute;
          top: 0;
          z-index: -1;
          background-image: url("@/assets/img/record/banner-hover.png");
          background-size: 100% 100%;
          opacity: 0;
          transition: all 0.3s;
        }

        &:hover {
          cursor: pointer;
          transform: translateY(-60%);
          box-shadow: var(--shadow-elevated);
          border-color: var(--border-default);

          .hoverBanner {
            opacity: 1;
          }
        }

        .profile__picture {
          width: 3rem;
          height: 3rem;
          border-radius: 50%;
          @include background('primary-color');
          overflow: hidden;
          margin-right: 0.5rem;

          img {
            width: 100%;
            height: 100%;
          }
        }

        a {
          @include flexCenter(row, flex-start);
          padding: 0.5rem;
          min-width: 14rem;

          h1 {
            font-size: 1.2rem;
            @include text-color('text-color');
            padding: 0.5rem 0;
            font-weight: 700;
          }

          p {
            font-size: 0.9rem;
            @include text-color('text-sec-color');
          }
        }
      }
    }

    .content__container {
      .menu {
        @include flexCenter(row, space-between);
        border-bottom: 1px solid var(--border-subtle);
        padding: 0.2rem;
        padding-top: 2rem;
        position: relative;

        .flex__layout {
          @include flexCenter(row, center);
          justify-content: flex-start;

          img {
            width: 1.2rem;
            margin-right: 0.5rem;
          }

          span {
            font-size: 1rem;
            color: var(--primary-sub);
          }
        }
      }

      .advocate-menu {
        border-color: var(--primary-color);
        padding: 1.2rem 0.2rem 0.5rem;

        .flex__layout:first-child {
          img {
            width: 2.5rem;
          }
        }

        .flex__layout:last-child {
          gap: 0.3rem;

          img {
            opacity: 0.7;
          }

          span {
            font-weight: 600;
            font-size: 0.8rem;
            letter-spacing: 0.06em;
            color: var(--primary-color) !important;
          }
        }
      }

      .advocate-more {
        color: var(--primary-color) !important;
      }

      .content_aera {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
        gap: 1rem;
        padding: 1.5rem 0.5rem;

        .specific__content {
          height: 12.5rem;
          @include flexCenter(column, space-between);
          border-radius: 0.7rem;
          overflow: hidden;
          cursor: pointer;
          position: relative;
          // 外观统一：照搬 B 项目 .glass.glass--liquid.footer__cta 的液态玻璃
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.18);
          backdrop-filter: blur(60px);
          -webkit-backdrop-filter: blur(60px);
          // 暗色主题：只保留静态玻璃阴影，不做 edge-glow 呼吸光晕
          box-shadow:
            0 8px 32px rgba(0, 0, 0, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1),
            border-color 0.18s ease;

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

          &:hover {
            transform: translateY(-3px);
            box-shadow: var(--shadow-elevated);
            border-color: var(--border-default);

            .item__count {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .image {
            width: 100%;
            height: 100%;
            display: block;
            overflow: hidden;
            @include background('bg-image-fallback');


            .videos {
              width: 100%;
              height: 100%;
              object-fit: cover;
              position: absolute;
              top: 0;
              left: 0;
            }

            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              transition: transform 0.5s ease;
            }
          }

          .text__content {
            position: relative;
            background: linear-gradient(180deg,
                var(--bg-card-glass) 0%,
                rgba(var(--bg-card-glass-rgb), 0.92) 100%);
            width: 100%;
            padding: 0.7rem 0.6rem 0.5rem;
            transition: background 0.3s ease;

            // 顶部装饰色条
            &::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0.6rem;
              right: 0.6rem;
              height: 2px;
              border-radius: 1px;
              background: linear-gradient(90deg,
                  var(--primary-color) 0%,
                  var(--primary-sub) 50%,
                  transparent 100%);
              opacity: 0.55;
            }

            .release {
              display: flex;
              align-items: center;
              font-size: 0.65rem;
              font-weight: 400;
              margin-bottom: 0.35rem;
              color: var(--text-sec-color);
              border-radius: 0.2rem;
              width: fit-content;
              overflow: hidden;

              span {
                color: var(--text-on-dark);
                padding: 0.1rem 0.2rem;
                @include flexCenter(center, center);
                font-size: 0.65rem;
              }

              span:nth-child(1) {
                // background-color: $pr;
                @include background('color-accent');
              }

              span:nth-child(2) {
                background-color: var(--primary-color);

              }
            }

            h1 {
              font-size: 0.88rem;
              font-weight: 650;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
              line-height: 1.4;
              letter-spacing: 0.01em;
              color: var(--text-color);
              padding-bottom: 0.15rem;
              transition: color 0.2s ease;
            }

            // hover 时标题微变
            .specific__content:hover & h1 {
              color: var(--primary-color);
            }
          }
        }

        // 视频播放按钮
        .play-button {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 3rem;
          height: 2rem;
          background: rgba(var(--mask-rgb), 0.6);
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.3s ease;

          &::before {
            content: "";
            width: 0;
            height: 0;
            border-left: 20px solid white;
            border-top: 10px solid transparent;
            border-bottom: 10px solid transparent;
          }
        }

        // 悬浮计数徽章（hover 时才显示，右上角）
        .item__count {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          opacity: 0;
          transform: translateY(-4px);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);

          ul {
            @include flexCenter(row, flex-start);

            li {
              @include flexCenter(row, center);
              font-size: 0.72rem;
              font-weight: 500;
              padding: 3px 8px;
              margin-right: 0.3rem;
              background: rgba(var(--mask-rgb), 0.6);
              backdrop-filter: blur(8px);
              color: var(--text-on-dark);
              border-radius: 12px;

              img {
                padding-right: 0.2rem;
                height: 0.65rem !important;
                transform: scale(1) !important;
              }
            }
          }
        }
      }

      // 推荐位 - 视觉突出设计
      .advocate {
        position: relative;

        // 推荐位卡片
        .specific__content {
          border-color: var(--border-default);
          border-width: 1.5px;
          border-radius: 0.85rem;
          box-shadow: var(--shadow-card);

          &:hover {
            border-color: var(--color-accent);
            box-shadow:
              0 4px 20px rgba(var(--color-accent-rgb), 0.18),
              0 0 0 1px rgba(var(--color-accent-rgb), 0.12) inset;
          }

          // 让包裹层div撑满flex容器
          >div {
            flex: 1;
            min-height: 0;
            width: 100%;
            display: flex;
            flex-direction: column;
          }

          // 推荐位文字区
          .text__content {
            &::before {
              height: 2.5px;
              opacity: 0.7;
            }

            h1 {
              font-size: 0.95rem;
              font-weight: 700;
            }
          }

          // hover 标题变 accent 色
          &:hover .text__content h1 {
            color: var(--primary-color);
          }
        }

        // 首个推荐位 - 特大卡片
        .specific__content:first-child {
          grid-column: span 2;
          height: 17rem;

          // 推荐角标（复用基类 ::after 光斑伪元素，需清掉光斑的尺寸/模糊/动画）
          &::after {
            content: '推荐';
            position: absolute;
            top: 0.6rem;
            left: 0.6rem;
            right: auto;
            width: auto;
            height: auto;
            z-index: 0;
            padding: 0.18rem 0.6rem;
            font-size: 0.68rem;
            font-weight: 700;
            letter-spacing: 0.04em;
            color: var(--text-on-dark);
            border-radius: 0.3rem;
            box-shadow: 0 2px 8px rgba(var(--color-accent-rgb), 0.35);
            background: var(--primary-sub);
            opacity: 1;
            filter: none;
            animation: none;
            pointer-events: none;
          }

          &:hover {
            border-color: var(--color-accent);
            box-shadow:
              0 6px 28px rgba(var(--color-accent-rgb), 0.22),
              0 0 0 1.5px rgba(var(--color-accent-rgb), 0.15) inset,
              0 0 80px rgba(var(--color-accent-rgb), 0.06);
          }

          .text__content {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            padding: 0.8rem 1rem;
            background: linear-gradient(180deg,
                transparent 0%,
                rgba(var(--mask-rgb), 0.65) 100%);

            &::before {
              display: none;
            }

            .release {
              color: rgba(var(--highlight-rgb), 0.8);
            }

            h1 {
              color: var(--text-on-dark);
              font-size: 1.15rem;
              font-weight: 750;
              text-shadow: 0 1px 4px rgba(var(--mask-rgb), 0.4);
            }
          }
        }
      }

      // 内容分页
      .paginate {
        position: relative;
        z-index: 1;
        @include pagination-styles;
      }
    }
  }
}

.recordContent.overflow-hidden {
  overflow: hidden;
  height: 100vh;
}
</style>
