import emailjs from '@emailjs/browser'

// Calendar file for the event, sent as the email attachment
function calendarFile(event) {
  const day = event.date.replaceAll('-', '')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AfterGreen//Events//EN',
    'BEGIN:VEVENT',
    'UID:' + event.id + '@aftergreen',
    'DTSTAMP:' + stamp,
    'DTSTART:' + day + 'T' + event.startTime.replace(':', '') + '00',
    'DTEND:' + day + 'T' + event.endTime.replace(':', '') + '00',
    'SUMMARY:' + event.title,
    'LOCATION:' + event.precinct + ', Melbourne',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return 'data:text/calendar;base64,' + btoa(lines.join('\r\n'))
}

export function sendBookingEmail(event, user, when) {
  return emailjs.send(
    import.meta.env.VITE_EMAILJS_SERVICE_ID,
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
    {
      to_email: user.email,
      to_name: user.fullName,
      event_title: event.title,
      event_when: when,
      event_place: event.precinct,
      calendar: calendarFile(event),
    },
    { publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY },
  )
}
