<template>
    <header>
        <BHeader />
    </header>
    <main>
        <router-view></router-view>
    </main>
</template>

<script setup>
import BHeader from './components/BHeader.vue'
import { watchFirebaseUser } from './fireauth'

watchFirebaseUser()
</script>

<style>
.container {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    max-width: 80vw;
    margin: 0 auto;
    padding: 20px;
    border-radius: 10px;
}
</style>
