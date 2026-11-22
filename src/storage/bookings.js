import { ref } from 'vue'
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

const bookings = ref([])
export const bookingsError = ref('')

// Live copy of the Firestore bookings collection
onSnapshot(
  collection(db, 'bookings'),
  (snapshot) => {
    bookings.value = snapshot.docs.map((d) => d.data())
  },
  () => {
    bookingsError.value = 'Could not load registrations from the database.'
  },
)

// One booking per user per event, so the id is eventId_uid
function bookingRef(eventId, uid) {
  return doc(db, 'bookings', eventId + '_' + uid)
}

// Only ids are saved, so anyone can count places without seeing personal details
export function addBooking(event, user) {
  return setDoc(bookingRef(event.id, user.uid), {
    eventId: event.id,
    eventTitle: event.title,
    uid: user.uid,
  })
}

export function removeBooking(eventId, uid) {
  return deleteDoc(bookingRef(eventId, uid))
}

export function isBooked(eventId, uid) {
  return bookings.value.some((b) => b.eventId === eventId && b.uid === uid)
}

export function placesTakenFor(eventId) {
  return bookings.value.filter((b) => b.eventId === eventId).length
}

export function allBookings() {
  return bookings.value
}
