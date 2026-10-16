<script setup>
import { onMounted, ref } from 'vue'
import EventCard from '../components/EventCard.vue'
import EventMap from '../components/EventMap.vue'
import { bookingsError } from '../storage/bookings'
import { ratingsError } from '../storage/ratings'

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
    <div v-if="bookingsError || ratingsError" class="ag-alert mb-3" role="alert">
      {{ bookingsError || ratingsError }}
    </div>

    <p v-if="isLoading" class="ag-hint" role="status">Loading planting events...</p>
    <template v-else>
      <EventMap :events="events" />
      <div class="ag-eventlist">
        <EventCard v-for="event in events" :key="event.id" :event="event" />
      </div>
    </template>
  </div>
</template>
