import { createRouter, createWebHistory } from 'vue-router'
import CanopyCheckView from '../views/CanopyCheckView.vue'

/**
 * 路由表。
 *
 * 每条路由自带导航所需的信息，因此 AppNav 可以直接从路由表生成导航胶囊，
 * 不需要再单独维护一份链接数组（两份数据迟早会不同步）。
 *   nav       是否出现在主导航里
 *   navLabel  完整标签，576px 以上显示，同时供屏幕阅读器朗读
 *   navShort  短标签，576px 以下显示
 *   order     在导航胶囊里的排列顺序
 *   title     浏览器标签页标题
 */
const routes = [
  {
    path: '/',
    name: 'canopy-check',
    component: CanopyCheckView,
    meta: {
      title: 'Canopy Check',
      nav: true,
      navLabel: 'Canopy Check',
      navShort: 'Canopy',
      order: 1,
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: 'Page not found' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // 切换页面时回到顶部；浏览器前进后退则还原到原来的滚动位置。
  scrollBehavior(to, from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
})

// 让标签页标题跟随路由变化。
// 这不只是为了好看：屏幕阅读器在页面跳转时会朗读标题，
// 单页应用如果不手动更新，视障用户会一直听到同一个标题。
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} — AfterGreen` : 'AfterGreen'
})

export default router