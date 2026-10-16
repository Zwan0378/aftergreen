<script setup>
import { onMounted, ref } from 'vue'
import DataTable from '../components/DataTable.vue'
import RegistrationChart from '../components/RegistrationChart.vue'
import { allBookings, bookingsError, removeBooking } from '../storage/bookings'
import { addEvent } from '../storage/events'
import { findPlace } from '../geocode'

const columns = [
  { key: 'eventTitle', label: 'Event' },
  { key: 'fullName', label: 'Name' },
  { key: 'email', label: 'Email' },
]

const stats = ref(null)
const statsError = ref('')

// Totals come from the siteStats Cloud Function
onMounted(async () => {
  try {
    const response = await fetch(import.meta.env.VITE_FUNCTIONS_URL + '/siteStats')
    if (!response.ok) throw new Error(response.statusText)
    stats.value = await response.json()
  } catch {
    statsError.value = 'Could not load site totals from the Cloud Function.'
  }
})

const emptyEvent = { title: '', location: '', date: '', startTime: '', endTime: '', capacity: 20 }

// An unfinished form is kept on this device, so a refresh does not lose it
const newEvent = ref(JSON.parse(localStorage.getItem('aftergreen.draft')) || { ...emptyEvent })

function saveDraft() {
  localStorage.setItem('aftergreen.draft', JSON.stringify(newEvent.value))
}
const createdNote = ref('')
const createError = ref('')

// Date box: digits only, slashes added for you, day up to 31 and month up to 12
function onDateInput(e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 8)
  const day = digits.slice(0, 2)
  const month = digits.slice(2, 4)
  const year = digits.slice(4)

  // Undo the key if it makes an impossible day or month
  if (Number(day) > 31 || Number(month) > 12) {
    e.target.value = newEvent.value.date
    return
  }

  let text = day
  if (digits.length >= 2) text += '/' + month
  if (digits.length >= 4) text += '/' + year
  // Let backspace remove a slash instead of adding it straight back
  if (e.inputType === 'deleteContentBackward') text = e.target.value
  newEvent.value.date = text
  e.target.value = text
}

// Find the location on the map, then save the event to Firestore
async function createEvent() {
  createdNote.value = ''
  createError.value = ''
  try {
    const place = await findPlace(newEvent.value.location)
    if (place === null) {
      createError.value = 'Location not found. Try a park or street name with the suburb.'
      return
    }
    // Save the date as YYYY-MM-DD so events sort in date order
    const [day, month, year] = newEvent.value.date.split('/')
    await addEvent({ ...newEvent.value, date: `${year}-${month}-${day}`, lng: place[0], lat: place[1] })
    createdNote.value = 'Event created: ' + newEvent.value.title
    newEvent.value = { ...emptyEvent }
    localStorage.removeItem('aftergreen.draft')
  } catch {
    createError.value = 'Could not create the event. Please try again.'
  }
}

// Empty the form and forget the saved draft
function clearForm() {
  newEvent.value = { ...emptyEvent }
  localStorage.removeItem('aftergreen.draft')
  createdNote.value = ''
  createError.value = ''
}

function remove(row) {
  if (!confirm('Remove ' + row.fullName + ' from ' + row.eventTitle + '?')) return
  removeBooking(row.eventId, row.uid)
}
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="ag-h1 mb-4">Coordinator dashboard</h1>
    <div v-if="statsError" class="ag-alert mb-3" role="alert">{{ statsError }}</div>

    <div class="row g-3 mb-4">
      <div class="col-lg-4 d-flex flex-column gap-3">
        <section class="ag-card">
          <h2 class="ag-label mb-2">Users</h2>
          <template v-if="stats">
            <p class="ag-stat ag-mono mb-1">{{ stats.users }}</p>
            <p class="ag-hint mb-0">
              {{ stats.volunteers }} volunteers &middot; {{ stats.coordinators }} coordinators
            </p>
          </template>
        </section>
        <section class="ag-card">
          <h2 class="ag-label mb-2">Registrations</h2>
          <p class="ag-stat ag-mono mb-0">{{ allBookings().length }}</p>
        </section>
      </div>
      <section class="col-lg-8">
        <div class="ag-card h-100">
          <h2 class="ag-h3 mb-3">Registrations per event</h2>
          <RegistrationChart />
        </div>
      </section>
    </div>

    <section class="ag-card mb-4">
      <h2 class="ag-h3 mb-3">Create a planting event</h2>
      <form class="row g-3" @submit.prevent="createEvent" @input="saveDraft">
        <div class="col-md-6 ag-field">
          <label for="new-title">Title</label>
          <input id="new-title" v-model="newEvent.title" type="text" class="ag-control" required />
        </div>
        <div class="col-md-6 ag-field">
          <label for="new-location">Location</label>
          <input
            id="new-location"
            v-model="newEvent.location"
            type="text"
            class="ag-control"
            placeholder="Carlton Gardens, Carlton"
            required
          />
        </div>
        <div class="col-6 col-md-3 ag-field">
          <label for="new-date">Date (day/month/year)</label>
          <input
            id="new-date"
            :value="newEvent.date"
            type="text"
            inputmode="numeric"
            class="ag-control"
            placeholder="00/00/0000"
            pattern="\d{2}/\d{2}/\d{4}"
            title="Use the format DD/MM/YYYY"
            required
            @input="onDateInput"
          />
        </div>
        <div class="col-6 col-md-3 ag-field">
          <label for="new-start">Start time</label>
          <input id="new-start" v-model="newEvent.startTime" type="time" class="ag-control" required />
        </div>
        <div class="col-6 col-md-3 ag-field">
          <label for="new-end">End time</label>
          <input id="new-end" v-model="newEvent.endTime" type="time" class="ag-control" required />
        </div>
        <div class="col-6 col-md-3 ag-field">
          <label for="new-capacity">Places</label>
          <input id="new-capacity" v-model.number="newEvent.capacity" type="number" min="1" class="ag-control" required />
        </div>
        <div class="col-12 d-flex justify-content-between">
          <button type="submit" class="ag-btn">Create event</button>
          <button type="button" class="ag-btn ag-btn--ghost" @click="clearForm">Clear form</button>
        </div>
      </form>
      <p v-if="createdNote" class="ag-hint mt-3 mb-0" role="status">{{ createdNote }}</p>
      <div v-if="createError" class="ag-alert mt-3" role="alert">{{ createError }}</div>
    </section>

    <h2 class="ag-h3 mb-3">Registrations</h2>
    <div v-if="bookingsError" class="ag-alert mb-3" role="alert">{{ bookingsError }}</div>
    <DataTable :columns="columns" :rows="allBookings()" caption="Volunteer registrations">
      <template #actions="{ row }">
        <button
          type="button"
          class="ag-btn ag-btn--ghost ag-btn--danger ag-btn--sm"
          :aria-label="'Remove ' + row.fullName + ' from ' + row.eventTitle"
          @click="remove(row)"
        >
          Remove
        </button>
      </template>
    </DataTable>
  </div>
</template>
