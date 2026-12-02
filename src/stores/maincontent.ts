/**
 * 站点导航 store
 *
 * 只保存全局共享的导航分类（App.vue、各内容页、留言页都用同一份）。
 * 文章 / 标签 / 轮播推荐等由页面通过 @/api/modules/article 直接请求，不在此缓存。
 */
import { defineStore } from "pinia";
import { ref } from "vue";
import articleApi from "@/api/modules/article";
import type { NavDataResponse, NavItem } from "@/types/store";

export const useMainStore = defineStore("main", () => {
  const navData = ref<NavItem[]>([]);
  const error = ref<string | null>(null);
  // 导航请求在途时复用同一个 Promise，避免同页多处调用重复发请求
  let navInflight: Promise<void> | null = null;

  /** 导航数据：已有数据或请求在途时直接复用 */
  const fetchNavData = (force = false): Promise<void> => {
    if (!force && navData.value.length > 0) return Promise.resolve();
    if (navInflight) return navInflight;

    navInflight = (async (): Promise<void> => {
      try {
        const data = (await articleApi.getNavData()) as NavDataResponse;
        navData.value = data?.navContent ?? [];
      } catch (err) {
        console.error("导航数据请求错误:", err);
        error.value = "导航数据加载失败";
        navData.value = [];
      } finally {
        navInflight = null;
      }
    })();

    return navInflight;
  };

  return {
    navData,
    error,
    fetchNavData,
  };
});
