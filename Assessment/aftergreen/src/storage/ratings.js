import { ref } from 'vue'

const savedRatings = localStorage.getItem('aftergreen.ratings')
const ratings = ref(savedRatings ? JSON.parse(savedRatings) : [])

function saveRatings() {
  localStorage.setItem('aftergreen.ratings', JSON.stringify(ratings.value))
}

function findRating(eventId, email) {
  for (const r of ratings.value) {
    if (r.eventId === eventId && r.userEmail === email) return r
  }
  return null
}

// One rating per user per event; rating again replaces the old score
export function rateEvent(eventId, email, score) {
  const existing = findRating(eventId, email)
  if (existing !== null) {
    existing.score = score
  } else {
    ratings.value.push({ eventId: eventId, userEmail: email, score: score })
  }
  saveRatings()
}

export function ratingOf(eventId, email) {
  const found = findRating(eventId, email)
  if (found === null) return null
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
