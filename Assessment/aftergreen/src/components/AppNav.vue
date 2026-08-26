<script setup>
// 导航链接。加新页面时这里和 router/index.js 各加一条。
const links = [
  { name: 'canopy-check', label: 'Check' },
  { name: 'trees', label: 'Explore' },
  { name: 'events', label: 'Events' },
]
</script>

<template>
  <!-- 三块分开的悬浮胶囊：左上角 logo、中间导航、右边登录和头像，滚动时一直停在顶上 -->
  <header class="ag-navdock">
    <RouterLink class="ag-pill ag-brand" :to="{ name: 'canopy-check' }">AfterGreen</RouterLink>

    <nav class="ag-pill ag-navpill" aria-label="Main">
      <RouterLink
        v-for="link in links"
        :key="link.name"
        class="ag-navlink"
        :to="{ name: link.name }"
      >
        {{ link.label }}
      </RouterLink>
    </nav>

    <div class="ag-userdock">
      <!-- 登录目前只做 UI，还没接功能，所以按钮不绑任何事件 -->
      <button type="button" class="ag-pill ag-loginbtn">Log in</button>

      <!-- 头像占位。纯装饰，aria-hidden 让屏幕阅读器跳过它 -->
      <span class="ag-pill ag-avatar" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          <circle cx="10" cy="6.5" r="3.5" />
          <path d="M10 11.5c-3.6 0-6.5 2.4-6.5 5.4h13c0-3-2.9-5.4-6.5-5.4z" />
        </svg>
      </span>
    </div>
  </header>
</template>
