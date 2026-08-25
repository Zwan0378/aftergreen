<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

/**
 * 悬浮胶囊导航。
 */
const router = useRouter()

const links = computed(() =>
  router
    .getRoutes()
    .filter((route) => route.meta?.nav)
    .sort((a, b) => (a.meta.order ?? 0) - (b.meta.order ?? 0))
)
</script>

<template>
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
          <!-- 视觉上小屏幕显示短标签，但完整标签始终保留在无障碍树里 -->
          <span class="d-none d-sm-inline">{{ link.meta.navLabel }}</span>
          <span class="d-sm-none" aria-hidden="true">{{ link.meta.navShort }}</span>
          <span class="visually-hidden d-sm-none">{{ link.meta.navLabel }}</span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>