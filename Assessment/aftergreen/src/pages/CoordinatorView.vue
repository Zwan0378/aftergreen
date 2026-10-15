<script setup>
import DataTable from '../components/DataTable.vue'
import { allBookings } from '../storage/bookings'

const columns = [
  { key: 'eventTitle', label: 'Event' },
  { key: 'fullName', label: 'Name' },
  { key: 'email', label: 'Email' },
]
</script>

<template>
  <div class="container-xxl pb-5">
    <h1 class="ag-h1 mb-4">Registrations</h1>
    <DataTable :columns="columns" :rows="allBookings()" caption="Volunteer registrations" />
  </div>
</template>
