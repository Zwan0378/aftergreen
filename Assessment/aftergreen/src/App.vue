<script setup>
import AppNav from './components/AppNav.vue'
import AppFooter from './components/AppFooter.vue'
</script>

<template>
  <a class="visually-hidden-focusable" href="#main">Skip to main content</a>

  <AppNav />

  <main id="main" tabindex="-1">
    <RouterView />
  </main>

  <AppFooter />
</template>

<style>
/* Warm paper colour for the page background */
body {
  background-color: #f1ede9;
}
</style>
