<script setup>
// 应用根组件：只负责全站骨架（导航、主体、页脚
import AppNav from './components/AppNav.vue'
import AppFooter from './components/AppFooter.vue'
</script>

<template>
  <!-- 跳转链接：平时隐藏在屏幕外，键盘按下第一个 Tab 时出现。
       让只用键盘的用户可以跳过导航直达正文。 -->
  <a class="ag-skip" href="#main">Skip to main content</a>

  <AppNav />

  <!-- tabindex="-1" 让这个区域可以被脚本聚焦，是上面跳转链接生效的前提 -->
  <main id="main" class="ag-main" tabindex="-1">
    <RouterView v-slot="{ Component, route }">
      <!-- 用完整路径作为 key：地址里的参数变化时强制重建组件，
           避免从一个活动详情跳到另一个时页面残留旧数据 -->
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </main>

  <AppFooter />
</template>