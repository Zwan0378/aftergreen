<template>
    <div class="container mt-5">
        <div class="row">
            <div class="col-12 col-md-5 offset-md-3">
                <h1 class="text-center">Sign in</h1>
                <p class="text-center text-muted">Firebase Authentication - Week 7</p>
                <div class="mb-3">
                    <label for="signin-email" class="form-label">Email</label>
                    <input type="text" class="form-control" id="signin-email" placeholder="Email"
                        v-model="email" />
                </div>
                <div class="mb-3">
                    <label for="signin-password" class="form-label">Password</label>
                    <input type="password" class="form-control" id="signin-password" placeholder="Password"
                        v-model="password" />
                </div>
                <div v-if="error" class="text-danger mb-3">{{ error }}</div>
                <div class="d-grid">
                    <button class="btn btn-primary" @click="signin">Sign in via Firebase</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const error = ref(null)
const router = useRouter()
const auth = getAuth()

const signin = () => {
    error.value = null
    signInWithEmailAndPassword(auth, email.value, password.value)
        .then(() => {
            console.log('Firebase Sign in Successful!')
            // Shows which user is signed in and which role that user has
            console.log(auth.currentUser)
            console.log('Current role:', auth.currentUser.displayName)
            router.push('/FireAccount')
        })
        .catch((err) => {
            console.log(err.code)
            error.value = err.code
        })
}
</script>

<style scoped>
</style>
