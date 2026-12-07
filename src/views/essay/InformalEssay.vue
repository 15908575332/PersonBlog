<template>
  <div id="informalEssay">
    <!-- 导航 -->
    <div class="nav-wrapper" :class="[$isNavHidden ? 'navHiddenOut' : 'navHiddenIn']">
      <Navigation></Navigation>
    </div>

    <!-- 头部：液态玻璃 Hero（结构照 B 项目 header 模块，配色/字体取本站） -->
    <header class="hero">
      <span class="hero__kicker">Personal Blog · 记录 · 分享</span>
      <h1 class="hero__title" :aria-label="HERO_FULL_TEXT">
        <span class="hero__title-ghost" aria-hidden="true">直挂云帆济沧海</span>
        <span class="hero__title-typed" aria-hidden="true">{{ heroTyped }}<i class="hero__cursor"></i></span>
      </h1>
      <p class="hero__sub">
        桃李春风一杯酒，江湖夜雨十年灯。这里存放我的学习笔记、技术思考与生活碎片，愿每一次记录都有回响。
      </p>
      <div class="hero__cta">
        <a class="hero__btn hero__btn--primary" href="#infoContent">浏览文章 →</a>
        <a class="hero__btn hero__btn--ghost" href="#aboutSite">关于本站</a>
      </div>
      <div class="hero__stats">
        <div class="hero__stat">
          <div class="hero__stat-num">93</div>
          <div class="hero__stat-desc">文章</div>
        </div>
        <div class="hero__stat">
          <div class="hero__stat-num">6</div>
          <div class="hero__stat-desc">分类</div>
        </div>
        <div class="hero__stat">
          <div class="hero__stat-num">127038</div>
          <div class="hero__stat-desc">访问量</div>
        </div>
      </div>
    </header>
    <div class="container">
      <div class="content" id="infoContent">
        <div class="content__box">
          <div class="left">
            <div class="personCard box__shadow">
              <div class="profilePicture">
                <img :src="authStore.user.avatarUrl" alt="profilePicture" />
              </div>
              <div class="nickname">
                <h1>{{ authStore.user.username }}</h1>
              </div>
              <div class="separate">
                <ul>
                  <li>
                    <span>文章</span>
                    <span>93</span>
                  </li>
                  <li>
                    <span>分类</span>
                    <span>6</span>
                  </li>
                  <li>
                    <span>访问量</span>
                    <span>127038</span>
                  </li>
                </ul>
              </div>
              <div class="interest">
                <img src="@/assets/icon/essay/friend.svg" alt="friend" />
                <span>朋友圈</span>
              </div>
            </div>
            <!-- 搜索文章 -->
            <div class="search box__shadow">
              <h1>搜索</h1>
              <form class="search__form">
                <input type="text" v-model="searchQuery" placeholder="搜索文章" />
                <img src=" @/assets/icon/essay/informalEssaySearch.svg" alt="" />
              </form>
            </div>
            <!-- 友站 -->
            <div class="friendWeb box__shadow">
              <h1>💯友站</h1>
            </div>
            <!-- 留言滚动 -->
            <div class="scrollMessage">
              <scroll-message :containerWidth="295" :messages="messageList"></scroll-message>
            </div>
            <!-- 推荐位 -->
            <div class="recommend box__shadow">
              <h1>🍃推荐位</h1>
              <div class="recommend__content">
                <div class="recommend__content__box">
                  <img src="@/assets/img/essay/infomalEssayPicture.jpg" alt="" />
                </div>
              </div>
              <h2>【紫韵数据】我的奋斗</h2>
              <button class="play-button"></button>
            </div>

            <!-- 标签云 -->
            <TagCard :tags="allTags" />

            <!-- 锚点导航 -->
            <div class="anchorPointNav">
              <ul class="anchorPointList">
                <li v-for="module in navData" :key="module.category_id">
                  <a href="#" @click.prevent="scrollToSection(module.category_id)">
                    <p>速览</p>
                    <p :data-pio-title="module.nav_btn_title">{{ module.nav_btn_title }}</p>
                    <p>{{ module.nav_btn_subtitle }}</p>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div class="right">
            <div class="notice">
              <p>
                <img src="@/assets/icon/essay/notice.svg" alt="notice" />
                <span>公告：本站为个人博客，用于记录个人学习笔记，如有侵权请联系删除</span>
              </p>
            </div>
            <div class="content__container">
              <!-- 生活倒影 -->
              <section v-for="module in navData" :key="module.category_id" :id="module.category_id">
                <div class="menu">
                  <div class="flex__layout">
                    <img src=" @/assets/icon/essay/informalEssayMenu.svg" alt="" />
                    <span>{{ module.nav_btn_title }}</span>
                  </div>
                  <div class="flex__layout">
                    <img src=" @/assets/icon/essay/informalEssayMore.svg" alt="" />
                    <span>MORE</span>
                  </div>
                </div>
                <div class="right__content_aera">
                  <div class="specific__content box__shadow" v-for="(item, index) in dataContent[module.category_id]"
                    :key="index">
                    <figure class="image c4-izmir c4-image-pan-down" @click="listDetail(item.article_id)">
                      <LazyImage :src="item.cover_image_url" alt="Image">
                        <button v-if="item.cover_video_url !== null" class="play-button"></button>
                      </LazyImage>
                    </figure>
                    <div class="text__content">
                      <!-- 发布 -->
                      <div class="release">
                        <img src="@/assets/icon/record/recordList/release.svg" alt="" />
                        <span>发布于{{ dayjs(item.release_time).format('YYYY-MM-DD HH:mm:ss') }}</span>
                      </div>
                      <h1>{{ item.title }}</h1>
                      <ul class="funcition">
                        <li>
                          <img src="@/assets/icon/record/recordList/heat.svg" alt="heat" />
                          <span>{{ item.heat }}热度</span>
                        </li>
                        <li>
                          <!-- <img src="@/assets/icon/record/recordList/comment.svg" alt="comment" /> -->
                          <!-- <span>{{ item.comment.length }}评论</span> -->
                        </li>
                        <li>
                          <img src="@/assets/icon/record/recordList/like.svg" alt="like" />
                          <span>{{ item.like_count }}赞</span>
                        </li>
                      </ul>
                      <div class="footer__tags">
                        <p class="footer__tag footer__tag--aqua">
                          <span class="footer__tag-icon">
                            <img src="@/assets/icon/record/recordList/blog.svg" alt="blog" />
                          </span>
                          <span class="footer__tag-label">{{ item.master_tag }}</span>
                        </p>
                        <p class="footer__tag footer__tag--violet">
                          <span class="footer__tag-icon">
                            <img src="@/assets/icon/record/recordList/arrange.svg" alt="arrange" />
                          </span>
                          <span class="footer__tag-label">{{ item.sub_tag }}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        <!-- 底部版权 -->
        <div class="footer" id="aboutSite">
          <p>桃李春风一杯酒，江湖夜雨十年灯</p>
          <p>本站源码存于gitee(vue3版本)，UI参考POETIZE-最美博客</p>
          <p>本网站部分源于网络，仅供学习参考</p>
          <p>
            如无意中侵犯了某个人的知识产权，请及时通过电子邮件（1590857xxxx@163.com）告知我们，本站将立即给予删除
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted, onActivated, onDeactivated } from "vue";
import Navigation from "@/components/layout/NavigationMenu.vue";
import scrollMessage from "@/components/business/essay/ScrollMessage.vue";
import TagCard from "@/components/business/essay/TagCard.vue";
import { useAuthStore } from "@/stores/auth";
import { useMainStore } from "@/stores/maincontent";
import articleApi from "@/api/modules/article";
import dayjs from "dayjs";
import axios from "axios";
import { API_ORIGIN } from "@/api/base";
const mainStore = useMainStore();
const authStore = useAuthStore();

/** ------------------------ 获取分类 ------------------------ */
const navData = ref([]);
const getNavData = async () => {
  await mainStore.fetchNavData();
  navData.value = mainStore.navData;
}

/** ------------------------ 修复数据加载逻辑 ------------------------ */
const loading = ref(true);

// 使用 async/await 确保顺序执行
const initializeData = async () => {
  try {
    loading.value = true;

    // 1. 先获取导航数据
    await getNavData();

    // 2. 等待导航数据加载完成后，再获取内容数据
    if (navData.value && navData.value?.length > 0) {
      await getContentData();
    }

    // 3. 最后获取滚动消息
    await getScrollMessageData();

  } catch (error) {
    console.error('数据初始化失败:', error);
  } finally {
    loading.value = false;
  }
};

/** ------------------------ 获取所有内容，根据分类id分别存储 ------------------------ */
const dataContent = ref({});
const getContentData = async () => {
  // 各分类并发直接请求接口，按分类组装，互不干扰
  const results = await Promise.all(navData.value.map(async (category) => {
    const categoryId = category.category_id;
    try {
      const data = await articleApi.getArticleInfo(categoryId, authStore.user.userId);
      return [categoryId, data?.result ?? []];
    } catch (error) {
      // 该分类没有文章时后端返回 404，按空列表处理
      if (error?.response?.status !== 404) {
        console.error(`获取分类 ${categoryId} 的文章失败:`, error);
      }
      return [categoryId, []];
    }
  }));
  dataContent.value = Object.fromEntries(results);
}

/** ------------------------ 从文章数据中提取所有不重复标签 ------------------------ */
const allTags = computed(() => {
  const tagSet = new Set();
  Object.values(dataContent.value).forEach((items) => {
    (items || []).forEach((item) => {
      if (item.master_tag) tagSet.add(item.master_tag);
      if (item.sub_tag) tagSet.add(item.sub_tag);
    });
  });
  return Array.from(tagSet).map((name) => ({ name }));
});

/** ------------------------ 获取留言（左侧滚动留言） ------------------------ */
const messageList = ref([]);
const getScrollMessageData = async () => {
  try {
    const response = await axios.get(`${API_ORIGIN}/getMessageList`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }
    });
    messageList.value = response.data.data.map(item => ({
      avatar: item.avatar_url,
      text: item.message_content,
      username: item.username
    }));
  } catch (error) {
    console.error('获取留言失败', error);
  }
};

/** ------------------------ 锚点导航------------------------ */
const scrollToSection = (sectionId) => {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth" });
  }
};

/** ------------------------ 传入文章id值详情页ListDetail ------------------------ */
import { useRouter } from "vue-router";
const route = useRouter();
const listDetail = (id) => {
  route.push({
    name: 'listDetail',
    params: {
      id: id,
    },
  });
};

/** ------------------------ Hero 标题打字机（打字 → 删除 → 再打字，循环） ------------------------ */
const HERO_FULL_TEXT = "直挂云帆济沧海";
const heroTyped = ref("");
let heroTimer = null;
let heroIndex = 0;
let heroDeleting = false;
let heroReduceMotion = false;
const HERO_TYPE_DELAY = 200; // 逐字打出间隔
const HERO_HOLD_DELAY = 10600; // 打完停顿
const HERO_DELETE_DELAY = 220; // 逐字删除间隔
const HERO_GAP_DELAY = 1520; // 删空后停顿

// 销毁定时器：离开页面 / 切到后台后不再有任何后续回调
const stopHeroTypewriter = () => {
  if (heroTimer) {
    clearTimeout(heroTimer);
    heroTimer = null;
  }
};

const heroTick = () => {
  heroIndex += heroDeleting ? -1 : 1;
  heroTyped.value = HERO_FULL_TEXT.slice(0, Math.max(heroIndex, 0));
  if (!heroDeleting && heroIndex >= HERO_FULL_TEXT.length) {
    heroDeleting = true;
    heroTimer = setTimeout(heroTick, HERO_HOLD_DELAY);
  } else if (heroDeleting && heroIndex <= 0) {
    heroDeleting = false;
    heroTimer = setTimeout(heroTick, HERO_GAP_DELAY);
  } else {
    heroTimer = setTimeout(heroTick, heroDeleting ? HERO_DELETE_DELAY : HERO_TYPE_DELAY);
  }
};

// 进入页面时从零开始打字；先清旧定时器，重复调用不会叠加
const startHeroTypewriter = () => {
  stopHeroTypewriter();
  heroIndex = 0;
  heroDeleting = false;
  // 系统开启「减少动态效果」时直接显示完整标题
  if (heroReduceMotion) {
    heroTyped.value = HERO_FULL_TEXT;
    return;
  }
  heroTyped.value = "";
  heroTimer = setTimeout(heroTick, HERO_TYPE_DELAY);
};

// 从后台回到前台时接着当前进度继续
const resumeHeroTypewriter = () => {
  if (heroTimer || heroReduceMotion) return;
  heroTimer = setTimeout(heroTick, heroDeleting ? HERO_DELETE_DELAY : HERO_TYPE_DELAY);
};

const handleHeroVisibility = () => {
  if (document.hidden) stopHeroTypewriter();
  else resumeHeroTypewriter();
};

onMounted(() => {
  initializeData();

  heroReduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  document.addEventListener("visibilitychange", handleHeroVisibility);
  startHeroTypewriter();
});

// keep-alive 场景：再次进入页面时重新开始，被缓存时停止
onActivated(() => {
  startHeroTypewriter();
});

onDeactivated(() => {
  stopHeroTypewriter();
});

onUnmounted(() => {
  stopHeroTypewriter();
  document.removeEventListener("visibilitychange", handleHeroVisibility);
});
</script>
<style scoped lang="scss">
$contentWidth: 65rem; // 内容宽度

#informalEssay {
  // 背景交给 App.vue 的全站液态玻璃层（渐变底 + 光斑，随 data-theme 过渡），
  // 本页不再自绘背景图 / 遮罩 / 波浪
  position: relative;
  min-height: 100vh;
  font-family: var(--app-font-family);

  // 通用阴影
  .box__shadow {
    box-shadow: 0px 0px 6px 4px rgba(var(--mask-rgb), 0.1);
  }

  // ── 头部 Hero ───────────────────────────────────────────────────────────
  // 结构沿用 B 项目 header 模块（kicker / title / sub / cta / stats），
  // 颜色一律消费本站令牌（自动跟随 data-theme），字体跟随本站 --app-font-family
  .hero {
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.1rem;
    padding: 7.5rem 1.5rem 4.5rem;
    text-align: center;

    &__kicker {
      font-size: 0.75rem;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--text-sec-color);
      transition: color var(--transition-duration) var(--transition-timing);
      animation: heroCascade 0.7s var(--transition-timing) 0.1s both;
    }

    // 渐变标题：起止色取本站文字色 / 主色 / 强调色，两主题自动换色
    // 打字机布局：ghost 在文档流内锁死整句宽度与行高（不可见），typed 绝对定位叠在左侧逐字增减，
    // 容器尺寸始终由 ghost 决定，打字 / 删字过程不会引起标题宽度变化导致位移
    // 注意：background-clip: text 裁不到绝对定位后代的文字，文字会被透明掉，渐变必须由 typed 自己绘制
    &__title {
      position: relative;
      display: block;
      margin: 0;
      font-size: clamp(1.8rem, 5.5vw, 3.4rem);
      font-weight: 700;
      line-height: 1.18;
      letter-spacing: 0.06em;
      color: var(--text-color);
      animation: heroCascade 0.8s var(--transition-timing) 0.2s both;
    }

    &__title-ghost {
      visibility: hidden;
      user-select: none;
      white-space: nowrap;
    }

    // 宽度撑满 ghost 锁定的整句宽度，渐变按整句铺色，逐字增减时颜色不会重新分布
    &__title-typed {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      white-space: nowrap;
      text-align: left;
      background-image: linear-gradient(135deg,
          var(--text-color) 18%,
          var(--primary-color) 62%,
          var(--color-accent) 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    // 光标：背景色单独绘制，不受 −webkit-text-fill-color: transparent 影响
    &__cursor {
      display: inline-block;
      width: 0.08em;
      height: 0.82em;
      margin-left: 0.1em;
      background-color: var(--primary-color);
      vertical-align: -0.16em;
      animation: heroCaret 1s steps(1, end) infinite;
    }

    &__sub {
      margin: 0;
      max-width: 34rem;
      font-size: 0.95rem;
      line-height: 1.85;
      color: var(--text-sec-color);
      transition: color var(--transition-duration) var(--transition-timing);
      animation: heroCascade 0.8s var(--transition-timing) 0.3s both;
    }

    &__cta {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 0.5rem;
      animation: heroCascade 0.8s var(--transition-timing) 0.4s both;
    }

    // 玻璃按钮：backdrop-filter + 半透明令牌，随主题过渡
    &__btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      padding: 0.66rem 1.6rem;
      border-radius: 9999px;
      border: 1px solid var(--border-default);
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      text-decoration: none;
      color: var(--text-color);
      background-color: rgba(var(--highlight-rgb), 0.16);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      box-shadow: var(--shadow-card-outline);
      transition: background-color var(--transition-duration) var(--transition-timing),
        border-color var(--transition-duration) var(--transition-timing),
        transform 0.18s ease, box-shadow 0.18s ease;

      // 浏览文章按钮：完整照搬 B 项目 .glass.glass-btn.glass-btn--primary
      // 颜色按 B 项目实际值在本文件内声明，不引用全局令牌
      &--primary {
        position: relative;
        overflow: hidden;
        gap: 0.5rem;
        padding: 0.75rem 1.5rem;
        font-size: 0.82rem;
        font-weight: 500;
        letter-spacing: 0.04em;
        color: #ffffff;
        background-color: transparent;
        background-image: linear-gradient(135deg,
            rgba(94, 231, 223, 0.5) 0%,
            rgba(59, 130, 246, 0.5) 100%);
        border: 1px solid rgba(94, 231, 223, 0.45);
        box-shadow: 0 4px 24px rgba(94, 231, 223, 0.3),
          inset 0 1px 1px rgba(255, 255, 255, 0.45),
          inset 0 -1px 1px rgba(0, 0, 0, 0.1);
        transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1),
          box-shadow 180ms ease, background-image 180ms ease;

        // B 项目 .glass-btn::before 顶部反光层
        &::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background-image: linear-gradient(135deg,
              rgba(255, 255, 255, 0.4) 0%,
              rgba(255, 255, 255, 0) 50%);
          pointer-events: none;
        }

        &:hover {
          background-image: linear-gradient(135deg,
              rgba(94, 231, 223, 0.7) 0%,
              rgba(59, 130, 246, 0.7) 100%);
          box-shadow: 0 8px 36px rgba(94, 231, 223, 0.5),
            inset 0 1px 1px rgba(255, 255, 255, 0.45),
            inset 0 -1px 1px rgba(0, 0, 0, 0.1);
          transform: translateY(-2px);
        }

        &:active {
          transform: scale(0.96);
        }

        // 亮色主题：B 项目 [data-theme="light"] .glass-btn--primary 覆盖值
        [data-theme='light'] & {
          background-image: linear-gradient(135deg,
              rgba(8, 145, 178, 0.55) 0%,
              rgba(37, 99, 235, 0.55) 100%);
          border-color: rgba(8, 145, 178, 0.5);

          &:hover {
            background-image: linear-gradient(135deg,
                rgba(8, 145, 178, 0.75) 0%,
                rgba(37, 99, 235, 0.75) 100%);
          }
        }
      }

      &--ghost:hover {
        background-color: rgba(var(--highlight-rgb), 0.3);
        transform: translateY(-2px);
      }

      &:active {
        transform: scale(0.96);
      }
    }

    &__stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
      width: min(48rem, 100%);
      margin-top: 3rem;
      animation: heroCascade 0.8s var(--transition-timing) 0.5s both;
    }

    // 统计卡：本站卡片底色 + 顶部高光，跨主题过渡
    &__stat {
      position: relative;
      overflow: hidden;
      padding: 1.4rem 1rem;
      border-radius: 1.25rem;
      border: 1px solid var(--border-default);
      background-color: var(--card-background);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      box-shadow: var(--shadow-card-outline);
      transition: background-color var(--transition-duration) var(--transition-timing),
        border-color var(--transition-duration) var(--transition-timing),
        transform 0.18s ease;
      @include darkGlassCard;

      &::before {
        content: "";
        position: absolute;
        inset: 0;
        background-image: linear-gradient(135deg,
            rgba(var(--highlight-rgb), 0.3) 0%,
            rgba(var(--highlight-rgb), 0) 55%);
        pointer-events: none;
      }

      &:hover {
        transform: translateY(-4px);
      }
    }

    &__stat-num {
      position: relative;
      font-size: 1.9rem;
      font-weight: 700;
      line-height: 1.1;
      color: var(--text-color);
      background-image: linear-gradient(135deg, var(--text-color) 10%, var(--primary-color) 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    &__stat-desc {
      position: relative;
      margin-top: 0.3rem;
      font-size: 0.75rem;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      transition: color var(--transition-duration) var(--transition-timing);
    }
  }

  // 入场动画：位移 + 模糊收敛（B 项目 cascade-in 的等价实现）
  @keyframes heroCascade {
    0% {
      opacity: 0;
      transform: translateY(24px) scale(0.97);
      filter: blur(8px);
    }

    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
      filter: blur(0);
    }
  }

  // 标题打字机光标：硬边闪烁，不与文字渐变冲突
  @keyframes heroCaret {

    0%,
    49% {
      opacity: 1;
    }

    50%,
    100% {
      opacity: 0;
    }
  }

  .container {
    animation: zoomInUp 0.6s ease-out;

    .content {
      width: 100%;
      margin-top: 0;
      padding: 1rem 0 0 0;

      .content__box {
        font-family: var(--app-font-family);
        width: 100%;
        max-width: $contentWidth;
        margin-left: auto;
        margin-right: auto;
        padding: 0 1rem;
        @include flexCenter(row, space-between);
        align-items: flex-start;

        .left {
          width: 25%;

          .personCard {
            @include darkGlassCard;
            border-radius: 10px;
            padding: 1rem 0;
            @include flexCenter(column, center);

            .profilePicture {
              width: 6rem;
              height: 6rem;
              border-radius: 50%;
              overflow: hidden;
              background-color: var(--deco-dark);

              img {
                width: 100%;
                height: 100%;
              }
            }

            .nickname {
              padding: 0.5rem 0;

              h1 {
                font-size: 2rem;
                font-weight: 700;
                letter-spacing: -1px;
              }
            }

            .separate {
              ul {
                @include flexCenter(row, space-around);

                li {
                  @include flexCenter(column, space-between);
                  font-size: 0.9rem;
                  padding: 0 0.8rem;

                  span {
                    padding-bottom: 0.5rem;
                  }
                }
              }
            }

            .interest {
              background-color: var(--primary-color);
              @include flexCenter(row, center);
              color: white;
              font-family: var(--app-font-family);
              width: 10rem;
              border-radius: 1rem;
              padding: 0.2rem 0 0.3rem;
              margin-top: 0.8rem;

              img {
                width: 0.8rem;
                margin-top: 0.1rem;
              }
            }
          }

          // 搜索文章
          .search {
            @include darkGlassCard(false);
            border-radius: 10px;
            padding: 0.8rem;
            margin: 1.5rem 0;

            h1 {
              color: var(--primary-color);
              font-size: 1.1rem;
              font-weight: 700;
              width: 100%;
              padding-bottom: 0.5rem;
            }

            .search__form {
              position: relative;

              input {
                border-radius: 1rem;
                border: 2px solid var(--primary-color);
                background-color: transparent;
                padding: 0.2rem 1rem;
                padding-right: 2rem;
                width: 100%;
                color: var(--text-sec-color);
                font-size: 0.8rem;
                display: flex;
                font-family: var(--app-font-family);
                align-items: center;

                &::placeholder {
                  color: var(--text-sec-color);
                  font-size: 0.8rem;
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
          }

          // 友站
          .friendWeb {
            @include darkGlassCard;
            border-radius: 10px;
            padding: 1rem;
            margin: 1.5rem 0;
            @include flexCenter(row, center);

            h1 {
              color: var(--primary-sub);
              font-weight: 700;
            }
          }

          //推荐位
          .recommend {
            @include darkGlassCard;
            border-radius: 10px;
            padding: 1rem;
            margin: 1.5rem 0;

            h1 {
              color: var(--deco-primary);
              font-size: 1rem;
              font-weight: 700;
              width: 100%;
            }

            .recommend__content {
              width: 100%;
              overflow: hidden;

              .recommend__content__box {
                position: relative;
                width: 100%;
                height: 100%;
                padding: 0.5rem 0;

                img {
                  width: 100%;
                  height: 100%;
                  border-radius: 10px;
                }
              }
            }

            h2 {
              font-weight: 700;
            }
          }

          // 标签云（TagCard 组件）：仅在本页覆盖为 Dark Glass 外观，组件本身不改
          :deep(.tag-card) {
            @include darkGlassCard(false);
          }

          //锚点导航：同样换成 B 项目 Dark Glass 外观，原分类渐变底色由玻璃面替代
          .anchorPointNav {
            margin-top: 1.5rem;

            .anchorPointList {
              li {
                @include darkGlassCard(false);
                border-radius: 0.5rem;
                margin-bottom: 1.5rem;

                a {
                  display: block;
                  padding: 0.8rem;
                  flex-wrap: wrap;
                  font-size: 0.9rem;
                  border-radius: 154;
                  // 全局 a 为固定 #ffffff，亮色主题下玻璃面偏亮会读不清，改为主题文字色
                  color: var(--text-color);

                  p:nth-child(2) {
                    padding: 0.8rem 0;
                    font-size: 1.2rem;
                  }

                  p:nth-child(2),
                  p:nth-child(3) {
                    font-weight: 700;
                  }
                }
              }
            }
          }
        }

        .right {
          width: 73%;

          .notice {
            border: 1px dashed var(--border-strong);
            color: var(--text-sec-color);
            font-size: 0.8rem;
            border-radius: 5px;
            padding: 1rem;

            p {
              display: flex;
              align-items: center;
              overflow: hidden;
              width: fit-content;
            }

            img {
              width: 1.2rem;
              margin-right: 0.5rem;
            }
          }

          .content__container {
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

            .right__content_aera {
              display: grid;
              grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
              gap: 1.2rem;
              padding: 1.5rem 0;

              .specific__content {
                // 外观照搬 B 项目 .glass.glass--liquid.footer__cta：
                // 液态玻璃背景 + 白色描边 + 顶部反射 + 青紫光斑 + 边缘呼吸光晕
                // 布局、尺寸、圆角、内部内容样式保持 A 项目原样
                border-radius: 0.5rem;
                overflow: hidden;
                transition: all 0.3s;
                position: relative;
                background: rgba(255, 255, 255, 0.06);
                border: 1px solid rgba(255, 255, 255, 0.18);
                backdrop-filter: blur(60px);
                -webkit-backdrop-filter: blur(60px);
                // 暗色主题：只保留静态玻璃阴影，不做 edge-glow 呼吸光晕
                box-shadow:
                  0 8px 32px rgba(0, 0, 0, 0.28),
                  inset 0 1px 0 rgba(255, 255, 255, 0.3);

                // .glass::before 顶部反射（z-index:-1 → 压在内容之下，不影响内部内容）
                &::before {
                  content: '';
                  position: absolute;
                  inset: 0;
                  background: linear-gradient(135deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 50%);
                  pointer-events: none;
                  border-radius: inherit;
                  z-index: -1;
                }

                // .footer__cta-orb 青紫光斑（用伪元素替代，不新增 DOM）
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

                .image {
                  position: relative;
                  display: block;
                  overflow: hidden;
                  height: 9rem;

                  img {
                    width: 100%;
                  }
                }

                .text__content {
                  padding: 0.5rem;
                  color: var(--text-color);

                  img {
                    margin-right: 0.25rem;
                  }

                  // 发布
                  .release {
                    display: flex;
                    align-items: center;
                    font-size: 0.8rem;
                    margin: 0.5rem 0;

                    img {
                      height: 0.8rem;
                    }
                  }

                  // 标题
                  h1 {
                    padding: 0.5rem 0;
                    font-size: 1rem;
                    font-weight: 700;
                    color: var(--text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                  }

                  // 信息
                  .funcition {
                    @include flexCenter(row, flex-start);
                    font-size: 0.7rem;
                    align-items: center;
                    margin: 0.5rem 0;

                    li {
                      margin-right: 0.5rem;
                      @include flexCenter(row, center);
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
                        width: 1rem;
                        height: 1rem;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        flex-shrink: 0;
                        background: rgba(255, 255, 255, 0.15);
                        border: 1px solid rgba(255, 255, 255, 0.2);
                        overflow: hidden;
                        @include flexCenter(center, center);

                        img {
                          width: 70%;
                          height: 70%;
                          object-fit: contain;
                          margin: 0ch;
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

                [data-theme='light'] & {

                  &::before {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0) 50%);
                  }

                  &::after {
                    background: radial-gradient(circle, #0891b2, #6d28d9);
                    opacity: 0.14;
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
              }
            }
          }
        }
      }
    }

    //底部版权：亮色=主色实底暖彩带，暗色=深色微光带，随 data-theme 切换（颜色走令牌）
    .footer {
      width: 100%;
      @include flexCenter(column, center);
      border-top-left-radius: 3rem;
      border-top-right-radius: 3rem;
      padding: 1.2rem 0 0.9rem;
      position: relative;
      overflow: hidden;
      font-size: 0.8rem;
      z-index: 1;
      font-family: var(--app-font-family);
      background-color: rgba(var(--primary-color-rgb), 0.92);
      background-image: linear-gradient(120deg, rgba(var(--highlight-rgb), 0.16) 0%, rgba(var(--color-accent-rgb), 0.5) 100%);
      border-top: 1px solid rgba(var(--highlight-rgb), 0.3);
      box-shadow: 0 -10px 34px rgba(var(--primary-color-rgb), 0.26);
      @include theme-transition();

      p {
        color: var(--text-on-dark);
        margin-bottom: 1rem;
        letter-spacing: 0.02em;
        text-shadow: 0 1px 2px rgba(var(--mask-rgb), 0.18);

        &:nth-child(2) {
          color: rgba(var(--highlight-rgb), 0.78);
          font-size: 0.7rem;
        }
      }

      // 暗色主题：换成深色底 + 主色微光，文字回到正文色
      [data-theme='dark'] & {
        background-color: var(--bg-surface-alt);
        background-image: linear-gradient(120deg, rgba(var(--primary-color-rgb), 0.22) 0%, rgba(var(--color-accent-rgb), 0.14) 100%);
        border-top-color: rgba(var(--highlight-rgb), 0.16);
        box-shadow: 0 -10px 34px rgba(var(--mask-rgb), 0.45);

        p {
          color: var(--text-color);
          text-shadow: none;

          &:nth-child(2) {
            color: var(--text-sec-color);
          }
        }
      }
    }
  }

  .c4-izmir {
    --image-opacity: 1;
  }
}

// 视频播放按钮
.play-button {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 3rem;
  /* 按钮的宽度 */
  height: 3rem;
  /* 按钮的高度 */
  background: rgba(var(--mask-rgb), 0.6);
  /* 半透明背景 */
  border: none;
  border-radius: 50%;
  /* 圆形按钮 */
  cursor: pointer;
  /* 鼠标悬停时显示为可点击 */
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;

  /* 背景过渡效果 */
  &::before {
    content: "";
    width: 0;
    height: 0;
    border-left: 25px solid white;
    /* 三角形左边的颜色和宽度 */
    border-top: 15px solid transparent;
    /* 三角形顶部的透明度和宽度 */
    border-bottom: 15px solid transparent;
    /* 三角形底部的透明度和宽度 */
  }
}
</style>
