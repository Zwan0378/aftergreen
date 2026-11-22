// OpenStreetMap Nominatim search, limited to Australia and biased to Melbourne
const SEARCH_URL =
  'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=au&viewbox=144.5,-38.2,145.5,-37.5&q='

// Returns [lng, lat] for a place name, or null when nothing is found
export async function findPlace(text) {
  const response = await fetch(SEARCH_URL + encodeURIComponent(text))
  const places = await response.json()
  if (places.length === 0) return null
  return [Number(places[0].lon), Number(places[0].lat)]
}
