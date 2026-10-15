import { ref } from 'vue'

const savedBookings = localStorage.getItem('aftergreen.bookings')
const bookings = ref(savedBookings ? JSON.parse(savedBookings) : [])

// Each booking is one place for one signed-in user
export function addBooking(event, user) {
  bookings.value.push({
    eventId: event.id,
    eventTitle: event.title,
    fullName: user.fullName,
    email: user.email,
  })
  localStorage.setItem('aftergreen.bookings', JSON.stringify(bookings.value))
}

export function isBooked(eventId, email) {
  return bookings.value.some((b) => b.eventId === eventId && b.email === email)
}

export function placesTakenFor(eventId) {
  return bookings.value.filter((b) => b.eventId === eventId).length
}

export function allBookings() {
  return bookings.value
}
