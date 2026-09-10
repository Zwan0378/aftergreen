import { ref, watch } from 'vue'

const KEY = 'aftergreen.ratings'

const saved = localStorage.getItem(KEY)
const ratings = ref(saved ? JSON.parse(saved) : [])

watch(ratings, (value) => {
  localStorage.setItem(KEY, JSON.stringify(value))
}, { deep: true })

// One rating per user per event; rating again replaces the old score
export function rateEvent(eventId, email, score) {
  const others = ratings.value.filter((r) => !(r.eventId === eventId && r.userEmail === email))
  ratings.value = [...others, { eventId, userEmail: email, score }]
}

export function ratingOf(eventId, email) {
  const found = ratings.value.find((r) => r.eventId === eventId && r.userEmail === email)
  return found ? found.score : null
}

export function summaryFor(eventId) {
  const scores = ratings.value.filter((r) => r.eventId === eventId).map((r) => r.score)
  if (scores.length === 0) return { average: null, count: 0 }

  let total = 0
  for (const s of scores) total += s
  return { average: Math.round((total / scores.length) * 10) / 10, count: scores.length }
}
