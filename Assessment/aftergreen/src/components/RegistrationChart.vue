<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { Chart, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js'
import { events } from '../storage/events'
import { placesTakenFor } from '../storage/bookings'

// Chart.js only loads the parts we register
Chart.register(BarElement, CategoryScale, LinearScale, Tooltip)

// Registrations per event, rebuilt whenever Firestore data changes
const chartData = computed(() => ({
  labels: events.value.map((e) => e.title),
  datasets: [
    {
      label: 'Registrations',
      data: events.value.map((e) => placesTakenFor(e.id)),
      backgroundColor: '#2f6b3f',
    },
  ],
}))

// Horizontal bars so long event titles stay readable
const chartOptions = {
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
}
</script>

<template>
  <div class="position-relative" style="height: 240px">
    <Bar :data="chartData" :options="chartOptions" aria-label="Registrations per planting event" />
  </div>
</template>
