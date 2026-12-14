import { addDays, today } from '@/utils/dates'
import { calculatePrice } from '@/utils/pricing'
import { mockRooms } from './mockRooms'
import { mockCustomers } from './mockCustomers'

// [ref, customerId, roomId, checkInOffset, nights, adults, children, status, source, payment, paymentStatus, rooms?]
const SEED = [
  ['MH-4K7Q2A', 'cus-01', 'rm-executive', -40, 3, 2, 0, 'checked-out', 'Website', 'online-demo', 'paid'],
  ['MH-8ZP3LD', 'cus-01', 'rm-deluxe', 12, 2, 2, 0, 'confirmed', 'Website', 'pay-at-property', 'unpaid'],
  ['MH-2HD9WX', 'cus-02', 'rm-deluxe', 0, 2, 2, 1, 'confirmed', 'Phone', 'pay-at-property', 'unpaid'],
  ['MH-7TR5KM', 'cus-03', 'rm-villa', 0, 3, 5, 2, 'confirmed', 'Website', 'online-demo', 'paid'],
  ['MH-5FN1QB', 'cus-04', 'rm-family', -2, 2, 2, 2, 'checked-in', 'Walk-in', 'pay-at-property', 'unpaid'],
  ['MH-9GV6CJ', 'cus-05', 'rm-cottage', -1, 3, 3, 1, 'checked-in', 'Booking.com', 'online-demo', 'paid'],
  ['MH-3XW8EP', 'cus-06', 'rm-executive', -3, 3, 2, 0, 'checked-in', 'WhatsApp', 'pay-at-property', 'unpaid'],
  ['MH-6BL2YS', 'cus-07', 'rm-cottage', 3, 2, 2, 0, 'pending', 'Website', 'pay-at-property', 'unpaid'],
  ['MH-1QK4NT', 'cus-08', 'rm-family', 5, 4, 2, 3, 'pending', 'Phone', 'pay-at-property', 'unpaid'],
  ['MH-4MJ7RU', 'cus-09', 'rm-deluxe', 1, 1, 1, 0, 'confirmed', 'Website', 'online-demo', 'paid'],
  ['MH-8CS3VA', 'cus-10', 'rm-villa', 10, 3, 6, 2, 'confirmed', 'Booking.com', 'online-demo', 'paid'],
  ['MH-2PE9HG', 'cus-03', 'rm-villa', 10, 3, 4, 0, 'confirmed', 'Website', 'pay-at-property', 'unpaid'],
  ['MH-5YA6DZ', 'cus-02', 'rm-executive', -20, 2, 2, 0, 'cancelled', 'Website', 'online-demo', 'refunded'],
  ['MH-7LU1BW', 'cus-06', 'rm-deluxe', -60, 2, 2, 0, 'checked-out', 'Walk-in', 'pay-at-property', 'paid'],
  ['MH-3NR8FX', 'cus-08', 'rm-cottage', 20, 3, 4, 1, 'cancellation-requested', 'Website', 'online-demo', 'paid'],
  ['MH-6DT4KQ', 'cus-05', 'rm-deluxe', -15, 2, 2, 0, 'checked-out', 'WhatsApp', 'pay-at-property', 'paid'],
  ['MH-9WH2MC', 'cus-07', 'rm-executive', -90, 2, 2, 0, 'checked-out', 'Website', 'online-demo', 'paid'],
  ['MH-2RB7TJ', 'cus-09', 'rm-deluxe', -1, 3, 2, 0, 'checked-in', 'Website', 'online-demo', 'paid'],
  ['MH-6KC4WN', 'cus-10', 'rm-deluxe', -2, 4, 4, 1, 'checked-in', 'Booking.com', 'online-demo', 'paid', 2],
  ['MH-8VD1PL', 'cus-04', 'rm-executive', -1, 2, 2, 0, 'checked-in', 'Phone', 'pay-at-property', 'unpaid'],
  ['MH-3FG9QZ', 'cus-07', 'rm-family', -1, 3, 3, 2, 'checked-in', 'Website', 'online-demo', 'paid'],
  ['MH-5CR8GT', 'cus-03', 'rm-deluxe', -1, 2, 4, 0, 'checked-in', 'Phone', 'pay-at-property', 'unpaid', 2],
  ['MH-5HJ2XR', 'cus-08', 'rm-deluxe', 0, 2, 2, 0, 'confirmed', 'WhatsApp', 'pay-at-property', 'unpaid'],
  ['MH-7NM6SB', 'cus-05', 'rm-executive', 2, 3, 2, 1, 'confirmed', 'Website', 'online-demo', 'paid'],
  ['MH-4PQ8DC', 'cus-06', 'rm-family', 3, 2, 4, 2, 'confirmed', 'Phone', 'pay-at-property', 'unpaid'],
  ['MH-9ST3GE', 'cus-09', 'rm-deluxe', 4, 3, 2, 0, 'confirmed', 'Booking.com', 'online-demo', 'paid'],
  ['MH-6WX7JK', 'cus-10', 'rm-deluxe', 6, 2, 2, 0, 'confirmed', 'Website', 'pay-at-property', 'unpaid'],
  ['MH-8YZ4LM', 'cus-04', 'rm-executive', 8, 2, 2, 0, 'confirmed', 'Phone', 'pay-at-property', 'unpaid'],
  ['MH-3AB6NP', 'cus-08', 'rm-deluxe', -5, 3, 2, 0, 'checked-out', 'Website', 'online-demo', 'paid'],
]

const REQUESTS = ['', 'Late check-in around 10 pm', 'Extra pillows please', 'Anniversary — any surprise appreciated', '', 'Need a baby cot', '']

/** Builds seeded bookings relative to the current date so "today" views are always populated. */
export function buildSeedBookings() {
  const base = today()
  return SEED.map(([reference, customerId, roomId, offset, nights, adults, children, status, source, paymentMethod, paymentStatus, rooms = 1], i) => {
    const room = mockRooms.find((r) => r.id === roomId)
    const customer = mockCustomers.find((c) => c.id === customerId)
    const checkIn = addDays(base, offset)
    const checkOut = addDays(checkIn, nights)
    // Booked a few days to weeks before arrival, and never in the future
    const created = new Date(addDays(base, Math.min(offset, 0) - (2 + (i % 5) * 4)) + 'T10:30:00')
    return {
      id: `bk-seed-${i + 1}`,
      reference,
      roomId,
      roomName: room.name,
      guest: { name: customer.name, email: customer.email, phone: customer.phone },
      checkIn,
      checkOut,
      adults,
      children,
      rooms,
      pricing: calculatePrice({ rate: room.price, checkIn, checkOut, rooms }),
      status,
      paymentMethod,
      paymentStatus,
      source,
      specialRequests: REQUESTS[i % REQUESTS.length],
      createdAt: created.toISOString(),
      origin: 'seed',
    }
  })
}
