<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import EventCard from '../components/EventCard.vue'

const events = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const response = await fetch('/data/events.json')
  events.value = await response.json()
  isLoading.value = false
})

// 报名记录存在浏览器里，关掉再打开还在（BR B.2）。
// 一开始把存的读出来，之后每次改动都自动写回去。
const saved = localStorage.getItem('aftergreen.bookings')
const bookings = ref(saved ? JSON.parse(saved) : [])

// deep: true 是因为存的是数组，往里面加东西也要能触发写入
watch(bookings, (value) => {
  localStorage.setItem('aftergreen.bookings', JSON.stringify(value))
}, { deep: true })

const openEventId = ref(null)
const confirmation = ref(null)

const intensityFilter = ref('')
const childrenOnly = ref(false)
const hideFull = ref(false)

// 数据里的初始报名数 + 我在这个浏览器已经占的位置
function placesLeftFor(event) {
  let mine = 0
  for (const b of bookings.value) {
    if (b.eventId === event.id) mine += b.partySize
  }
  return event.capacity - event.registered - mine
}

function isBooked(event) {
  return bookings.value.some((b) => b.eventId === event.id)
}

const visibleEvents = computed(() => {
  let list = events.value
  if (intensityFilter.value) {
    list = list.filter((e) => e.physicalIntensity === intensityFilter.value)
  }
  if (childrenOnly.value) list = list.filter((e) => e.childrenWelcome)
  if (hideFull.value) list = list.filter((e) => placesLeftFor(e) > 0)
  return list
})

const openPlaces = computed(() => {
  let total = 0
  for (const e of visibleEvents.value) total += placesLeftFor(e)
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
  const reference = 'AG-' + details.eventId.slice(-3) + '-' + (bookings.value.length + 1)
  // 整个数组换成新的，这样 watch 一定能发现变化并写进 localStorage
  bookings.value = [...bookings.value, { ...details, reference }]
  confirmation.value = { ...details, reference }
  openEventId.value = null
}

function cancelBooking(reference) {
  bookings.value = bookings.value.filter((b) => b.reference !== reference)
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
        <h1 class="ag-h1 mb-3">Planting events</h1>
        <p class="ag-lede mb-0">
          Physical intensity, seating and toilet access are published up front, so you know
          before you turn up whether you will be able to manage it.
        </p>
      </div>
    </div>
  </div>

  <div class="container-xxl ag-section ag-rule-top">
    <!-- role=status：屏幕阅读器会自动念这条确认 -->
    <div v-if="confirmation" class="ag-alert ag-alert--ok mb-4" role="status">
      <p class="ag-strong mb-1">You are registered.</p>
      <p class="mb-0 ag-hint">
        Reference {{ confirmation.reference }} for {{ confirmation.partySize }} at
        {{ confirmation.eventTitle }}. A briefing will be sent to {{ confirmation.email }}.
        This registration is saved in your browser, so it is still here next visit.
      </p>
    </div>

    <p v-if="isLoading" class="ag-hint" role="status">Loading planting events…</p>

    <template v-else>
      <form class="ag-filter-grid mb-4" @submit.prevent>
        <div class="ag-field">
          <label for="event-intensity">Physical intensity</label>
          <select id="event-intensity" v-model="intensityFilter" class="ag-control">
            <option value="">Any</option>
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
          </select>
        </div>

        <div class="ag-field ag-filter-wide">
          <span class="ag-field-legend">Show only</span>
          <div class="ag-checkline">
            <input id="event-children" v-model="childrenOnly" type="checkbox" />
            <label for="event-children">Events where children are welcome</label>
          </div>
          <div class="ag-checkline">
            <input id="event-available" v-model="hideFull" type="checkbox" />
            <label for="event-available">Events with places left</label>
          </div>
        </div>
      </form>

      <p class="ag-strong mb-3" aria-live="polite">
        {{ visibleEvents.length }} events
        <span class="ag-muted ag-normal">&middot; {{ openPlaces }} places still open</span>
      </p>

      <p v-if="visibleEvents.length === 0" class="ag-hint" role="status">
        No events match those filters yet.
      </p>

      <div v-else class="ag-eventlist">
        <EventCard
          v-for="event in visibleEvents"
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
          {{ bookings.length }} bookings for {{ totalPeople }} places, saved in this browser.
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
