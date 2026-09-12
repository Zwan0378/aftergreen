import { ref } from 'vue'

const savedBookings = localStorage.getItem('aftergreen.bookings')
const bookings = ref(savedBookings ? JSON.parse(savedBookings) : [])

function saveBookings() {
  localStorage.setItem('aftergreen.bookings', JSON.stringify(bookings.value))
}

export function addBooking(details) {
  const booking = details
  booking.reference = 'AG-' + details.eventId.slice(-3) + '-' + String(Date.now()).slice(-5)
  bookings.value.push(booking)
  saveBookings()
  return booking
}

export function cancelBooking(reference) {
  bookings.value = bookings.value.filter((b) => b.reference !== reference)
  saveBookings()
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
