const ago = (minutes) => new Date(Date.now() - minutes * 60000).toISOString()

/**
 * audience: 'staff' (admin + reception), 'admin', 'receptionist' or a customer email.
 * channel labels make it explicit that messages are simulated — nothing is sent.
 */
export function buildSeedNotifications() {
  return [
    { id: 'nt-01', audience: 'staff', type: 'booking', title: 'New booking received', message: 'Hira Javed booked a Deluxe Mountain View Room (MH-4MJ7RU) for tomorrow.', channel: 'In-app', createdAt: ago(18), read: false },
    { id: 'nt-02', audience: 'receptionist', type: 'checkin', title: "Today's arrivals ready", message: '3 arrivals today: Hamza Qureshi, Fatima Raza and Omar Farooq. Rooms prepared.', channel: 'In-app', createdAt: ago(55), read: false },
    { id: 'nt-03', audience: 'staff', type: 'cancellation', title: 'Cancellation requested', message: 'Omar Farooq requested to cancel MH-3NR8FX (Premium Cottage).', channel: 'In-app', createdAt: ago(130), read: false },
    { id: 'nt-04', audience: 'staff', type: 'inquiry', title: 'New website inquiry', message: 'Corporate retreat inquiry for 18 guests in March via the contact form.', channel: 'Email (simulated)', createdAt: ago(240), read: false },
    { id: 'nt-05', audience: 'admin', type: 'system', title: 'Weekly revenue report', message: 'Revenue is up 12% week-on-week. Villa occupancy at 100% next weekend.', channel: 'Email (simulated)', createdAt: ago(600), read: true },
    { id: 'nt-06', audience: 'customer@murree.demo', type: 'booking', title: 'Booking confirmed', message: 'Your stay MH-8ZP3LD in the Deluxe Mountain View Room is confirmed.', channel: 'Email (simulated)', createdAt: ago(1500), read: false },
    { id: 'nt-07', audience: 'customer@murree.demo', type: 'reminder', title: 'Upcoming stay reminder', message: 'Your Murree getaway is coming up. Check-in from 2:00 pm — chains recommended in snowfall.', channel: 'WhatsApp (simulated)', createdAt: ago(800), read: false },
    { id: 'nt-08', audience: 'receptionist', type: 'reminder', title: 'Pending confirmations', message: '2 bookings are awaiting confirmation (MH-6BL2YS, MH-1QK4NT).', channel: 'In-app', createdAt: ago(90), read: false },
    { id: 'nt-09', audience: 'staff', type: 'checkin', title: 'Guest checked in', message: 'Zainab Hussain checked in to Premium Cottage (MH-9GV6CJ).', channel: 'In-app', createdAt: ago(1440), read: true },
    { id: 'nt-10', audience: 'customer@murree.demo', type: 'system', title: 'Thanks for staying with us', message: 'We hope you enjoyed the Executive Suite. Leave a review and get 10% off your next stay.', channel: 'Email (simulated)', createdAt: ago(5000), read: true },
    { id: 'nt-11', audience: 'admin', type: 'inquiry', title: 'WhatsApp inquiry', message: 'Guest asked about snowfall dates and villa availability in January.', channel: 'WhatsApp (simulated)', createdAt: ago(300), read: false },
  ]
}

export function buildSeedActivity() {
  return [
    { id: 'ac-01', actor: 'Mountain Concierge', action: 'Answered 14 guest questions and started 3 booking journeys', createdAt: ago(30) },
    { id: 'ac-02', actor: 'System', action: 'Sent booking confirmation email (simulated) for MH-4MJ7RU', createdAt: ago(18) },
    { id: 'ac-03', actor: 'Bilal Ahmed', action: 'Checked in Zainab Hussain · MH-9GV6CJ', createdAt: ago(1440) },
    { id: 'ac-04', actor: 'System', action: 'Queued check-in reminder WhatsApp (simulated) for MH-2HD9WX', createdAt: ago(400) },
    { id: 'ac-05', actor: 'Sana Malik', action: 'Updated Luxury Mountain Villa weekend pricing', createdAt: ago(2900) },
    { id: 'ac-06', actor: 'Omar Farooq', action: 'Requested cancellation for MH-3NR8FX', createdAt: ago(130) },
  ]
}
