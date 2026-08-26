import { createRouter, createWebHistory } from 'vue-router'
import CanopyCheckView from '../views/CanopyCheckView.vue'

// 三个页面加一个 404。
// meta.title 用来改浏览器标签页标题。
// 以后 BR C.1 做登录、C.2 做角色权限时，在这里加 requiresAuth / roles，
// 再配一个 router.beforeEach 守卫就行。
const routes = [
  {
    path: '/',
    name: 'canopy-check',
    component: CanopyCheckView,
    meta: { title: 'Canopy Check' },
  },
  {
    path: '/trees',
    name: 'trees',
    component: () => import('../views/TreesView.vue'),
    meta: { title: 'Tree Explorer' },
  },
  {
    path: '/events',
    name: 'events',
    component: () => import('../views/EventsView.vue'),
    meta: { title: 'Planting Events' },
  },
  {
    // 这条要放最后，它会接住所有前面没匹配上的地址
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: 'Page not found' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

// 屏幕阅读器在跳转时会念标题，单页应用不手动改的话会一直是同一个
router.afterEach((to) => {
  document.title = to.meta.title + ' — AfterGreen'
})

export default router
