import { latency, read, uid, write } from './db'

/** Adds a guest to the customer directory if new (called when bookings are made). */
export function upsertCustomer({ name, email, phone, city }) {
  const customers = read('customers')
  const existing = customers.find((c) => c.email === email)
  if (existing) return existing
  const customer = { id: uid('cus'), name, email, phone, city: city || '—', joined: new Date().toISOString().slice(0, 10), vip: false, origin: 'demo' }
  write('customers', [...customers, customer])
  return customer
}

/** Customers with booking aggregates — what a /api/customers endpoint would return. */
export async function getCustomers(search = '') {
  await latency()
  const bookings = read('bookings')
  const q = search.trim().toLowerCase()
  return read('customers')
    .filter((c) => !q || c.name.toLowerCase().includes(q) || c.email.includes(q) || c.phone.includes(q))
    .map((c) => {
      const mine = bookings.filter((b) => b.guest.email === c.email)
      const spend = mine.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.pricing.total, 0)
      const last = mine.map((b) => b.checkIn).sort().at(-1) || null
      return { ...c, bookings: mine.sort((a, b) => b.checkIn.localeCompare(a.checkIn)), bookingCount: mine.length, spend, lastStay: last }
    })
    .sort((a, b) => b.spend - a.spend)
}
