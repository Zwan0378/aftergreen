<script setup>
import { computed } from 'vue'
import { gradeColour } from '../helpers/canopy'

const props = defineProps({
  suburbs: { type: Array, required: true },
})

// Suburbs sorted from safest to most at risk
const rows = computed(() => {
  const list = props.suburbs.slice()
  list.sort((a, b) => b.securePercent - a.securePercent)
  return list
})
</script>

<template>
  <div class="ag-chart">
    <div v-for="row in rows" :key="row.name" class="ag-chart-row">
      <span>{{ row.name }}</span>
      <span class="ag-chart-bar">
        <span :style="{ width: row.securePercent + '%', background: 'var(' + gradeColour(row.securePercent) + ')' }"></span>
      </span>
      <span class="ag-mono ag-chart-value">{{ row.securePercent.toFixed(1) }}%</span>
    </div>
  </div>
</template>
