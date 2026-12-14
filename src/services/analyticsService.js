import { ANALYTICS_HISTORY } from '@/data/siteContent'
import { addDays, formatDateShort, today } from '@/utils/dates'
import { latency, read } from './db'
import { BLOCKING_STATUSES, inventorySnapshot } from './roomService'

const live = (b) => b.status !== 'cancelled'

/** KPI cards + chart series for the admin overview. */
export async function getOverview() {
  await latency(450)
  const bookings = read('bookings')
  const t = today()
  const snapshot = inventorySnapshot(t)
  const totalUnits = snapshot.filter((s) => s.room.active).reduce((s, x) => s + x.total, 0)
  const occupiedUnits = snapshot.reduce((s, x) => s + x.occupied, 0)

  // Next 14 days occupancy forecast from real (demo) bookings
  const forecast = Array.from({ length: 14 }, (_, i) => {
    const day = addDays(t, i)
    const used = bookings
      .filter((b) => BLOCKING_STATUSES.includes(b.status) && b.checkIn <= day && day < b.checkOut)
      .reduce((s, b) => s + b.rooms, 0)
    return {
      day: formatDateShort(day),
      occupancy: Math.min(100, Math.round((used / Math.max(totalUnits, 1)) * 100)),
    }
  })

  return {
    totalBookings: bookings.filter(live).length,
    checkInsToday: bookings.filter((b) => b.checkIn === t && ['confirmed', 'pending'].includes(b.status)).length,
    checkOutsToday: bookings.filter((b) => b.checkOut === t && b.status === 'checked-in').length,
    revenue: bookings.filter(live).reduce((s, b) => s + b.pricing.total, 0),
    occupancyRate: Math.round((occupiedUnits / Math.max(totalUnits, 1)) * 100),
    occupiedUnits,
    totalUnits,
    pending: bookings.filter((b) => b.status === 'pending' || b.status === 'cancellation-requested').length,
    inHouse: bookings.filter((b) => b.status === 'checked-in').length,
    monthly: ANALYTICS_HISTORY,
    sources: sourceDistribution(bookings),
    forecast,
    roomPopularity: roomPopularity(bookings),
    recent: [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
  }
}

function sourceDistribution(bookings) {
  // Historical baseline (sample) + live demo bookings so new bookings visibly move the chart
  const base = { Website: 48, 'Booking.com': 22, Phone: 14, WhatsApp: 9, 'Walk-in': 7 }
  bookings.forEach((b) => {
    base[b.source] = (base[b.source] || 0) + 1
  })
  return Object.entries(base).map(([name, value]) => ({ name, value }))
}

function roomPopularity(bookings) {
  const rooms = read('rooms')
  const baseline = { 'rm-deluxe': 312, 'rm-executive': 204, 'rm-family': 176, 'rm-cottage': 121, 'rm-villa': 64 }
  return rooms.map((r) => {
    const mine = bookings.filter((b) => b.roomId === r.id && live(b))
    return {
      name: r.name.replace('Luxury ', '').replace(' Mountain View', ''),
      bookings: (baseline[r.id] || 0) + mine.length,
      revenue: mine.reduce((s, b) => s + b.pricing.total, 0),
    }
  })
}

export async function getCustomerStats() {
  await latency(200)
  const customers = read('customers')
  const bookings = read('bookings').filter(live)
  const byEmail = {}
  bookings.forEach((b) => (byEmail[b.guest.email] = (byEmail[b.guest.email] || 0) + 1))
  const repeat = Object.values(byEmail).filter((n) => n > 1).length
  const cities = {}
  customers.forEach((c) => (cities[c.city] = (cities[c.city] || 0) + 1))
  const avgStay = bookings.length ? bookings.reduce((s, b) => s + b.pricing.nights, 0) / bookings.length : 0
  const avgValue = bookings.length ? bookings.reduce((s, b) => s + b.pricing.total, 0) / bookings.length : 0
  return {
    total: customers.length,
    repeatRate: customers.length ? Math.round((repeat / customers.length) * 100) : 0,
    avgStay: avgStay.toFixed(1),
    avgValue,
    cities: Object.entries(cities)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value),
  }
}
