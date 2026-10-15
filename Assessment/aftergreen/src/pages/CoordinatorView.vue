<script setup>
import { onMounted, ref } from 'vue'
import DataTable from '../components/DataTable.vue'
import { allBookings, bookingsError, removeBooking } from '../storage/bookings'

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

function remove(row) {
  if (!confirm('Remove ' + row.fullName + ' from ' + row.eventTitle + '?')) return
  removeBooking(row.eventId, row.uid)
}
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="ag-h1 mb-4">Registrations</h1>
    <div v-if="statsError" class="ag-alert mb-3" role="alert">{{ statsError }}</div>
    <p v-else-if="stats" class="ag-hint mb-3">
      Users: {{ stats.users }} &middot; Volunteers: {{ stats.volunteers }} &middot;
      Coordinators: {{ stats.coordinators }} &middot; Registrations: {{ stats.registrations }}
    </p>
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
