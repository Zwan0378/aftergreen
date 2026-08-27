import { createRouter, createWebHistory } from 'vue-router'
import CanopyCheckView from '../views/CanopyCheckView.vue'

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

router.afterEach((to) => {
  document.title = to.meta.title + ' — AfterGreen'
})

export default router

