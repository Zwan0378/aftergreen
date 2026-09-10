<script setup>
import { computed } from 'vue'
import RegistrationForm from './RegistrationForm.vue'
import StarRating from './StarRating.vue'
import { currentUser } from '../storage/users'
import { rateEvent, ratingOf, summaryFor } from '../storage/ratings'

const props = defineProps({
  event: { type: Object, required: true },
  placesLeft: { type: Number, required: true },
  isBooked: { type: Boolean, default: false },
  isOpen: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle', 'registered'])

const taken = computed(() => props.event.capacity - props.placesLeft)
const isFull = computed(() => props.placesLeft === 0)

const when = computed(() => {
  const date = new Date(props.event.date + 'T00:00:00')
  return {
    day: date.getDate(),
    month: date.toLocaleDateString('en-AU', { month: 'short' }),
    weekday: date.toLocaleDateString('en-AU', { weekday: 'long' }),
  }
})

const intensityColour = { Low: '--ok', Moderate: '--c-c', High: '--alert' }

const buttonLabel = computed(() => {
  if (isFull.value) return 'Registration closed'
  if (props.isOpen) return 'Close form'
  return 'Register'
})

const rating = computed(() => summaryFor(props.event.id))

const myRating = computed({
  get: () => (currentUser.value ? ratingOf(props.event.id, currentUser.value.email) : null),
  set: (score) => rateEvent(props.event.id, currentUser.value.email, score),
})
</script>

<template>
  <article class="ag-card" :class="{ 'is-open': isOpen }">
    <div class="ag-event-head">
      <div class="ag-datechip">
        <span class="ag-label">{{ when.month }}</span>
        <span class="ag-datechip-day">{{ when.day }}</span>
      </div>

      <div>
        <h3 class="ag-h3 mb-1">{{ event.title }}</h3>
        <p class="ag-event-when mb-0">
          <span>
            {{ when.weekday }}
            <span class="ag-mono">{{ event.startTime }}–{{ event.endTime }}</span>
          </span>
          <span>{{ event.precinct }}</span>
        </p>
      </div>
    </div>

    <p class="ag-event-summary ag-muted mb-3">{{ event.summary }}</p>

    <ul class="ag-tagrow list-unstyled mb-3">
      <li>
        <span class="ag-tag">
          <span class="ag-dot" :style="{ background: `var(${intensityColour[event.physicalIntensity]})` }"></span>
          {{ event.physicalIntensity }} intensity
        </span>
      </li>
      <li v-if="event.childrenWelcome"><span class="ag-tag">Children welcome</span></li>
      <li v-if="event.seatingProvided"><span class="ag-tag">Seating</span></li>
      <li v-if="event.accessibleToilet"><span class="ag-tag">Accessible toilet</span></li>
      <li v-if="isBooked"><span class="ag-tag ag-tag--ok">You are registered</span></li>
    </ul>

    <p class="ag-event-getting-there mb-3">{{ event.publicTransport }}</p>

    <div class="ag-card-foot">
      <div class="ag-meter-head">
        <span>{{ taken }} of {{ event.capacity }} places taken</span>
        <span :class="{ 'ag-danger': isFull }">
          {{ isFull ? 'Full' : placesLeft + ' left' }}
        </span>
      </div>
      <div
        class="ag-meter"
        role="progressbar"
        :aria-label="`Places filled for ${event.title}`"
        :aria-valuenow="taken"
        aria-valuemin="0"
        :aria-valuemax="event.capacity"
      >
        <span :style="{
          width: (taken / event.capacity) * 100 + '%',
          background: isFull ? 'var(--alert)' : 'var(--c-b)',
        }"></span>
      </div>

      <div class="ag-rating-row">
        <p class="ag-hint mb-0" aria-live="polite">
          <template v-if="rating.count > 0">
            <span class="ag-strong ag-rating-avg">{{ rating.average.toFixed(1) }}</span> out of 5
            &middot; {{ rating.count }} {{ rating.count === 1 ? 'rating' : 'ratings' }}
          </template>
          <template v-else>No ratings yet</template>
        </p>

        <div v-if="currentUser" class="ag-rating-mine">
          <StarRating v-model="myRating" :name="'rating-' + event.id" />
          <span class="ag-hint">{{ myRating ? 'Your rating: ' + myRating : 'Rate this event' }}</span>
        </div>
        <RouterLink v-else class="ag-hint" :to="{ name: 'login' }">
          Log in to rate
        </RouterLink>
      </div>

      <div class="ag-card-actions">
        <RouterLink
          v-if="!currentUser && !isFull"
          class="ag-btn ag-btn--ghost"
          :to="{ name: 'login' }"
        >
          Log in to register
        </RouterLink>
        <button
          v-else
          type="button"
          class="ag-btn"
          :class="{ 'ag-btn--ghost': isOpen }"
          :disabled="isFull"
          :aria-expanded="isFull ? undefined : isOpen"
          @click="emit('toggle', event.id)"
        >
          {{ buttonLabel }}
        </button>

        <p v-if="isFull" class="ag-hint mb-0">
          Registration closes automatically at the limit, so no more volunteers arrive than
          the site can equip.
        </p>
      </div>
    </div>

    <div v-if="isOpen" class="ag-regpanel">
      <RegistrationForm
        :event="event"
        :places-left="placesLeft"
        @registered="(details) => emit('registered', details)"
        @cancel="emit('toggle', event.id)"
      />
    </div>
  </article>
</template>

