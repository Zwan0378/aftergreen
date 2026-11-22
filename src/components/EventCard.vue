<script setup>
import { computed, ref } from 'vue'
import StarRating from './StarRating.vue'
import { currentUser } from '../storage/users'
import { addBooking, isBooked, placesTakenFor, removeBooking } from '../storage/bookings'
import { rateEvent, ratingOf, summaryFor } from '../storage/ratings'

const props = defineProps({
  event: { type: Object, required: true },
})

const placesLeft = computed(() => {
  return props.event.capacity - placesTakenFor(props.event.id)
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

const actionError = ref('')

async function register() {
  actionError.value = ''
  try {
    await addBooking(props.event, currentUser.value)
  } catch {
    actionError.value = 'Could not register. Please try again.'
  }
}

async function cancel() {
  actionError.value = ''
  try {
    await removeBooking(props.event.id, currentUser.value.uid)
  } catch {
    actionError.value = 'Could not cancel the registration. Please try again.'
  }
}

function rate(score) {
  rateEvent(props.event.id, currentUser.value.uid, score)
}
</script>

<template>
  <article :id="event.id" class="card p-3">
    <h2 class="h4 mb-1">{{ event.title }}</h2>
    <p class="text-muted small mb-2">{{ when }} &middot; {{ event.location }}</p>
    <p class="fw-semibold mb-0">
      <span v-if="placesLeft > 0">{{ placesLeft }} {{ placesLeft === 1 ? 'place' : 'places' }} left</span>
      <span v-else class="text-danger">Full</span>
    </p>

    <div class="mt-3 pt-3 border-top">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <p class="text-muted small mb-0" aria-live="polite">
          <template v-if="rating.count > 0">
            <span class="fw-semibold">{{ rating.average.toFixed(1) }}</span> out of 5
            &middot; {{ rating.count }} {{ rating.count === 1 ? 'rating' : 'ratings' }}
          </template>
          <template v-else>No ratings yet</template>
        </p>

        <div v-if="currentUser" class="d-flex align-items-center gap-2">
          <StarRating :model-value="myRating" @update:model-value="rate" />
          <span class="text-muted small">{{ myRating ? 'Your rating: ' + myRating : 'Rate this event' }}</span>
        </div>
      </div>

      <div class="d-flex flex-wrap align-items-center gap-2">
        <RouterLink v-if="!currentUser" class="btn btn-outline-success" :to="{ name: 'login' }">
          Log in to register and rate
        </RouterLink>
        <template v-else-if="booked">
          <span class="badge text-bg-success">You are registered</span>
          <button type="button" class="btn btn-outline-danger" @click="cancel">
            Cancel registration
          </button>
        </template>
        <button v-else type="button" class="btn btn-success" :disabled="placesLeft === 0" @click="register">
          Register
        </button>
      </div>
      <p v-if="actionError" class="text-danger mt-2 mb-0" role="alert">{{ actionError }}</p>
    </div>
  </article>
</template>
