<script setup>
import { onMounted, ref } from 'vue'
import EventCard from '../components/EventCard.vue'

const events = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const response = await fetch('/data/events.json')
  events.value = await response.json()
  isLoading.value = false
})
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="ag-h1 mb-4">Planting events</h1>

    <p v-if="isLoading" class="ag-hint" role="status">Loading planting events...</p>
    <div v-else class="ag-eventlist">
      <EventCard v-for="event in events" :key="event.id" :event="event" />
    </div>
  </div>
</template>
