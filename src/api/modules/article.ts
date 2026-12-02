/**
 * 主内容（导航 / 文章 / 专栏）接口封装
 *
 * 统一走 src/api/http.js 的 axios 实例：自动注入 token、解包 response.data、处理 401。
 * 各页面直接调用本模块拿数据，不再经由 store 缓存文章。
 */
// http.js 是既有的 JS 模块，没有类型声明，这里按 any 处理即可
// @ts-ignore
import http from "../http";

const api = {
    /** 导航分类 */
    getNavData(): Promise<any> {
        return http.get("/main/getNavData");
    },

    /** 指定分类下的文章列表 + 标签 */
    getArticleInfo(category_id: number | string, user_id: number | string): Promise<any> {
        return http.get("/main/getArticleInfo", {
            params: { category_id, user_id },
        });
    },

    /** 轮播推荐：后端按推荐标记 + 热度取前 N 篇 */
    getHotArticles(limit = 8): Promise<any> {
        return http.get("/main/getHotArticles", { params: { limit } });
    },

    /** 专栏标签及各标签下的文章数 */
    getColumnData(category_id: number | string): Promise<any> {
        return http.get("/main/getColumnData", { params: { category_id } });
    },
};

export default api;
