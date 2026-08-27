<script setup>
const links = [
  { name: 'canopy-check', label: 'Check' },
  { name: 'trees', label: 'Explore' },
  { name: 'events', label: 'Events' },
]
</script>

<template>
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
      <button type="button" class="ag-pill ag-loginbtn">Log in</button>

      <span class="ag-pill ag-avatar" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          <circle cx="10" cy="6.5" r="3.5" />
          <path d="M10 11.5c-3.6 0-6.5 2.4-6.5 5.4h13c0-3-2.9-5.4-6.5-5.4z" />
        </svg>
      </span>
    </div>
  </header>
</template>

