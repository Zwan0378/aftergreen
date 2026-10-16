<script setup>
import EventCard from '../components/EventCard.vue'
import EventMap from '../components/EventMap.vue'
import { bookingsError } from '../storage/bookings'
import { ratingsError } from '../storage/ratings'
import { events, eventsError, eventsLoaded } from '../storage/events'
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="ag-h1 mb-4">Planting events</h1>
    <div v-if="eventsError || bookingsError || ratingsError" class="ag-alert mb-3" role="alert">
      {{ eventsError || bookingsError || ratingsError }}
    </div>

    <p v-if="!eventsLoaded" class="ag-hint" role="status">Loading planting events...</p>
    <template v-else>
      <EventMap :events="events" />
      <p v-if="events.length === 0" class="ag-hint">No planting events yet.</p>
      <div class="ag-eventlist">
        <EventCard v-for="event in events" :key="event.id" :event="event" />
      </div>
    </template>
  </div>
</template>
