<script setup>
import { computed } from 'vue'
import RegistrationForm from './RegistrationForm.vue'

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

const intensityColour = { Low: '--c-a', Moderate: '--c-c', High: '--alert' }

const buttonLabel = computed(() => {
  if (isFull.value) return 'Registration closed'
  if (props.isOpen) return 'Close form'
  return 'Register'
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

      <div class="ag-card-actions">
        <button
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

