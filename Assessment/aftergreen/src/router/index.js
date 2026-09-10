import { createRouter, createWebHistory } from 'vue-router'
import CanopyCheckView from '../pages/CanopyCheckView.vue'
import { currentUser } from '../storage/users'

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
    component: () => import('../pages/TreesView.vue'),
    meta: { title: 'Tree Explorer' },
  },
  {
    path: '/events',
    name: 'events',
    component: () => import('../pages/EventsView.vue'),
    meta: { title: 'Planting Events' },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../pages/LoginView.vue'),
    meta: { title: 'Log in' },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../pages/RegisterView.vue'),
    meta: { title: 'Create an account' },
  },
  {
    path: '/coordinator',
    name: 'coordinator',
    component: () => import('../pages/CoordinatorView.vue'),
    meta: { title: 'Coordinator', requiresAuth: true, roles: ['coordinator'] },
  },
  {
    path: '/access-denied',
    name: 'access-denied',
    component: () => import('../pages/AccessDeniedView.vue'),
    meta: { title: 'Access denied' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../pages/NotFoundView.vue'),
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

// Route guard: login required first, then role check
router.beforeEach((to) => {
  const user = currentUser.value

  if (to.meta.requiresAuth && user === null) return { name: 'login' }
  if (to.meta.roles && !to.meta.roles.includes(user.role)) return { name: 'access-denied' }
})

router.afterEach((to) => {
  document.title = to.meta.title + ' — AfterGreen'
})

export default router
