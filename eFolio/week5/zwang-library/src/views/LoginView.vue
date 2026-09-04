<template>
    <div class="container mt-5">
        <div class="row">
            <div class="col-12 col-md-4 offset-md-4">
                <h1 class="text-center">Login</h1>
                <form @submit.prevent="submitLogin">
                    <div class="mb-3">
                        <label for="login-username" class="form-label">Username</label>
                        <input type="text" class="form-control" id="login-username" v-model="username" />
                    </div>
                    <div class="mb-3">
                        <label for="login-password" class="form-label">Password</label>
                        <input type="password" class="form-control" id="login-password" v-model="password" />
                    </div>
                    <div v-if="error" class="text-danger mb-3">{{ error }}</div>
                    <div class="d-grid">
                        <button type="submit" class="btn btn-primary">Login</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '../auth'

const router = useRouter()
const username = ref('')
const password = ref('')
const error = ref(null)

const submitLogin = () => {
    if (login(username.value, password.value)) {
        router.push('/about')
    } else {
        error.value = 'Invalid username or password.'
    }
}
</script>

<style scoped>
</style>
