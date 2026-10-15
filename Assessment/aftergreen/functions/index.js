import { onRequest } from 'firebase-functions/https'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

initializeApp()
const db = getFirestore()

// Site totals for the coordinator page, read with admin access on the server
export const siteStats = onRequest({ cors: true }, async (req, res) => {
  const [users, bookings] = await Promise.all([
    db.collection('users').get(),
    db.collection('bookings').count().get(),
  ])

  let coordinators = 0
  for (const doc of users.docs) {
    if (doc.data().role === 'coordinator') coordinators += 1
  }

  res.json({
    users: users.size,
    volunteers: users.size - coordinators,
    coordinators: coordinators,
    registrations: bookings.data().count,
  })
})
