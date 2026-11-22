import { onRequest } from 'firebase-functions/https'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

initializeApp()
const db = getFirestore()

// Site totals for the coordinator page, read with admin access on the server
export const siteStats = onRequest({ cors: true }, async (req, res) => {
  try {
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
  } catch {
    res.status(500).send('Could not read the database')
  }
})

// Public REST API for other apps: GET /events and GET /events/{id}
export const api = onRequest({ cors: true }, async (req, res) => {
  // "/events/abc" becomes ["events", "abc"]
  const parts = req.path.split('/').filter((p) => p)

  try {
    if (req.method === 'GET' && parts.length === 1 && parts[0] === 'events') {
      // All planting events, soonest first
      const snapshot = await db.collection('events').orderBy('date').get()
      res.status(200).json(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
    } else if (req.method === 'GET' && parts.length === 2 && parts[0] === 'events') {
      // One event plus how many people have registered
      const doc = await db.collection('events').doc(parts[1]).get()
      if (!doc.exists) {
        res.status(404).send('Event not found')
        return
      }
      const count = await db.collection('bookings').where('eventId', '==', doc.id).count().get()
      res.status(200).json({ id: doc.id, ...doc.data(), registrations: count.data().count })
    } else {
      res.status(404).send('Unknown path')
    }
  } catch {
    res.status(500).send('Could not read the database')
  }
})
