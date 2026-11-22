<script setup>
import { onMounted, ref } from 'vue'
import SuburbChart from '../components/SuburbChart.vue'

const suburbs = ref([])
const isLoading = ref(true)
const loadError = ref('')

onMounted(async () => {
  try {
    const response = await fetch('/data/suburbs.json')
    suburbs.value = await response.json()
  } catch {
    loadError.value = 'Could not load the canopy figures.'
  }
  isLoading.value = false
})
</script>

<template>
  <div class="container-xxl pb-4">
    <div class="py-4">
      <h1 class="mb-5">How much of Melbourne's canopy will still be standing in 2056?</h1>

      <p v-if="isLoading" class="text-muted small" role="status">Loading the urban forest dataset...</p>
      <div v-else-if="loadError" class="alert alert-danger" role="alert">{{ loadError }}</div>
      <SuburbChart v-else :suburbs="suburbs" />
    </div>
  </div>
</template>
