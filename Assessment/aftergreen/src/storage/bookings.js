import { ref, watch } from 'vue'

const KEY = 'aftergreen.bookings'

const saved = localStorage.getItem(KEY)
export const bookings = ref(saved ? JSON.parse(saved) : [])

watch(bookings, (value) => {
  localStorage.setItem(KEY, JSON.stringify(value))
}, { deep: true })

export function addBooking(details) {
  const reference = 'AG-' + details.eventId.slice(-3) + '-' + (bookings.value.length + 1)
  const booking = { ...details, reference }
  bookings.value = [...bookings.value, booking]
  return booking
}

export function cancelBooking(reference) {
  bookings.value = bookings.value.filter((b) => b.reference !== reference)
}

export function bookingsFor(email) {
  return bookings.value.filter((b) => b.userEmail === email)
}

export function bookingsForEvent(eventId) {
  return bookings.value.filter((b) => b.eventId === eventId)
}

export function placesTakenFor(eventId) {
  let total = 0
  for (const b of bookingsForEvent(eventId)) total += b.partySize
  return total
}
