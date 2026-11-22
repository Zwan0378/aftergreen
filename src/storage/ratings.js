import { ref } from 'vue'
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

const ratings = ref([])
export const ratingsError = ref('')

// Live copy of the Firestore ratings collection
onSnapshot(
  collection(db, 'ratings'),
  (snapshot) => {
    ratings.value = snapshot.docs.map((d) => d.data())
  },
  () => {
    ratingsError.value = 'Could not load ratings from the database.'
  },
)

// One rating per user per event, rating again replaces the old score
export function rateEvent(eventId, uid, score) {
  return setDoc(doc(db, 'ratings', eventId + '_' + uid), {
    eventId: eventId,
    uid: uid,
    score: score,
  })
}

export function ratingOf(eventId, uid) {
  const found = ratings.value.find((r) => r.eventId === eventId && r.uid === uid)
  if (found === undefined) return null
  return found.score
}

export function summaryFor(eventId) {
  let total = 0
  let count = 0
  for (const r of ratings.value) {
    if (r.eventId === eventId) {
      total += r.score
      count += 1
    }
  }
  if (count === 0) return { average: null, count: 0 }
  return { average: total / count, count: count }
}
