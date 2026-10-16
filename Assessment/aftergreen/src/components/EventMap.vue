<script setup>
import { onMounted, ref } from 'vue'
import { MapLibreMap, Marker, Popup, LngLatBounds, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'

// Vite needs to be told where the map worker file is
setWorkerUrl(workerUrl)

const props = defineProps({
  events: { type: Array, required: true },
})

// Free OpenStreetMap services: Nominatim finds places, OSRM finds routes
const SEARCH_URL =
  'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=au&viewbox=144.5,-38.2,145.5,-37.5&q='
const ROUTE_URL = 'https://router.project-osrm.org/route/v1/driving/'

const startText = ref('')
const eventId = ref('')
const trip = ref('')
const mapError = ref('')

let map = null
let startMarker = null

onMounted(() => {
  // Free vector map from OpenFreeMap, no API key needed
  map = new MapLibreMap({
    container: 'event-map',
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: [144.935, -37.8],
    zoom: 12,
  })

  for (const event of props.events) {
    // Popup with a link that jumps down to this event's card
    const popup = new Popup().setHTML(`
      <p class="mb-2">${event.title}, ${event.location}</p>
      <a class="ag-btn ag-btn--ghost ag-btn--sm" href="#${event.id}">Go to event</a>
      <button type="button" class="ag-btn ag-btn--sm ms-1">Directions</button>
    `)
    // Directions picks this event in the form above the map
    popup.on('open', () => {
      popup.getElement().querySelector('button.ag-btn').onclick = () => {
        eventId.value = event.id
        document.getElementById('map-start').focus()
      }
    })
    new Marker({ color: '#2f6b3f' }).setLngLat([event.lng, event.lat]).setPopup(popup).addTo(map)
  }
})

async function getDirections() {
  trip.value = ''
  mapError.value = ''
  const event = props.events.find((e) => e.id === eventId.value)

  try {
    const placeResponse = await fetch(SEARCH_URL + encodeURIComponent(startText.value))
    const places = await placeResponse.json()
    if (places.length === 0) {
      mapError.value = 'No place found. Try a suburb name such as Carlton.'
      return
    }
    const start = [Number(places[0].lon), Number(places[0].lat)]

    const url = `${ROUTE_URL}${start[0]},${start[1]};${event.lng},${event.lat}?overview=full&geometries=geojson`
    const routeResponse = await fetch(url)
    const data = await routeResponse.json()
    const route = data.routes[0]

    if (startMarker) startMarker.remove()
    startMarker = new Marker({ color: '#9c4a28' }).setLngLat(start).addTo(map)

    // Draw the route line, or replace the one from the last search
    if (map.getSource('route')) {
      map.getSource('route').setData(route.geometry)
    } else {
      map.addSource('route', { type: 'geojson', data: route.geometry })
      map.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        paint: { 'line-color': '#9c4a28', 'line-width': 5 },
      })
    }
    map.fitBounds(new LngLatBounds().extend(start).extend([event.lng, event.lat]), { padding: 60 })

    trip.value = `${(route.distance / 1000).toFixed(1)} km by car, about ${Math.round(route.duration / 60)} min`
  } catch {
    mapError.value = 'Could not get directions. Please try again.'
  }
}
</script>

<template>
  <section class="ag-card mb-4">
    <h2 class="ag-h3 mb-3">Directions to a planting day</h2>

    <form class="row g-3 align-items-end mb-3" @submit.prevent="getDirections">
      <div class="col-md-5 ag-field">
        <label for="map-start">Your suburb or address</label>
        <input id="map-start" v-model="startText" type="text" class="ag-control" required />
      </div>
      <div class="col-md-4 ag-field">
        <label for="map-event">Planting event</label>
        <select id="map-event" v-model="eventId" class="ag-control" required>
          <option value="" disabled>Choose an event</option>
          <option v-for="event in events" :key="event.id" :value="event.id">{{ event.title }}</option>
        </select>
      </div>
      <div class="col-md-3">
        <button type="submit" class="ag-btn w-100">Get directions</button>
      </div>
    </form>

    <p v-if="trip" class="ag-strong" role="status">{{ trip }}</p>
    <div v-if="mapError" class="ag-alert mb-3" role="alert">{{ mapError }}</div>
    <div id="event-map" class="ag-map"></div>
  </section>
</template>
