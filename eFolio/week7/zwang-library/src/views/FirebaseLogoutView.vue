<template>
    <div class="container mt-5">
        <div class="row">
            <div class="col-12 col-md-6 offset-md-3 text-center">
                <h1>Log out</h1>
                <p v-if="firebaseUser">
                    Signed in as {{ firebaseUser.email }} (role: {{ firebaseRole }})
                </p>
                <p v-else>No user is signed in. Current user is null.</p>
                <div v-if="error" class="text-danger mb-3">{{ error }}</div>
                <button class="btn btn-danger" :disabled="!firebaseUser" @click="logout">
                    Log out of Firebase
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { getAuth, signOut } from 'firebase/auth'
import { firebaseUser, firebaseRole } from '../fireauth'

const error = ref(null)
const auth = getAuth()

const logout = () => {
    error.value = null
    signOut(auth)
        .then(() => {
            console.log('Firebase Log out Successful!')
            // After logging out the current user is null
            console.log(auth.currentUser)
        })
        .catch((err) => {
            console.log(err.code)
            error.value = err.code
        })
}
</script>

<style scoped>
</style>
