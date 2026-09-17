<template>
    <div class="container mt-5">
        <div class="row">
            <div class="col-12 col-md-6 offset-md-3">
                <h1 class="text-center">Firebase Account</h1>
                <ul class="list-group mt-4">
                    <li class="list-group-item">Email: {{ firebaseUser?.email }}</li>
                    <li class="list-group-item">Role: {{ firebaseRole }}</li>
                </ul>
                <div v-if="firebaseRole === 'admin'" class="alert alert-success mt-4">
                    Admin area: only users with the admin role can see this panel.
                </div>
                <div class="d-grid mt-3">
                    <router-link to="/FireLogout" class="btn btn-outline-primary">Go to Log out</router-link>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { firebaseUser, firebaseRole } from '../fireauth'
</script>

<style scoped>
</style>
