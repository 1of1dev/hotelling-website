import { addDays, nightsBetween, today } from '@/utils/dates'
import { calculatePrice } from '@/utils/pricing'
import { latency, read, uid, write } from './db'
import { getSettingsSync } from './settingsService'
import { logActivity } from './notificationService'
import { getPackagesSync } from './packageService'

/** Statuses that hold inventory. Checked-out and cancelled stays free the room. */
export const BLOCKING_STATUSES = ['pending', 'confirmed', 'checked-in', 'cancellation-requested']

export function getRoomsSync({ includeInactive = false } = {}) {
  const rooms = read('rooms')
  return includeInactive ? rooms : rooms.filter((r) => r.active)
}

export async function getRooms(opts) {
  await latency()
  return getRoomsSync(opts)
}

export async function getRoomBySlug(slug) {
  await latency(200)
  return read('rooms').find((r) => r.slug === slug) || null
}

export function getRoomByIdSync(id) {
  return read('rooms').find((r) => r.id === id) || null
}

/**
 * Units of a room type still free for every night of [checkIn, checkOut).
 * Uses the busiest night in the range, so partial overlaps are handled correctly.
 */
export function unitsAvailable(room, checkIn, checkOut, { excludeBookingId } = {}) {
  const bookings = read('bookings').filter(
    (b) => b.roomId === room.id && b.id !== excludeBookingId && BLOCKING_STATUSES.includes(b.status),
  )
  let maxUsed = 0
  const nights = nightsBetween(checkIn, checkOut)
  for (let i = 0; i < nights; i++) {
    const night = addDays(checkIn, i)
    const used = bookings
      .filter((b) => b.checkIn <= night && night < b.checkOut)
      .reduce((sum, b) => sum + (b.rooms || 1), 0)
    maxUsed = Math.max(maxUsed, used)
  }
  return Math.max(0, room.inventory - maxUsed)
}

export function guestsFit(room, { adults = 1, children = 0, rooms = 1 }) {
  return adults <= room.capacity.adults * rooms && adults + children <= room.capacity.maxGuests * rooms
}

/**
 * Nightly rate for a room, applying a package's bundled per-night price when the
 * package is built around this room type.
 */
export function nightlyRate(room, packageSlug) {
  const pkg = packageSlug ? getPackagesSync().find((p) => p.slug === packageSlug && p.roomSlug === room.slug) : null
  return pkg ? { rate: Math.round(pkg.price / pkg.nights), pkg } : { rate: room.price, pkg: null }
}

/** Step 1 → 2 of the booking flow: availability + pricing for every active room type. */
export async function searchAvailability({ checkIn, checkOut, adults, children, rooms, packageSlug }) {
  await latency(650)
  const settings = getSettingsSync()
  return getRoomsSync().map((room) => {
    const available = unitsAvailable(room, checkIn, checkOut)
    const fits = guestsFit(room, { adults, children, rooms })
    const { rate, pkg } = nightlyRate(room, packageSlug)
    const pricing = calculatePrice({ rate, checkIn, checkOut, rooms }, settings)
    let reason = null
    if (available === 0) reason = 'Sold out for these dates'
    else if (available < rooms) reason = `Only ${available} left — reduce rooms`
    else if (!fits) reason = `Fits up to ${room.capacity.maxGuests * rooms} guests in ${rooms} room${rooms > 1 ? 's' : ''}`
    return { room, available, fits, pricing, packageName: pkg?.name || null, bookable: !reason, reason }
  })
}

/** Inventory snapshot for dashboards: units occupied/free tonight per room type. */
export function inventorySnapshot(date = today()) {
  return getRoomsSync({ includeInactive: true }).map((room) => {
    const free = room.active ? unitsAvailable(room, date, addDays(date, 1)) : 0
    return { room, total: room.inventory, free, occupied: room.inventory - (room.active ? free : room.inventory) }
  })
}

// ---------- Admin: room management ----------

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export async function saveRoom(data, actor = 'Admin') {
  await latency(350)
  const rooms = read('rooms')
  if (data.id) {
    write('rooms', rooms.map((r) => (r.id === data.id ? { ...r, ...data } : r)))
    logActivity(actor, `Updated room category “${data.name}”`)
    return data
  }
  const room = {
    rating: 5,
    reviews: 0,
    highlights: [],
    images: [],
    active: true,
    ...data,
    id: uid('rm'),
    slug: `${slugify(data.name)}-${Math.random().toString(36).slice(2, 5)}`,
  }
  write('rooms', [...rooms, room])
  logActivity(actor, `Added room category “${room.name}”`)
  return room
}

export async function toggleRoomActive(id, actor = 'Admin') {
  await latency(200)
  const rooms = read('rooms').map((r) => (r.id === id ? { ...r, active: !r.active } : r))
  write('rooms', rooms)
  const room = rooms.find((r) => r.id === id)
  logActivity(actor, `${room.active ? 'Opened' : 'Closed'} “${room.name}” for booking`)
  return room
}
