<script setup>
import { onMounted, ref } from 'vue'
import { bookingsForEvent, placesTakenFor } from '../storage/bookings'
import { summaryFor } from '../storage/ratings'

const events = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const response = await fetch('/data/events.json')
  events.value = await response.json()
  isLoading.value = false
})

const accessLabels = {
  none: 'None',
  seating: 'Seating and rest breaks',
  'step-free': 'Step-free access',
  'light-duties': 'Light duties only',
  other: 'See notes',
}

function formatDate(value) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}
</script>

<template>
  <div class="container-xxl ag-section">
    <h1 class="ag-h2 mb-4">Registrations</h1>

    <p v-if="isLoading" class="ag-hint" role="status">Loading planting events…</p>

    <template v-else>
      <div class="ag-coord-list">
        <section v-for="event in events" :key="event.id" class="ag-card" :aria-labelledby="'coord-' + event.id">
          <div class="ag-card-top mb-2">
            <div>
              <h2 :id="'coord-' + event.id" class="ag-h3 mb-1">{{ event.title }}</h2>
              <p class="ag-hint mb-0">
                {{ formatDate(event.date) }} &middot; {{ event.precinct }}
              </p>
            </div>
            <span class="ag-tag">
              {{ event.registered + placesTakenFor(event.id) }} / {{ event.capacity }} places
            </span>
          </div>

          <p class="ag-strong mb-3">
            {{ bookingsForEvent(event.id).length }} site registrations
            <span class="ag-muted ag-normal">
              &middot;
              <template v-if="summaryFor(event.id).count > 0">
                rated {{ summaryFor(event.id).average.toFixed(1) }} out of 5 by
                {{ summaryFor(event.id).count }}
                {{ summaryFor(event.id).count === 1 ? 'volunteer' : 'volunteers' }}
              </template>
              <template v-else>no ratings yet</template>
            </span>
          </p>

          <p v-if="bookingsForEvent(event.id).length === 0" class="ag-hint mb-0">
            No registrations through the site yet.
          </p>

          <div v-else class="ag-tablewrap ag-tablewrap--scroll">
            <table class="ag-table">
              <caption class="visually-hidden">Registrations for {{ event.title }}</caption>
              <thead>
                <tr>
                  <th scope="col">Reference</th>
                  <th scope="col">Name</th>
                  <th scope="col">Contact</th>
                  <th scope="col">People</th>
                  <th scope="col">Access needs</th>
                  <th scope="col">Notes</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="b in bookingsForEvent(event.id)" :key="b.reference">
                  <td class="ag-mono">{{ b.reference }}</td>
                  <td class="ag-strong">{{ b.fullName }}</td>
                  <td>
                    {{ b.email }}
                    <span class="ag-mono ag-hint d-block">{{ b.mobile }}</span>
                  </td>
                  <td class="ag-mono">{{ b.partySize }}</td>
                  <td>{{ accessLabels[b.accessNeeds] }}</td>
                  <td class="ag-hint">{{ b.notes || '–' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
