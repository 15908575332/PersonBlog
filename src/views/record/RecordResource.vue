<template>
  <!-- 导航 -->
  <div class="nav-wrapper" :class="[$isNavHidden ? 'navHiddenOut' : 'navHiddenIn']">
    <Navigation></Navigation>
  </div>
  <div id="recordResource">
    <!-- 背景设置 -->
    <div class="background__img">
      <!-- 背景图 -->
      <div class="backPhoto" :style="videoSrc"></div>
      <!-- 遮罩 -->
      <div class="back__text">
        <!-- 一级标题 -->
        <div class="title">{{ back__text_title }}</div>
        <!-- 二级标题 -->
        <div class="subtitle">{{ back__text_subtitle }}</div>
      </div>
    </div>
    <!-- 内容 -->
    <div class="container-content">
      <!-- 按钮导航 -->
      <div class="button__navigate">
        <button class="btn-7" v-for="(item, index) in navContent" :key="item.category_id"
          @click="toggleMoudle(item.category_id, index)" :class="{ btn__active: isActiveBtn == index }"
          :style="`--btn-color: ${assistanceColorByIndex(index)};`">
          <span>{{ item.nav_btn_title }}</span>
        </button>
      </div>
      <!-- 主模块 -->
      <div class="moudle__content">
        <!-- 横线 -->
        <div class="br">
          <img src="@/assets/icon/record/recordList/leaf.svg" alt="" width="18" />
          <span>发现</span>
        </div>
        <!-- 内容 -->
        <div v-for="(module, index) in mainContent" data-aos="fade-up" :key="index" class="module-container">
          <div :class="['module', getLayoutClass(index)]">
            <a @click="listDetail(module.article_id)" class="image">
              <LazyImage v-if="!module.cover_video_url" :src="module.cover_image_url" alt="Image" />
              <video v-else :src="module.cover_video_url" controls></video>
            </a>
            <div class="text__content">
              <!-- 发布 -->
              <div class="release">
                <img src="@/assets/icon/record/recordList/release.svg" alt="" />
                <span>发布于{{ release_time_format(module.release_time) }}</span>
              </div>
              <h1>{{ module.title }}</h1>
              <ul class="funcition">
                <li>
                  <img src="@/assets/icon/record/recordList/heat.svg" alt="heat" />
                  <span>{{ module.heat }}热度</span>
                </li>
                <li>
                  <img src="@/assets/icon/record/recordList/comment.svg" alt="comment" />
                  <span>{{ 0 }}评论</span>
                </li>
                <li>
                  <img src="@/assets/icon/record/recordList/like.svg" alt="like" />
                  <span>{{ module.like_count }}赞</span>
                </li>
              </ul>
              <div class="article__container">
                <p v-if="module.preface">{{ module.preface }}</p>
                <p v-else>暂无更多内容</p>
              </div>
              <div class="footer__tags">
                <p class="footer__tag footer__tag--aqua">
                  <span class="footer__tag-icon">
                    <img src="@/assets/icon/record/recordList/blog.svg" alt="blog" />
                  </span>
                  <span class="footer__tag-label">{{ module.master_tag }}</span>
                </p>
                <p class="footer__tag footer__tag--violet">
                  <span class="footer__tag-icon">
                    <img src="@/assets/icon/record/recordList/arrange.svg" alt="arrange" />
                  </span>
                  <span class="footer__tag-label">{{ module.sub_tag }}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 底部 -->
      <div style="margin: 2rem 0; font-size: 1rem; font-weight: 700">
        <span>~到底了~</span>
      </div>
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref, computed } from "vue"; //引入vue相关的api
import Navigation from "@/components/layout/NavigationMenu.vue"; //引入导航组件
import utils from "@/utils/getAssetsFile"; //引入获取静态资源的方法
import { useRouter } from "vue-router"; //引入路由相关的api
import { useMainStore } from "@/stores/maincontent"; // 引入store
import articleApi from "@/api/modules/article"; // 引入主内容接口
import { useAuthStore } from '@/stores/auth';
const authStore = useAuthStore();

const mainStore = useMainStore(); // 实例化store
const route = useRouter(); // 实例化路由
const isActiveBtn = ref(0); // 用于存储当前选中的按钮索引
const currentId = ref(null); // 用于存储当前选中的item的id
var imageContainerRef = ref(null); // 用于存储图片容器的引用
let observer = null; // 用于存储 IntersectionObserver 实例
var randomIndex = ref(0); // 用于存储背景选取随机数

/** ------------------------导航数据------------------------ */
const navContent = ref([]);
const fetchNavData = async () => {
  await mainStore.fetchNavData();
  navContent.value = mainStore.navData;
  if (navContent.value.length > 0) {
    toggleMoudle(navContent.value[0].category_id);
  }
};
/** ------------------------内容数据------------------------ */
const mainContent = ref([]); // 当前分类的文章

/** ------------------------导航栏按钮切换模块------------------------ */
const toggleMoudle = async (category_id = null, index = 0) => {
  currentId.value = category_id;
  isActiveBtn.value = index;
  try {
    const data = await articleApi.getArticleInfo(category_id, authStore.user.userId);
    mainContent.value = data?.result ?? [];
  } catch (error) {
    // 该分类没有文章时后端返回 404，按空列表处理，避免整块区域空白
    mainContent.value = [];
    if (error?.response?.status !== 404) {
      console.error("获取分类文章失败:", error);
    }
  }
};

//格式化发布时间
import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
const release_time_format = (date) => {
  return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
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
// 背景图源地址、文本存储数组
const videoUrls = ref([
  {
    imgSrc: utils.getAssetsFile("img/record/resource/resource_back1.png"),
    title: "Florence",
    subtitle: "当遇到你时，大脑连上CSGO都会掉帧",
  },
  {
    imgSrc: utils.getAssetsFile("img/record/resource/resource_back2.png"),
    title: "英雄联盟",
    subtitle: "有些错无法犯两次，有些事绝对不会无趣",
  },
  {
    imgSrc: utils.getAssetsFile("img/record/resource/resource_back3.png"),
    title: "Angel Beats!",
    subtitle: "声起立华乐独奏，曲末音无心结弦。",
  },
  {
    imgSrc: utils.getAssetsFile("img/record/resource/resource_back4.png"),
    title: "柴郡猫",
    subtitle: "如果你都不知道自己想去哪里，那去哪里都是一样的。",
  },
  {
    imgSrc: utils.getAssetsFile("img/record/resource/resource_back5.png"),
    title: "七律·和郭沫若同志",
    subtitle: "今日欢呼孙大圣，只缘妖雾又重来。",
  },
]);
// 返回具体渲染的背景图
const videoSrc = computed(() => {
  return {
    backgroundImage: `url('${videoUrls.value[randomIndex.value].imgSrc}')`,
  };
});
// 背景图一级标题
const back__text_title = computed(() => {
  return videoUrls.value[randomIndex.value].title;
});
// 背景图二级标题
const back__text_subtitle = computed(() => {
  return videoUrls.value[randomIndex.value].subtitle;
});

// 改变图片与内容的布局关系（图片/内容--> 左/右）
const getLayoutClass = (index) => {
  // 根据索引的奇偶性返回不同的类名
  return index % 2 === 0 ? "image-left" : "image-right";
};
// 导航按钮按序渲染颜色
import { assistanceColorByIndex } from '@/styles/palette';


//背景加载
const loadImage = () => {
  if (imageContainerRef.value) {
    imageContainerRef.value.style = videoSrc;
  }
};
// 监听图片容器的可见性变化决定背景图的加载状态
const createObserver = () => {
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadImage();
          observer.disconnect(); // 停止观察
        }
      });
    },
    {
      root: null, // 相对于视口进行观察
      rootMargin: "0px",
      threshold: 0.1, // 当元素的 10% 进入视口时触发
    }
  );

  if (imageContainerRef.value) {
    observer.observe(imageContainerRef.value);
  }
};

onMounted(() => {
  if (videoUrls.value.length > 0) {
    randomIndex.value = Math.floor(Math.random() * videoUrls.value.length); //背景图索引值
  }
  fetchNavData();
  getLayoutClass(); // 初始化布局类名
  createObserver(); // 初始化 IntersectionObserver
});
</script>
<style scoped lang="scss">
#recordResource {
  position: relative;
  // 建立页面级层叠上下文：背景图/遮罩的负层级只在本页内生效，
  // 不再逃逸到根层叠上下文与全局背景层（.background-container > .gradient-bg）争夺层级
  isolation: isolate;
  font-family: var(--app-font-family);
  font-size: 0.75rem;

  // 背景设置
  .background__img {
    height: 18rem;
    position: relative;


    // 背景图
    .backPhoto {
      width: 100%;
      height: 110%;
      background-size: cover;
      z-index: -1;
      background-position: center;
      position: absolute;
      top: 0;
      animation: zoomInDown 0.6s ease-out forwards;

    }

    // 遮罩
    &::after {
      content: "";
      @include mask-overlay(rgba(var(--mask-rgb), 0.125), 100%, absolute, -1);
      animation: zoomInDown 0.6s ease-out forwards;
    }

    .back__text {
      @include flexCenter(column, center);
      height: 100%;
      color: white;
      font-family: var(--app-font-family);
      z-index: 1;
      position: relative;
      top: 0;
      padding: 0 1rem;
      animation: zoomInDown 0.6s ease-out forwards;

      .title {
        font-size: 2.2rem;
      }

      .subtitle {
        margin-top: 3.13rem;
        font-size: 1.3rem;
      }
    }
  }

  .container-content {
    @include flexCenter(column, center);
    animation: zoomInUp 0.6s ease-out;
    padding-top: 1rem;

    // 选择按钮
    .button__navigate {
      padding: 1.5rem 1rem;
      width: 38rem;
      max-width: 40rem;
      border-radius: 10px;
      @include flexCenter(row, space-around);
      flex-wrap: wrap;
      transition: all 0.2s linear;
      box-shadow: var(--shadow-card);
      @include background('nav-color-rgb');
      font-size: 0.9rem;

      /* 7 */
      .btn-7 {
        color: var(--text-on-dark);
        margin: 0.2rem 0;
        font-family: var(--app-font-family);
        background: transparent;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
        display: inline-block;
        box-shadow: inset 2px 2px 2px 0px rgba(var(--highlight-rgb), 0.5),
          7px 7px 20px 0px rgba(var(--mask-rgb), 0.1),
          4px 4px 5px 0px rgba(var(--mask-rgb), 0.1);
        outline: none;
        border-radius: 5px;
        padding: 0;
        border: none;
        background-color: var(--btn-color);

        &>span {
          position: relative;
          display: block;
          border-radius: 5px;
          width: 100%;
          height: 100%;
          padding: 0.4rem 1rem;
        }

        &::before,
        &::after,
        &>span::before,
        &>span::after {
          position: absolute;
          content: "";
          right: 0;
          bottom: 0;
          background: var(--primary-color);
          transition: all 0.3s ease;
        }

        &>span::before,
        &>span::after {
          left: 0;
          top: 0;
        }

        &::before,
        &>span::before {
          height: 0%;
          width: 2px;
        }

        &::after,
        &>span::after {
          width: 0%;
          height: 2px;
        }

        &:hover {
          color: var(--deco-warning);
          background: transparent !important;

          &::before,
          &>span::before {
            height: 100%;
          }

          &::after,
          &>span::after {
            width: 100%;
          }
        }
      }

      &:hover {
        box-shadow: var(--shadow-elevated);
      }
    }

    // 主体模块
    .moudle__content {
      @include flexCenter(column, center);

      // 横线
      .br {
        width: 40rem;
        padding: 5px;
        margin-top: 2rem;
        border-bottom: 1px dashed var(--border-strong);

        img {
          margin-right: 0.5rem;
        }

        span {
          font-size: 1rem;
          color: var(--text-sec-color);
        }
      }

      // 内容
      .module-container {
        width: 40rem;
        max-width: 40rem;

        &:hover {
          transform: translateY(-8px);
        }

      }

      .module {
        display: flex;
        align-items: center;
        box-shadow: var(--shadow-card);
        margin-top: 2rem;
        @include background('card-background');
        border-radius: 0.2rem;
        overflow: hidden;
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
          box-shadow 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);


        .image {
          width: 50%;
          align-self: stretch;
          display: flex;
          justify-content: center;
          transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
          overflow: hidden;

          img,
          video {
            width: 100%;
          }
        }

        &.image-right {
          flex-direction: row-reverse;
        }
      }

      // 文字主体
      .text__content {
        padding: 0.9rem 1.5rem;
        height: 15rem;
        color: var(--text-on-dark);
        width: 20rem;

        img {
          margin-right: 0.25rem;
        }

        // 发布
        .release {
          display: flex;
          align-items: center;

          img {
            height: 0.8rem;
          }
        }

        // 标题
        h1 {
          margin: 0.75rem 0;
          font-size: 1rem;
          font-weight: 700;
          @include text-color('text-color');
          transition: color 0.35s;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        // 信息
        .funcition {
          @include flexCenter(row, flex-start);
          font-size: 0.6rem;
          align-items: center;

          li {
            margin-right: 0.5rem;
          }
        }

        .article__container {
          margin: 0.75rem 0;
          height: 6rem;

          p {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 4;
            line-height: 1.5rem;
            overflow: hidden;
            @include text-color('text-color');
            font-size: 0.8rem;
            text-indent: 2em;
          }
        }

        // 底部标签：照搬 B 项目 Chips「Colour variants」（glass + glass-chip 变体字面量）
        .footer__tags {
          @include flexCenter(row, flex-start);
          flex-wrap: wrap;
          gap: 0.5rem;

          .footer__tag {
            position: relative;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.1rem 0.6rem 0.1rem 0.5rem;
            border-radius: 10px;
            font-size: 0.82rem;
            font-weight: 400;
            letter-spacing: 0.02em;
            cursor: pointer;
            user-select: none;
            overflow: hidden;
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
            box-shadow:
              0 8px 32px rgba(0, 0, 0, 0.28),
              inset 0 1px 0 rgba(255, 255, 255, 0.3);
            // B 第一个 chip 的入场动画（chip-enter：缩放淡入）
            // fill 用 backwards 而非 both，避免动画结束后锁死 transform 导致 hover 上浮失效
            animation: chip-enter 360ms cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
            transition:
              background 180ms,
              border-color 180ms,
              box-shadow 180ms,
              transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);

            // .glass::before 顶部反射
            &::before {
              content: '';
              position: absolute;
              inset: 0;
              background: linear-gradient(135deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 50%);
              pointer-events: none;
              border-radius: inherit;
              z-index: 1;
            }

            .footer__tag-icon {
              position: relative;
              z-index: 2;
              width: 22px;
              height: 22px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              flex-shrink: 0;
              background: rgba(255, 255, 255, 0.15);
              border: 1px solid rgba(255, 255, 255, 0.2);
              overflow: hidden;

              img {
                width: 70%;
                height: 70%;
                object-fit: contain;
                margin: 0;
              }
            }

            .footer__tag-label {
              position: relative;
              z-index: 2;
              font-size: 0.7rem;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }

          // 变体一：aqua
          .footer__tag--aqua {
            background: rgba(94, 231, 223, 0.14);
            border: 1px solid rgba(94, 231, 223, 0.3);
            color: #5ee7df;
          }

          // 变体二：violet
          .footer__tag--violet {
            background: rgba(180, 144, 245, 0.14);
            border: 1px solid rgba(180, 144, 245, 0.3);
            color: #b490f5;
          }

          [data-theme='light'] & {
            .footer__tag {
              color: #0f172a;
              box-shadow:
                0 8px 32px rgba(0, 0, 0, 0.1),
                inset 0 1px 0 rgba(255, 255, 255, 0.9);

              &::before {
                background: linear-gradient(135deg, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0) 50%);
              }

              .footer__tag-icon {
                background: rgba(15, 23, 42, 0.08);
                border-color: rgba(15, 23, 42, 0.14);
              }
            }

            .footer__tag--aqua {
              background: rgba(8, 145, 178, 0.1);
              border-color: rgba(8, 145, 178, 0.3);
              color: #0891b2;
            }

            .footer__tag--violet {
              background: rgba(109, 40, 217, 0.1);
              border-color: rgba(109, 40, 217, 0.28);
              color: #6d28d9;
            }
          }

          @keyframes chip-enter {
            0% {
              opacity: 0;
              transform: scale(0.72) translateY(4px);
            }

            100% {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }
        }
      }
    }
  }
}

// 导航按钮激活时样式
.btn__active {
  color: var(--primary-sub) !important;
  background: var(--card-background) !important;

  &::before,
  &>span::before {
    height: 100% !important;
  }

  &::after,
  &>span::after {
    width: 100% !important;
  }
}
</style>
