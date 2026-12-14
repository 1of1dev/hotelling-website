/**
 * Tiny localStorage "database" for the prototype.
 *
 * Every service reads/writes through this module, so swapping to a real backend
 * (Django / FastAPI) means replacing service internals with fetch() calls —
 * the UI only ever talks to services.
 */
import { mockRooms } from '@/data/mockRooms'
import { mockPackages } from '@/data/mockPackages'
import { mockUsers } from '@/data/mockUsers'
import { mockCustomers } from '@/data/mockCustomers'
import { buildSeedBookings } from '@/data/mockBookings'
import { buildSeedNotifications, buildSeedActivity } from '@/data/mockNotifications'
import { DEFAULT_PRICING } from '@/utils/pricing'

const PREFIX = 'murree.'
// Bump when seed data changes so existing browsers reseed automatically.
const SCHEMA_VERSION = '4'
export const DATA_EVENT = 'murree:data-changed'

const DEFAULT_SETTINGS = {
  hotelName: 'Murree Hills Resort',
  email: 'stay@murreehills.demo',
  phone: '+92 51 000 0000',
  checkInTime: '14:00',
  checkOutTime: '12:00',
  taxRate: DEFAULT_PRICING.taxRate,
  serviceRate: DEFAULT_PRICING.serviceRate,
  autoConfirmOnline: true,
  sendGuestEmails: true,
  sendWhatsappReminders: true,
  notifyReception: true,
}

const seeders = {
  rooms: () => mockRooms,
  packages: () => mockPackages,
  users: () => mockUsers,
  customers: () => mockCustomers,
  bookings: buildSeedBookings,
  notifications: buildSeedNotifications,
  activity: buildSeedActivity,
  settings: () => DEFAULT_SETTINGS,
}

function key(collection) {
  return PREFIX + collection
}

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function seedIfNeeded(force = false) {
  const current = localStorage.getItem(key('schema'))
  if (!force && current === SCHEMA_VERSION) return
  Object.entries(seeders).forEach(([collection, seed]) => {
    localStorage.setItem(key(collection), JSON.stringify(seed()))
  })
  localStorage.setItem(key('schema'), SCHEMA_VERSION)
  localStorage.setItem(key('seededAt'), new Date().toISOString())
}

export function read(collection) {
  const fallback = seeders[collection]?.()
  return safeParse(localStorage.getItem(key(collection)), fallback)
}

export function write(collection, value) {
  localStorage.setItem(key(collection), JSON.stringify(value))
  window.dispatchEvent(new CustomEvent(DATA_EVENT, { detail: { collection } }))
}

export function readRaw(name, fallback = null) {
  return safeParse(localStorage.getItem(key(name)), fallback)
}

export function writeRaw(name, value) {
  if (value === null || value === undefined) localStorage.removeItem(key(name))
  else localStorage.setItem(key(name), JSON.stringify(value))
}

/** Restores all demo data to its original seeded state (keeps nothing). */
export function resetDemoData() {
  seedIfNeeded(true)
  window.dispatchEvent(new CustomEvent(DATA_EVENT, { detail: { collection: '*' } }))
}

/** Simulated network latency so loading states are visible like a real API. */
export function latency(ms = 280) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

// Keep tabs in sync: a booking made in one tab updates dashboards in another.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key?.startsWith(PREFIX)) {
      window.dispatchEvent(new CustomEvent(DATA_EVENT, { detail: { collection: e.key.slice(PREFIX.length) } }))
    }
  })
}
