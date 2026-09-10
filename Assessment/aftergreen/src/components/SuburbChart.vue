<script setup>
import { computed } from 'vue'
import { getGrade } from '../helpers/canopy'

const props = defineProps({
  suburbs: { type: Array, required: true },
  highlight: { type: String, default: '' },
})

const rows = computed(() => {
  const list = [...props.suburbs]
  list.sort((a, b) => b.securePercent - a.securePercent)
  return list.map((s) => ({ ...s, colour: getGrade(s.securePercent).colour }))
})
</script>

<template>
  <figure class="mb-0">
    <figcaption class="ag-chart-head">
      <span class="ag-chart-title">Still standing in 2056</span>
    </figcaption>

    <div class="ag-chart">
      <div
        v-for="row in rows"
        :key="row.name"
        class="ag-chart-row"
        :class="{ 'is-highlight': row.name === highlight }"
      >
        <span>{{ row.name }}</span>
        <span class="ag-chart-bar">
          <span :style="{ width: row.securePercent + '%', background: `var(${row.colour})` }"></span>
        </span>
        <span class="ag-mono ag-chart-value">{{ row.securePercent.toFixed(1) }}</span>
      </div>
    </div>
  </figure>
</template>

