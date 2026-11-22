import { createRouter, createWebHistory } from 'vue-router'
import CanopyCheckView from '../pages/CanopyCheckView.vue'
import TreesView from '../pages/TreesView.vue'
import EventsView from '../pages/EventsView.vue'
import LoginView from '../pages/LoginView.vue'
import RegisterView from '../pages/RegisterView.vue'
import CoordinatorView from '../pages/CoordinatorView.vue'
import AccessDeniedView from '../pages/AccessDeniedView.vue'
import NotFoundView from '../pages/NotFoundView.vue'
import { authReady, currentUser } from '../storage/users'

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
    component: TreesView,
    meta: { title: 'Tree Explorer' },
  },
  {
    path: '/events',
    name: 'events',
    component: EventsView,
    meta: { title: 'Planting Events' },
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { title: 'Log in' },
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: { title: 'Create an account' },
  },
  {
    path: '/coordinator',
    name: 'coordinator',
    component: CoordinatorView,
    meta: { title: 'Coordinator', role: 'coordinator' },
  },
  {
    path: '/access-denied',
    name: 'access-denied',
    component: AccessDeniedView,
    meta: { title: 'Access denied' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: { title: 'Page not found' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Pages with a role need a login and that exact role
router.beforeEach(async (to) => {
  if (!to.meta.role) return

  // Wait for Firebase to restore the session after a page refresh
  await authReady
  const user = currentUser.value
  // Remember the page so login can come back to it
  if (user === null) return { name: 'login', query: { redirect: to.fullPath } }
  if (user.role !== to.meta.role) return { name: 'access-denied' }
})

router.afterEach((to) => {
  document.title = to.meta.title + ' | AfterGreen'
})

export default router
