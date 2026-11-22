# AfterGreen

A web app about Melbourne's urban tree canopy. Residents can check how much of their suburb's canopy is expected to remain by 2056, explore the city's trees, and sign up for community tree-planting events. Coordinators run the events from their own dashboard.

---

## Features

- **Canopy Check** — pick a suburb to see its canopy outlook to 2056, with a chart across suburbs
- **Tree Explorer** — search, sort and page through City of Melbourne tree data, and export the filtered rows as CSV or PDF
- **Planting Events** — browse upcoming events, see each location on a map with a driving route, register or cancel, and rate events with stars
- **Accounts** — register, log in and reset your password with Firebase Auth; new accounts are volunteers
- **Coordinator dashboard** — create and delete events (addresses are geocoded automatically), view registrations in a table and chart, email all volunteers of an event with a calendar invite attached, and see site totals
- **Role-based access** — coordinator pages are guarded in the router and in Firestore security rules
- **Public REST API** — `GET /events` and `GET /events/{id}` served by Cloud Functions for other apps

---

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | Vue 3, Vue Router, Vite, Bootstrap 5 |
| Charts and export | Chart.js (vue-chartjs), jsPDF + jspdf-autotable |
| Maps | MapLibre GL with OpenFreeMap tiles, OSRM routing, Nominatim geocoding |
| Backend | Firebase Auth, Cloud Firestore, Cloud Functions (Node.js) |
| Email | EmailJS |
| Data | City of Melbourne open data, bundled as JSON in `public/data/` |

---

## Project Structure

```
src/
├── pages/            # Canopy Check, Tree Explorer, Events, Login, Register, Coordinator, error pages
├── components/       # Nav, footer, data table, event card, map, charts, star rating
├── storage/          # Firestore access for users, events, bookings and ratings
├── router/           # Routes, page titles and the coordinator route guard
├── helpers/          # Form validators
├── firebase.js       # Firebase app setup
├── email.js          # EmailJS sending with a calendar (.ics) attachment
└── geocode.js        # Address search for new events
functions/            # Cloud Functions: site totals and the public events API
public/data/          # Suburb canopy and tree datasets
firestore.rules       # Firestore security rules
```

---

## Getting Started

Requires Node.js and a Firebase project with Authentication (email/password), Firestore and Cloud Functions enabled.

```bash
npm install
npm run dev
```

Create a `.env.local` file in the project root with your own values:

| Variable | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase web app config |
| `VITE_FIREBASE_PROJECT_ID` | Firebase web app config |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase web app config |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase web app config |
| `VITE_FIREBASE_APP_ID` | Firebase web app config |
| `VITE_FUNCTIONS_URL` | Base URL of your deployed Cloud Functions |
| `VITE_EMAILJS_PUBLIC_KEY` | EmailJS public key |
| `VITE_EMAILJS_SERVICE_ID` | EmailJS service ID |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS template ID |

Deploy the security rules and Cloud Functions with the Firebase CLI:

```bash
firebase deploy --only firestore:rules,functions
```

New accounts are always created as volunteers. To make a coordinator, change that user's `role` field to `coordinator` in the Firestore `users` collection.
