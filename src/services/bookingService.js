import { today, validateStay } from '@/utils/dates'
import { calculatePrice } from '@/utils/pricing'
import { formatPKR } from '@/utils/format'
import { latency, read, uid, write } from './db'
import { getRoomByIdSync, guestsFit, nightlyRate, unitsAvailable } from './roomService'
import { getSettingsSync } from './settingsService'
import { logActivity, notify } from './notificationService'
import { upsertCustomer } from './customerService'

export const BOOKING_STATUS = {
  pending: { label: 'Pending' },
  confirmed: { label: 'Confirmed' },
  'checked-in': { label: 'Checked in' },
  'checked-out': { label: 'Checked out' },
  'cancellation-requested': { label: 'Cancel requested' },
  cancelled: { label: 'Cancelled' },
}

export const PAYMENT_METHODS = {
  'pay-at-property': 'Pay at property',
  'online-demo': 'Online payment (demo)',
}

export const PAYMENT_STATUS = {
  unpaid: 'Due at property',
  paid: 'Paid (demo)',
  refunded: 'Refunded (demo)',
}

export const BOOKING_SOURCES = ['Website', 'Phone', 'Walk-in', 'WhatsApp', 'Booking.com']

/** Allowed status transitions — mirrors what a backend state machine would enforce. */
const TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['checked-in', 'cancelled', 'pending'],
  'checked-in': ['checked-out'],
  'checked-out': [],
  'cancellation-requested': ['cancelled', 'confirmed'],
  cancelled: [],
}

export function canTransition(from, to) {
  return TRANSITIONS[from]?.includes(to)
}

function generateReference() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const existing = new Set(read('bookings').map((b) => b.reference))
  let ref
  do {
    ref = 'MH-' + Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
  } while (existing.has(ref))
  return ref
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export class BookingError extends Error {}

/**
 * Creates a booking after re-validating everything server-style:
 * dates, guest details, capacity and live inventory (no overlapping over-booking).
 */
export async function createBooking(input, { actor = 'Guest', origin = 'customer' } = {}) {
  await latency(900)
  const { roomId, checkIn, checkOut, adults = 1, children = 0, rooms = 1, guest = {}, paymentMethod = 'pay-at-property' } = input

  const dateError = validateStay(checkIn, checkOut)
  if (dateError) throw new BookingError(dateError)
  if (!guest.name?.trim() || !guest.email?.trim() || !guest.phone?.trim()) throw new BookingError('Guest name, email and phone are required.')
  if (!EMAIL_RE.test(guest.email)) throw new BookingError('Please enter a valid email address.')

  const room = getRoomByIdSync(roomId)
  if (!room || !room.active) throw new BookingError('This room type is no longer available.')
  if (!guestsFit(room, { adults, children, rooms })) throw new BookingError(`${room.name} cannot accommodate ${adults + children} guests in ${rooms} room(s).`)
  if (unitsAvailable(room, checkIn, checkOut) < rooms) {
    throw new BookingError(`Sorry — ${room.name} was just booked for these dates. Please choose another room or dates.`)
  }

  const settings = getSettingsSync()
  const { rate, pkg } = nightlyRate(room, input.packageSlug)
  const isStaff = origin === 'staff'
  const status = input.status || (settings.autoConfirmOnline || isStaff ? 'confirmed' : 'pending')

  const booking = {
    id: uid('bk'),
    reference: generateReference(),
    roomId,
    roomName: room.name,
    packageName: pkg?.name || null,
    guest: { name: guest.name.trim(), email: guest.email.trim().toLowerCase(), phone: guest.phone.trim() },
    checkIn,
    checkOut,
    adults: Number(adults),
    children: Number(children),
    rooms: Number(rooms),
    pricing: calculatePrice({ rate, checkIn, checkOut, rooms }, settings),
    status,
    paymentMethod,
    paymentStatus: paymentMethod === 'online-demo' ? 'paid' : 'unpaid',
    source: input.source || 'Website',
    specialRequests: input.specialRequests?.trim() || '',
    createdAt: new Date().toISOString(),
    origin, // 'seed' | 'customer' | 'staff' — distinguishes seeded data from demo-created bookings
    createdBy: actor,
  }

  write('bookings', [booking, ...read('bookings')])
  upsertCustomer(booking.guest)

  // Simulated automation — nothing leaves the browser.
  if (settings.sendGuestEmails) {
    notify({
      audience: booking.guest.email,
      type: 'booking',
      title: status === 'confirmed' ? 'Booking confirmed' : 'Booking received',
      message: `${booking.reference} · ${room.name}, ${booking.pricing.nights} night(s). Confirmation email sent (simulated).`,
      channel: 'Email (simulated)',
    })
  }
  if (settings.notifyReception) {
    notify({
      audience: 'staff',
      type: 'booking',
      title: isStaff ? 'Manual booking created' : 'New website booking',
      message: `${booking.guest.name} · ${room.name} · ${booking.reference} · ${formatPKR(booking.pricing.total)}`,
    })
  }
  logActivity(actor, `Created booking ${booking.reference} for ${booking.guest.name} (${room.name})`)
  if (settings.sendGuestEmails) logActivity('System', `Sent confirmation email (simulated) to ${booking.guest.email}`)

  return booking
}

export async function getBookings({ status, search, roomId } = {}) {
  await latency()
  let list = read('bookings')
  if (status && status !== 'all') list = list.filter((b) => b.status === status)
  if (roomId && roomId !== 'all') list = list.filter((b) => b.roomId === roomId)
  if (search) {
    const q = search.trim().toLowerCase()
    list = list.filter(
      (b) =>
        b.reference.toLowerCase().includes(q) ||
        b.guest.name.toLowerCase().includes(q) ||
        b.guest.email.toLowerCase().includes(q) ||
        b.guest.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '')),
    )
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getBookingsSync() {
  return read('bookings')
}

export async function getBookingByReference(reference) {
  await latency(250)
  return read('bookings').find((b) => b.reference.toLowerCase() === String(reference).toLowerCase()) || null
}

export async function getBookingsForEmail(email) {
  await latency()
  return read('bookings')
    .filter((b) => b.guest.email === email?.toLowerCase())
    .sort((a, b) => b.checkIn.localeCompare(a.checkIn))
}

function patchBooking(id, patch) {
  let updated
  write(
    'bookings',
    read('bookings').map((b) => {
      if (b.id !== id) return b
      updated = { ...b, ...patch, updatedAt: new Date().toISOString() }
      return updated
    }),
  )
  return updated
}

export async function updateBookingStatus(id, status, actor = 'Staff') {
  await latency(400)
  const booking = read('bookings').find((b) => b.id === id)
  if (!booking) throw new BookingError('Booking not found.')
  if (!canTransition(booking.status, status)) {
    throw new BookingError(`Cannot change a ${BOOKING_STATUS[booking.status].label.toLowerCase()} booking to ${BOOKING_STATUS[status].label.toLowerCase()}.`)
  }
  if (status === 'confirmed' && booking.status !== 'cancellation-requested') {
    // Re-confirming needs inventory (another booking may have taken the slot).
    const room = getRoomByIdSync(booking.roomId)
    if (unitsAvailable(room, booking.checkIn, booking.checkOut, { excludeBookingId: id }) < booking.rooms) {
      throw new BookingError('No inventory left for these dates — cannot confirm.')
    }
  }
  if (status === 'checked-in' && booking.checkIn > today()) {
    throw new BookingError(`Check-in opens on ${booking.checkIn}.`)
  }

  const patch = { status }
  if (status === 'cancelled' && booking.paymentStatus === 'paid') patch.paymentStatus = 'refunded'
  if (status === 'checked-out') patch.paymentStatus = booking.paymentStatus === 'unpaid' ? 'paid' : booking.paymentStatus
  if (status === 'checked-in') patch.checkedInAt = new Date().toISOString()
  if (status === 'checked-out') patch.checkedOutAt = new Date().toISOString()
  const updated = patchBooking(id, patch)

  const label = BOOKING_STATUS[status].label
  logActivity(actor, `${label}: ${booking.reference} · ${booking.guest.name}`)
  const guestMessages = {
    confirmed: ['Booking confirmed', `Great news — ${booking.reference} is confirmed. See you in Murree!`],
    cancelled: ['Booking cancelled', `${booking.reference} has been cancelled.${patch.paymentStatus === 'refunded' ? ' A refund (demo) has been issued.' : ''}`],
    'checked-in': ['Welcome to Murree Hills', `You're checked in to the ${booking.roomName}. Wi-Fi: MurreeHills-Guest.`],
    'checked-out': ['Thank you for staying', 'We hope you enjoyed your stay. Safe travels down the mountain!'],
  }
  if (guestMessages[status]) {
    const [title, message] = guestMessages[status]
    notify({ audience: booking.guest.email, type: status === 'cancelled' ? 'cancellation' : 'booking', title, message, channel: 'Email (simulated)' })
  }
  if (status === 'cancelled') {
    notify({ audience: 'staff', type: 'cancellation', title: 'Booking cancelled', message: `${booking.reference} · ${booking.guest.name} · ${booking.roomName}` })
  }
  return updated
}

/** Customer self-service: asks the front desk to cancel (demo). */
export async function requestCancellation(id, user) {
  await latency(500)
  const booking = read('bookings').find((b) => b.id === id)
  if (!booking || booking.guest.email !== user.email) throw new BookingError('Booking not found.')
  if (!['pending', 'confirmed'].includes(booking.status)) throw new BookingError('This booking can no longer be cancelled online.')
  const updated = patchBooking(id, { status: 'cancellation-requested', cancellationRequestedAt: new Date().toISOString() })
  notify({ audience: 'staff', type: 'cancellation', title: 'Cancellation requested', message: `${user.name} requested to cancel ${booking.reference} (${booking.roomName}).` })
  notify({ audience: user.email, type: 'cancellation', title: 'Cancellation request received', message: `We've received your request for ${booking.reference}. Our team will confirm shortly.`, channel: 'Email (simulated)' })
  logActivity(user.name, `Requested cancellation for ${booking.reference}`)
  return updated
}

export async function updateBookingNotes(id, notes, actor) {
  await latency(250)
  logActivity(actor, `Added internal note to booking`)
  return patchBooking(id, { internalNotes: notes })
}
