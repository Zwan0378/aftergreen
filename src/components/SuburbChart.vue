<script setup>
import { computed } from 'vue'

const props = defineProps({
  suburbs: { type: Array, required: true },
})

// Bar colour for the share of trees with 30+ years left
function gradeColour(percent) {
  if (percent >= 80) return 'bg-success'
  if (percent >= 60) return 'bg-warning'
  return 'bg-danger'
}

// Suburbs sorted from safest to most at risk
const rows = computed(() => {
  const list = props.suburbs.slice()
  list.sort((a, b) => b.securePercent - a.securePercent)
  return list
})
</script>

<template>
  <div>
    <div v-for="row in rows" :key="row.name" class="row align-items-center mb-2">
      <span class="col-4 col-md-3">{{ row.name }}</span>
      <div class="col">
        <div class="progress" aria-hidden="true">
          <div class="progress-bar" :class="gradeColour(row.securePercent)" :style="{ width: row.securePercent + '%' }"></div>
        </div>
      </div>
      <span class="col-3 col-md-2 text-end">{{ row.securePercent.toFixed(1) }}%</span>
    </div>
  </div>
</template>
