import { ref } from 'vue'
import { addDoc, collection, onSnapshot, orderBy, query } from 'firebase/firestore'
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
