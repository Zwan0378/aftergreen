<template>
    <div class="container">
        <header class="d-flex justify-content-center py-3">
            <ul class="nav nav-pills">
                <li class="nav-item">
                    <router-link to="/" class="nav-link" active-class="active">Home (Week 7)</router-link>
                </li>
                <li class="nav-item">
                    <router-link to="/about" class="nav-link" active-class="active">About</router-link>
                </li>
                <li class="nav-item"><a href="#" class="nav-link">Contact us</a></li>
                <li class="nav-item" v-if="isAuthenticated">
                    <a href="#" class="nav-link" @click.prevent="handleLogout">Logout</a>
                </li>
                <li class="nav-item" v-else>
                    <router-link to="/login" class="nav-link" active-class="active">Login</router-link>
                </li>
                <li class="nav-item">
                    <router-link to="/FireRegister" class="nav-link" active-class="active">
                        Firebase Register
                    </router-link>
                </li>
                <li class="nav-item">
                    <router-link to="/FireLogin" class="nav-link" active-class="active">
                        Firebase Login
                    </router-link>
                </li>
                <li class="nav-item" v-if="firebaseUser">
                    <router-link to="/FireAccount" class="nav-link" active-class="active">
                        Firebase Account ({{ firebaseRole }})
                    </router-link>
                </li>
                <li class="nav-item" v-if="firebaseUser">
                    <router-link to="/FireLogout" class="nav-link" active-class="active">
                        Firebase Logout
                    </router-link>
                </li>
            </ul>
        </header>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { isAuthenticated, logout } from '../auth'
import { firebaseUser, firebaseRole } from '../fireauth'

const router = useRouter()

const handleLogout = () => {
    logout()
    router.push('/login')
}
</script>

<style scoped>
</style>
