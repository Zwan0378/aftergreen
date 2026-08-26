<script setup>
import AppNav from './components/AppNav.vue'
import AppFooter from './components/AppFooter.vue'
</script>

<template>
  <!-- 按第一个 Tab 就会出现，让只用键盘的人跳过导航直接进正文 -->
  <a class="ag-skip" href="#main">Skip to main content</a>

  <AppNav />

  <!-- tabindex="-1" 是为了让上面那个 Skip 链接能把焦点送进来 -->
  <main id="main" class="ag-main" tabindex="-1">
    <RouterView />
  </main>

  <AppFooter />
</template>
