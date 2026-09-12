<script setup>
import { useRouter } from 'vue-router'
import { currentUser, logout } from '../storage/users'

const router = useRouter()

function handleLogout() {
  logout()
  router.push({ name: 'canopy-check' })
}
</script>

<template>
  <header class="ag-navdock">
    <RouterLink class="ag-pill ag-brand" :to="{ name: 'canopy-check' }">AfterGreen</RouterLink>

    <nav class="ag-pill ag-navpill" aria-label="Main">
      <RouterLink class="ag-navlink" :to="{ name: 'canopy-check' }">Check</RouterLink>
      <RouterLink class="ag-navlink" :to="{ name: 'trees' }">Explore</RouterLink>
      <RouterLink class="ag-navlink" :to="{ name: 'events' }">Events</RouterLink>
      <RouterLink
        v-if="currentUser && currentUser.role === 'coordinator'"
        class="ag-navlink"
        :to="{ name: 'coordinator' }"
      >
        Coordinator
      </RouterLink>
    </nav>

    <div class="ag-userdock">
      <template v-if="currentUser">
        <span class="ag-pill ag-whoami d-none d-md-flex">
          <span class="ag-strong">{{ currentUser.fullName }}</span>
          <span class="ag-tag">{{ currentUser.role }}</span>
        </span>
        <button type="button" class="ag-pill ag-loginbtn" @click="handleLogout">Log out</button>
      </template>

      <template v-else>
        <RouterLink class="ag-pill ag-loginbtn" :to="{ name: 'login' }">Log in</RouterLink>

        <span class="ag-pill ag-avatar" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <circle cx="10" cy="6.5" r="3.5" />
            <path d="M10 11.5c-3.6 0-6.5 2.4-6.5 5.4h13c0-3-2.9-5.4-6.5-5.4z" />
          </svg>
        </span>
      </template>
    </div>
  </header>
</template>
