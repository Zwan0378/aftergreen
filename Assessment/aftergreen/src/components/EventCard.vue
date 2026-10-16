<script setup>
import { computed, ref } from 'vue'
import StarRating from './StarRating.vue'
import { currentUser } from '../storage/users'
import { addBooking, isBooked, placesTakenFor, removeBooking } from '../storage/bookings'
import { rateEvent, ratingOf, summaryFor } from '../storage/ratings'
import { sendBookingEmail } from '../email'

const props = defineProps({
  event: { type: Object, required: true },
})

const placesLeft = computed(() => {
  return props.event.capacity - props.event.registered - placesTakenFor(props.event.id)
})

const when = computed(() => {
  const date = new Date(props.event.date + 'T00:00:00').toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return date + ', ' + props.event.startTime + ' - ' + props.event.endTime
})

const booked = computed(() => {
  if (currentUser.value === null) return false
  return isBooked(props.event.id, currentUser.value.uid)
})

const rating = computed(() => summaryFor(props.event.id))

const myRating = computed(() => {
  if (currentUser.value === null) return null
  return ratingOf(props.event.id, currentUser.value.uid)
})

const emailNote = ref('')

async function register() {
  await addBooking(props.event, currentUser.value)
  try {
    await sendBookingEmail(props.event, currentUser.value, when.value)
    emailNote.value = 'Confirmation email sent to ' + currentUser.value.email + '.'
  } catch {
    emailNote.value = 'Registered, but the confirmation email could not be sent.'
  }
}

function cancel() {
  removeBooking(props.event.id, currentUser.value.uid)
}

function rate(score) {
  rateEvent(props.event.id, currentUser.value.uid, score)
}
</script>

<template>
  <article :id="event.id" class="ag-card">
    <h2 class="ag-h3 mb-1">{{ event.title }}</h2>
    <p class="ag-hint mb-2">{{ when }} &middot; {{ event.precinct }}</p>
    <p class="ag-strong mb-0">
      <span v-if="placesLeft > 0">{{ placesLeft }} {{ placesLeft === 1 ? 'place' : 'places' }} left</span>
      <span v-else class="ag-danger">Full</span>
    </p>

    <div class="ag-card-foot">
      <div class="ag-rating-row">
        <p class="ag-hint mb-0" aria-live="polite">
          <template v-if="rating.count > 0">
            <span class="ag-strong ag-rating-avg">{{ rating.average.toFixed(1) }}</span> out of 5
            &middot; {{ rating.count }} {{ rating.count === 1 ? 'rating' : 'ratings' }}
          </template>
          <template v-else>No ratings yet</template>
        </p>

        <div v-if="currentUser" class="ag-rating-mine">
          <StarRating :model-value="myRating" @update:model-value="rate" />
          <span class="ag-hint">{{ myRating ? 'Your rating: ' + myRating : 'Rate this event' }}</span>
        </div>
      </div>

      <div class="ag-card-actions">
        <RouterLink v-if="!currentUser" class="ag-btn ag-btn--ghost" :to="{ name: 'login' }">
          Log in to register and rate
        </RouterLink>
        <template v-else-if="booked">
          <span class="ag-tag ag-tag--ok">You are registered</span>
          <button type="button" class="ag-btn ag-btn--ghost ag-btn--danger" @click="cancel">
            Cancel registration
          </button>
        </template>
        <button v-else type="button" class="ag-btn" :disabled="placesLeft === 0" @click="register">
          Register
        </button>
      </div>
      <p v-if="emailNote" class="ag-hint mt-2 mb-0" role="status">{{ emailNote }}</p>
    </div>
  </article>
</template>
