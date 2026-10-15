<script setup>
import { onMounted, ref } from 'vue'
import DataTable from '../components/DataTable.vue'

const trees = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const response = await fetch('/data/trees.json')
  trees.value = await response.json()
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
    <h1 class="ag-h1 mb-4">Tree Explorer</h1>

    <p v-if="isLoading" class="ag-hint" role="status">Loading tree records...</p>
    <DataTable v-else :columns="columns" :rows="trees" caption="Tree records" />
  </div>
</template>
