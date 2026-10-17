<script setup>
import EventCard from '../components/EventCard.vue'
import EventMap from '../components/EventMap.vue'
import { bookingsError } from '../storage/bookings'
import { ratingsError } from '../storage/ratings'
import { events, eventsError, eventsLoaded } from '../storage/events'
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="mb-4">Planting events</h1>
    <div v-if="eventsError || bookingsError || ratingsError" class="alert alert-danger mb-3" role="alert">
      {{ eventsError || bookingsError || ratingsError }}
    </div>

    <p v-if="!eventsLoaded" class="text-muted small" role="status">Loading planting events...</p>
    <template v-else>
      <EventMap :events="events" />
      <p v-if="events.length === 0" class="text-muted small">No planting events yet.</p>
      <div class="d-flex flex-column gap-3">
        <EventCard v-for="event in events" :key="event.id" :event="event" />
      </div>
    </template>
  </div>
</template>
