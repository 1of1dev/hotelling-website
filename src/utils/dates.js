// All booking dates are stored as local calendar dates in ISO form: "YYYY-MM-DD".

const pad = (n) => String(n).padStart(2, '0')

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function today() {
  return toISODate(new Date())
}

export function addDays(iso, days) {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0
  const ms = parseISODate(checkOut) - parseISODate(checkIn)
  return Math.round(ms / 86400000)
}

/** Two stays overlap when one starts before the other ends (check-out day is free). */
export function rangesOverlap(aIn, aOut, bIn, bOut) {
  return aIn < bOut && bIn < aOut
}

export function formatDate(iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '—'
  return parseISODate(iso).toLocaleDateString('en-GB', opts)
}

export function formatDateShort(iso) {
  return formatDate(iso, { day: 'numeric', month: 'short' })
}

export function formatDateLong(iso) {
  return formatDate(iso, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatDateTime(isoDateTime) {
  return new Date(isoDateTime).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function monthKey(iso) {
  return iso.slice(0, 7)
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short' })
}

/** Validates a requested stay. Returns an error message or null. */
export function validateStay(checkIn, checkOut, { maxNights = 30 } = {}) {
  if (!checkIn || !checkOut) return 'Please choose both check-in and check-out dates.'
  if (checkIn < today()) return 'Check-in cannot be in the past.'
  if (checkOut <= checkIn) return 'Check-out must be after check-in.'
  if (nightsBetween(checkIn, checkOut) > maxNights) return `Stays are limited to ${maxNights} nights online.`
  return null
}
