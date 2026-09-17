import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'
import LoginView from '../views/LoginView.vue'
import AccessDeniedView from '../views/AccessDeniedView.vue'
import FirebaseRegisterView from '../views/FirebaseRegisterView.vue'
import FirebaseSigninView from '../views/FirebaseSigninView.vue'
import FirebaseAccountView from '../views/FirebaseAccountView.vue'
import FirebaseLogoutView from '../views/FirebaseLogoutView.vue'
import { isAuthenticated } from '../auth'
import { getFirebaseUserOnce } from '../fireauth'

const routes = [
    { path: '/', name: 'Home', component: HomeView },
    { path: '/about', name: 'About', component: AboutView, meta: { requiresAuth: true } },
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/access-denied', name: 'AccessDenied', component: AccessDeniedView },
    { path: '/FireRegister', name: 'FireRegister', component: FirebaseRegisterView },
    { path: '/FireLogin', name: 'FireLogin', component: FirebaseSigninView },
    {
        path: '/FireAccount',
        name: 'FireAccount',
        component: FirebaseAccountView,
        meta: { requiresFirebaseAuth: true }
    },
    { path: '/FireLogout', name: 'FireLogout', component: FirebaseLogoutView }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach(async (to) => {
    if (to.meta.requiresAuth && !isAuthenticated.value) {
        return { name: 'AccessDenied' }
    }
    if (to.meta.requiresFirebaseAuth && !(await getFirebaseUserOnce())) {
        return { name: 'AccessDenied' }
    }
})

export default router
