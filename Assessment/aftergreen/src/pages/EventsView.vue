<script setup>
import { computed, onMounted, ref } from 'vue'
import EventCard from '../components/EventCard.vue'
import { currentUser } from '../storage/users'
import { addBooking, bookingsFor, cancelBooking, placesTakenFor } from '../storage/bookings'

const events = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const response = await fetch('/data/events.json')
  events.value = await response.json()
  isLoading.value = false
})

// Only the signed-in user's own bookings are shown
const bookings = computed(() => {
  if (currentUser.value === null) return []
  return bookingsFor(currentUser.value.email)
})

const openEventId = ref(null)
const confirmation = ref(null)

function placesLeftFor(event) {
  return event.capacity - event.registered - placesTakenFor(event.id)
}

function isBooked(event) {
  return bookings.value.some((b) => b.eventId === event.id)
}

const openPlaces = computed(() => {
  let total = 0
  for (const e of events.value) total += placesLeftFor(e)
  return total
})

const totalPeople = computed(() => {
  let total = 0
  for (const b of bookings.value) total += b.partySize
  return total
})

function toggleForm(eventId) {
  openEventId.value = openEventId.value === eventId ? null : eventId
  confirmation.value = null
}

function handleRegistered(details) {
  details.userEmail = currentUser.value.email
  confirmation.value = addBooking(details)
  openEventId.value = null
}

function formatDate(value) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row">
      <div class="col-12 col-lg-9 col-xxl-8">
        <h1 class="ag-h1 mb-0">Planting events</h1>
      </div>
    </div>
  </div>

  <div class="container-xxl ag-section ag-rule-top">
    <div v-if="confirmation" class="ag-alert ag-alert--ok mb-4" role="status">
      <p class="ag-strong mb-1">You are registered.</p>
      <p class="mb-0 ag-hint">
        Reference {{ confirmation.reference }} for {{ confirmation.partySize }} at
        {{ confirmation.eventTitle }}. A briefing will be sent to {{ confirmation.email }}.
        This registration is saved to your account, so it is still here next time you log in.
      </p>
    </div>

    <p v-if="isLoading" class="ag-hint" role="status">Loading planting events…</p>

    <template v-else>
      <p class="ag-strong mb-3">
        {{ events.length }} events
        <span class="ag-muted ag-normal">&middot; {{ openPlaces }} places still open</span>
      </p>

      <div class="ag-eventlist">
        <EventCard
          v-for="event in events"
          :key="event.id"
          :event="event"
          :places-left="placesLeftFor(event)"
          :is-booked="isBooked(event)"
          :is-open="openEventId === event.id"
          @toggle="toggleForm"
          @registered="handleRegistered"
        />
      </div>

      <section v-if="bookings.length > 0" class="mt-5">
        <h2 class="ag-h2 mb-1">Your registrations</h2>
        <p class="ag-hint mb-3">
          {{ bookings.length }} bookings for {{ totalPeople }} places on your account.
        </p>

        <ul class="ag-booking-list list-unstyled mb-0">
          <li v-for="booking in bookings" :key="booking.reference" class="ag-card">
            <div class="ag-booking-row">
              <div>
                <p class="ag-mono ag-hint mb-1">{{ booking.reference }}</p>
                <p class="ag-strong mb-1">{{ booking.eventTitle }}</p>
                <p class="ag-hint mb-0">
                  {{ formatDate(booking.eventDate) }} &middot; {{ booking.partySize }} people
                  &middot; {{ booking.accessNeeds }}
                </p>
              </div>
              <button
                type="button"
                class="ag-btn ag-btn--ghost"
                @click="cancelBooking(booking.reference)"
              >
                Cancel<span class="visually-hidden"> booking {{ booking.reference }}</span>
              </button>
            </div>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

