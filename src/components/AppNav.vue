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
  <header class="border-bottom mb-4">
    <nav class="navbar navbar-expand flex-wrap container-xxl" aria-label="Main">
      <RouterLink class="navbar-brand fw-bold text-success" :to="{ name: 'canopy-check' }">AfterGreen</RouterLink>

      <ul class="navbar-nav me-auto">
        <li class="nav-item">
          <RouterLink class="nav-link" active-class="active" :to="{ name: 'canopy-check' }">Check</RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink class="nav-link" active-class="active" :to="{ name: 'trees' }">Explore</RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink class="nav-link" active-class="active" :to="{ name: 'events' }">Events</RouterLink>
        </li>
        <li v-if="currentUser && currentUser.role === 'coordinator'" class="nav-item">
          <RouterLink class="nav-link" active-class="active" :to="{ name: 'coordinator' }">Coordinator</RouterLink>
        </li>
      </ul>

      <div v-if="currentUser" class="d-flex align-items-center gap-2">
        <span class="d-none d-md-inline">
          {{ currentUser.fullName }} <span class="badge text-bg-secondary">{{ currentUser.role }}</span>
        </span>
        <button type="button" class="btn btn-outline-success btn-sm" @click="handleLogout">Log out</button>
      </div>
      <RouterLink v-else class="btn btn-success btn-sm" :to="{ name: 'login' }">Log in</RouterLink>
    </nav>
  </header>
</template>
