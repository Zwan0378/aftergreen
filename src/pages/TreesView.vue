<script setup>
import { onMounted, ref } from 'vue'
import DataTable from '../components/DataTable.vue'

const trees = ref([])
const isLoading = ref(true)
const loadError = ref('')

onMounted(async () => {
  try {
    const response = await fetch('/data/trees.json')
    trees.value = await response.json()
  } catch {
    loadError.value = 'Could not load the tree records.'
  }
  isLoading.value = false
})

const columns = [
  { key: 'id', label: 'Tree ID' },
  { key: 'commonName', label: 'Species' },
  { key: 'precinct', label: 'Precinct' },
  { key: 'locatedIn', label: 'Position' },
  { key: 'ageDescription', label: 'Age' },
  { key: 'usefulLife', label: 'Useful life left', sortBy: 'uleYears' },
]
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="mb-4">Tree Explorer</h1>

    <p v-if="isLoading" class="text-muted small" role="status">Loading tree records...</p>
    <div v-else-if="loadError" class="alert alert-danger" role="alert">{{ loadError }}</div>
    <DataTable v-else :columns="columns" :rows="trees" caption="Tree records" />
  </div>
</template>
