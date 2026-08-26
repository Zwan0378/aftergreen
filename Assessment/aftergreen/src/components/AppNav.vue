<script setup>
// 导航链接。加新页面时这里和 router/index.js 各加一条。
const links = [
  { name: 'canopy-check', label: 'Canopy Check', short: 'Canopy' },
  { name: 'trees', label: 'Tree Explorer', short: 'Trees' },
  { name: 'events', label: 'Planting Events', short: 'Events' },
]
</script>

<template>
  <!-- 悬浮胶囊导航，滚动时一直停在顶上 -->
  <header class="ag-navdock">
    <div class="ag-navpill">
      <RouterLink class="ag-brand" :to="{ name: 'canopy-check' }">AfterGreen</RouterLink>

      <nav class="ag-navlinks" aria-label="Main">
        <RouterLink
          v-for="link in links"
          :key="link.name"
          class="ag-navlink"
          :to="{ name: link.name }"
        >
          <!-- 小屏幕只是看着变短了，visually-hidden 那行保证屏幕阅读器念的还是完整名字 -->
          <span class="d-none d-sm-inline">{{ link.label }}</span>
          <span class="d-sm-none" aria-hidden="true">{{ link.short }}</span>
          <span class="visually-hidden d-sm-none">{{ link.label }}</span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
