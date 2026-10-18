<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'
import DataTable from '../components/DataTable.vue'
import RegistrationChart from '../components/RegistrationChart.vue'
import { allBookings, bookingsError, removeBooking } from '../storage/bookings'
import { addEvent, events, removeEvent } from '../storage/events'
import { findPlace } from '../geocode'
import { sendEventEmail } from '../email'

const columns = [
  { key: 'eventTitle', label: 'Event' },
  { key: 'fullName', label: 'Name' },
  { key: 'email', label: 'Email' },
]

const eventColumns = [
  { key: 'title', label: 'Event' },
  { key: 'date', label: 'Date' },
  { key: 'location', label: 'Location' },
  { key: 'capacity', label: 'Places' },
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

// Bookings only hold uids, so names and emails come from the user profiles
const profiles = ref({})
const profilesError = ref('')
const stopProfiles = onSnapshot(
  collection(db, 'users'),
  (snapshot) => {
    const list = {}
    for (const d of snapshot.docs) list[d.id] = d.data()
    profiles.value = list
  },
  () => {
    profilesError.value = 'Could not load volunteer names from the database.'
  },
)
onUnmounted(stopProfiles)

const rows = computed(() => {
  return allBookings().map((b) => {
    const profile = profiles.value[b.uid] || { fullName: '', email: '' }
    return { ...b, fullName: profile.fullName, email: profile.email }
  })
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

  // Keep the chart readable with at most 10 events
  if (events.value.length >= 10) {
    createError.value = 'There are already 10 events. Delete one before creating another.'
    return
  }

  // A date like 31/02 rolls over into March, so its day no longer matches
  const [day, month, year] = newEvent.value.date.split('/')
  const date = new Date(`${year}-${month}-${day}T00:00:00`)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (date.getDate() !== Number(day)) {
    createError.value = 'Enter a real date, for example 25/12/2026.'
    return
  }
  if (date < today) {
    createError.value = 'The date cannot be in the past.'
    return
  }
  if (newEvent.value.endTime <= newEvent.value.startTime) {
    createError.value = 'The end time must be after the start time.'
    return
  }

  try {
    const place = await findPlace(newEvent.value.location)
    if (place === null) {
      createError.value = 'Location not found. Try a park or street name with the suburb.'
      return
    }
    // Save the date as YYYY-MM-DD so events sort in date order
    await addEvent({
      ...newEvent.value,
      title: newEvent.value.title.trim(),
      location: newEvent.value.location.trim(),
      date: `${year}-${month}-${day}`,
      lng: place[0],
      lat: place[1],
    })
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

const deleteError = ref('')

async function deleteEvent(row) {
  if (!confirm('Delete ' + row.title + '? Its registrations and ratings will be deleted too.')) return
  deleteError.value = ''
  try {
    await removeEvent(row.id)
  } catch {
    deleteError.value = 'Could not delete the event. Please try again.'
  }
}

const mail = ref({ eventId: '', subject: '', message: '' })
const sending = ref(false)
const mailNote = ref('')
const mailError = ref('')

// Send one email to every volunteer registered for the chosen event
async function sendEmail() {
  mailNote.value = ''
  mailError.value = ''
  const event = events.value.find((e) => e.id === mail.value.eventId)
  const emails = rows.value.filter((r) => r.eventId === event.id).map((r) => r.email)
  if (emails.length === 0) {
    mailError.value = 'No volunteers have registered for this event yet.'
    return
  }

  sending.value = true
  try {
    await sendEventEmail(event, emails, mail.value.subject, mail.value.message)
    mailNote.value = 'Email sent to ' + emails.length + ' volunteers.'
    mail.value = { eventId: '', subject: '', message: '' }
  } catch {
    mailError.value = 'Could not send the email. Please try again.'
  }
  sending.value = false
}

function remove(row) {
  if (!confirm('Remove ' + row.fullName + ' from ' + row.eventTitle + '?')) return
  removeBooking(row.eventId, row.uid)
}
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="mb-4">Coordinator dashboard</h1>
    <div v-if="statsError" class="alert alert-danger mb-3" role="alert">{{ statsError }}</div>

    <div class="row g-3 mb-4">
      <div class="col-lg-4 d-flex flex-column gap-3">
        <section class="card p-3">
          <h2 class="fs-6 text-muted text-uppercase mb-2">Users</h2>
          <template v-if="stats">
            <p class="display-6 mb-1">{{ stats.users }}</p>
            <p class="text-muted small mb-0">
              {{ stats.volunteers }} volunteers &middot; {{ stats.coordinators }} coordinators
            </p>
          </template>
        </section>
        <section class="card p-3">
          <h2 class="fs-6 text-muted text-uppercase mb-2">Registrations</h2>
          <p class="display-6 mb-0">{{ allBookings().length }}</p>
        </section>
      </div>
      <section class="col-lg-8">
        <div class="card p-3 h-100">
          <h2 class="h4 mb-3">Registrations per event</h2>
          <RegistrationChart />
        </div>
      </section>
    </div>

    <section class="card p-3 mb-4">
      <h2 class="h4 mb-3">Create a planting event <span class="text-muted fs-6">(MAX 10 events)</span></h2>
      <form class="row g-3" @submit.prevent="createEvent" @input="saveDraft">
        <div class="col-md-6">
          <label class="form-label" for="new-title">Title</label>
          <input id="new-title" v-model="newEvent.title" type="text" class="form-control" required />
        </div>
        <div class="col-md-6">
          <label class="form-label" for="new-location">Location</label>
          <input
            id="new-location"
            v-model="newEvent.location"
            type="text"
            class="form-control"
            placeholder="Carlton Gardens, Carlton"
            required
          />
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label" for="new-date">Date (day/month/year)</label>
          <input
            id="new-date"
            :value="newEvent.date"
            type="text"
            inputmode="numeric"
            class="form-control"
            placeholder="00/00/0000"
            pattern="\d{2}/\d{2}/\d{4}"
            title="Use the format DD/MM/YYYY"
            required
            @input="onDateInput"
          />
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label" for="new-start">Start time</label>
          <input id="new-start" v-model="newEvent.startTime" type="time" class="form-control" required />
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label" for="new-end">End time</label>
          <input id="new-end" v-model="newEvent.endTime" type="time" class="form-control" required />
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label" for="new-capacity">Places</label>
          <input id="new-capacity" v-model.number="newEvent.capacity" type="number" min="1" class="form-control" required />
        </div>
        <div class="col-12 d-flex justify-content-between">
          <button type="submit" class="btn btn-success">Create event</button>
          <button type="button" class="btn btn-outline-success" @click="clearForm">Clear form</button>
        </div>
      </form>
      <p v-if="createdNote" class="text-muted small mt-3 mb-0" role="status">{{ createdNote }}</p>
      <div v-if="createError" class="alert alert-danger mt-3" role="alert">{{ createError }}</div>
    </section>

    <section class="mb-5">
      <h2 class="h4 mb-3">Planting events</h2>
      <div v-if="deleteError" class="alert alert-danger mb-3" role="alert">{{ deleteError }}</div>
      <DataTable :columns="eventColumns" :rows="events" caption="Planting events">
        <template #actions="{ row }">
          <button
            type="button"
            class="btn btn-outline-danger btn-sm"
            :aria-label="'Delete ' + row.title"
            @click="deleteEvent(row)"
          >
            Delete
          </button>
        </template>
      </DataTable>
    </section>

    <section class="card p-3 mb-4">
      <h2 class="h4 mb-3">Email volunteers</h2>
      <form class="row g-3" @submit.prevent="sendEmail">
        <div class="col-md-6">
          <label class="form-label" for="mail-event">Planting event</label>
          <select id="mail-event" v-model="mail.eventId" class="form-select" required>
            <option value="" disabled>Choose an event</option>
            <option v-for="event in events" :key="event.id" :value="event.id">{{ event.title }}</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label" for="mail-subject">Subject</label>
          <input id="mail-subject" v-model="mail.subject" type="text" class="form-control" required />
        </div>
        <div class="col-12">
          <label class="form-label" for="mail-message">Message</label>
          <textarea id="mail-message" v-model="mail.message" rows="4" class="form-control" required></textarea>
          <span class="text-muted small">The event is attached as a calendar file.</span>
        </div>
        <div class="col-12">
          <button type="submit" class="btn btn-success" :disabled="sending">
            {{ sending ? 'Sending...' : 'Send email' }}
          </button>
        </div>
      </form>
      <p v-if="mailNote" class="text-muted small mt-3 mb-0" role="status">{{ mailNote }}</p>
      <div v-if="mailError" class="alert alert-danger mt-3" role="alert">{{ mailError }}</div>
    </section>

    <h2 class="h4 mb-3">Registrations</h2>
    <div v-if="bookingsError || profilesError" class="alert alert-danger mb-3" role="alert">
      {{ bookingsError || profilesError }}
    </div>
    <DataTable :columns="columns" :rows="rows" caption="Volunteer registrations">
      <template #actions="{ row }">
        <button
          type="button"
          class="btn btn-outline-danger btn-sm"
          :aria-label="'Remove ' + row.fullName + ' from ' + row.eventTitle"
          @click="remove(row)"
        >
          Remove
        </button>
      </template>
    </DataTable>
  </div>
</template>
