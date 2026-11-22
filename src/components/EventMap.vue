<script setup>
import { onMounted, ref, watch } from 'vue'
import { MapLibreMap, Marker, Popup, LngLatBounds, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { findPlace } from '../geocode'

// Vite needs to be told where the map worker file is
setWorkerUrl(workerUrl)

const props = defineProps({
  events: { type: Array, required: true },
})

// Free OSRM service that finds driving routes on OpenStreetMap roads
const ROUTE_URL = 'https://router.project-osrm.org/route/v1/driving/'

// Remember the last start address on this device
const startText = ref(localStorage.getItem('aftergreen.start') || '')
const eventId = ref('')
const trip = ref('')
const mapError = ref('')

let map = null
let startMarker = null
let markers = []

onMounted(() => {
  // Free vector map from OpenFreeMap, no API key needed
  map = new MapLibreMap({
    container: 'event-map',
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: [144.935, -37.8],
    zoom: 12,
  })
  drawMarkers()
})

// Redraw the markers when a coordinator adds an event
watch(() => props.events, drawMarkers)

function drawMarkers() {
  for (const marker of markers) marker.remove()
  markers = props.events.map((event) => {
    // Popup with a link that jumps down to this event's card
    const box = document.createElement('div')
    box.innerHTML = `<p class="mb-2"></p>
      <a class="btn btn-outline-success btn-sm" href="#${event.id}">Go to event</a>
      <button type="button" class="btn btn-success btn-sm ms-1">Directions</button>`
    // textContent shows the title as plain text, so HTML in it cannot run
    box.querySelector('p').textContent = event.title + ', ' + event.location
    // Directions picks this event in the form above the map
    box.querySelector('button').onclick = () => {
      eventId.value = event.id
      document.getElementById('map-start').focus()
    }
    const popup = new Popup().setDOMContent(box)
    return new Marker({ color: '#2f6b3f' }).setLngLat([event.lng, event.lat]).setPopup(popup).addTo(map)
  })

  // Zoom the map so every event is in view
  if (props.events.length > 0) {
    const bounds = new LngLatBounds()
    for (const event of props.events) bounds.extend([event.lng, event.lat])
    map.fitBounds(bounds, { padding: 60, maxZoom: 13 })
  }
}

async function getDirections() {
  trip.value = ''
  mapError.value = ''
  const event = props.events.find((e) => e.id === eventId.value)

  try {
    const start = await findPlace(startText.value)
    if (start === null) {
      mapError.value = 'No place found. Try a suburb name such as Carlton.'
      return
    }
    localStorage.setItem('aftergreen.start', startText.value)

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
  <section class="card p-3 mb-4">
    <h2 class="h4 mb-3">Directions to a planting day</h2>

    <form class="row g-3 align-items-end mb-3" @submit.prevent="getDirections">
      <div class="col-md-5">
        <label class="form-label" for="map-start">Your suburb or address</label>
        <input id="map-start" v-model="startText" type="text" class="form-control" required />
      </div>
      <div class="col-md-4">
        <label class="form-label" for="map-event">Planting event</label>
        <select id="map-event" v-model="eventId" class="form-select" required>
          <option value="" disabled>Choose an event</option>
          <option v-for="event in events" :key="event.id" :value="event.id">{{ event.title }}</option>
        </select>
      </div>
      <div class="col-md-3">
        <button type="submit" class="btn btn-success w-100">Get directions</button>
      </div>
    </form>

    <p v-if="trip" class="fw-semibold" role="status">{{ trip }}</p>
    <div v-if="mapError" class="alert alert-danger mb-3" role="alert">{{ mapError }}</div>
    <div id="event-map" class="border rounded" style="height: 380px"></div>
  </section>
</template>
