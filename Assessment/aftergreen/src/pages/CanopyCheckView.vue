<script setup>
import { onMounted, ref } from 'vue'
import SuburbChart from '../components/SuburbChart.vue'

const suburbs = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const response = await fetch('/data/suburbs.json')
  suburbs.value = await response.json()
  isLoading.value = false
})
</script>

<template>
  <div class="container-xxl pb-4">
    <div class="ag-hero">
      <h1 class="ag-h1 mb-0">How much of Melbourne's canopy will still be standing in 2056?</h1>

      <p v-if="isLoading" class="ag-hint" role="status">Loading the urban forest dataset...</p>
      <SuburbChart v-else :suburbs="suburbs" />
    </div>
  </div>
</template>
