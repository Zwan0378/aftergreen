<script setup>
import DataTable from '../components/DataTable.vue'
import { allBookings, bookingsError, removeBooking } from '../storage/bookings'

const columns = [
  { key: 'eventTitle', label: 'Event' },
  { key: 'fullName', label: 'Name' },
  { key: 'email', label: 'Email' },
]

function remove(row) {
  if (!confirm('Remove ' + row.fullName + ' from ' + row.eventTitle + '?')) return
  removeBooking(row.eventId, row.uid)
}
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="ag-h1 mb-4">Registrations</h1>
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
