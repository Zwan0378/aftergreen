<template>
    <div class="container mt-5">
        <div class="row">
            <div class="col-12 col-md-5 offset-md-3">
                <h1 class="text-center">Create an Account</h1>
                <p class="text-center text-muted">Firebase Authentication - Week 7</p>
                <div class="mb-3">
                    <label for="register-email" class="form-label">Email</label>
                    <input type="text" class="form-control" id="register-email" placeholder="Email"
                        v-model="email" />
                </div>
                <div class="mb-3">
                    <label for="register-password" class="form-label">Password</label>
                    <input type="password" class="form-control" id="register-password" placeholder="Password"
                        v-model="password" />
                </div>
                <div class="mb-3">
                    <label for="register-role" class="form-label">Role</label>
                    <select class="form-select" id="register-role" v-model="role">
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                    </select>
                </div>
                <div v-if="error" class="text-danger mb-3">{{ error }}</div>
                <div class="d-grid">
                    <button class="btn btn-primary" @click="register">Save to Firebase</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { getAuth, createUserWithEmailAndPassword, updateProfile, signOut } from 'firebase/auth'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const role = ref('user')
const error = ref(null)
const router = useRouter()
const auth = getAuth()

const register = () => {
    error.value = null
    createUserWithEmailAndPassword(auth, email.value, password.value)
        .then((data) => {
            // The chosen role is saved on the Firebase user as displayName
            return updateProfile(data.user, { displayName: role.value })
        })
        .then(() => {
            console.log('Firebase Register Successful!')
            console.log(auth.currentUser)
            return signOut(auth)
        })
        .then(() => {
            router.push('/FireLogin')
        })
        .catch((err) => {
            console.log(err.code)
            error.value = err.code
        })
}
</script>

<style scoped>
</style>
