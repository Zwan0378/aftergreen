import { ref } from 'vue'
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, orderBy, query, where } from 'firebase/firestore'
import { db } from '../firebase'

export const events = ref([])
export const eventsLoaded = ref(false)
export const eventsError = ref('')

// Live copy of the Firestore events collection, soonest first
onSnapshot(
  query(collection(db, 'events'), orderBy('date')),
  (snapshot) => {
    events.value = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    eventsLoaded.value = true
  },
  () => {
    eventsError.value = 'Could not load events from the database.'
  },
)

export function addEvent(event) {
  return addDoc(collection(db, 'events'), event)
}

// Delete the event together with its bookings and ratings
export async function removeEvent(eventId) {
  const bookings = await getDocs(query(collection(db, 'bookings'), where('eventId', '==', eventId)))
  for (const d of bookings.docs) await deleteDoc(d.ref)
  const ratings = await getDocs(query(collection(db, 'ratings'), where('eventId', '==', eventId)))
  for (const d of ratings.docs) await deleteDoc(d.ref)
  await deleteDoc(doc(db, 'events', eventId))
}
