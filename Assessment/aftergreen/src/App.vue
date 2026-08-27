<script setup>
import AppNav from './components/AppNav.vue'
import AppFooter from './components/AppFooter.vue'
</script>

<template>
  <a class="ag-skip" href="#main">Skip to main content</a>

  <AppNav />

  <main id="main" class="ag-main" tabindex="-1">
    <RouterView />
  </main>

  <AppFooter />
</template>

