import { addDays, today } from './dates'

export const LIMITS = { adults: [1, 12], children: [0, 8], rooms: [1, 4] }

const clamp = (n, [min, max], fallback) => {
  const v = Number.parseInt(n, 10)
  return Number.isNaN(v) ? fallback : Math.min(max, Math.max(min, v))
}

export function defaultSearch() {
  const checkIn = addDays(today(), 7)
  return { checkIn, checkOut: addDays(checkIn, 2), adults: 2, children: 0, rooms: 1 }
}

/** Reads a booking search from URL params (shareable, refresh-safe). */
export function parseSearch(params) {
  const d = defaultSearch()
  return {
    checkIn: params.get('checkIn') || d.checkIn,
    checkOut: params.get('checkOut') || d.checkOut,
    adults: clamp(params.get('adults'), LIMITS.adults, d.adults),
    children: clamp(params.get('children'), LIMITS.children, d.children),
    rooms: clamp(params.get('rooms'), LIMITS.rooms, d.rooms),
  }
}

export function searchToQuery(search, extra = {}) {
  const p = new URLSearchParams()
  Object.entries({ ...search, ...extra }).forEach(([k, v]) => v !== undefined && v !== null && v !== '' && p.set(k, String(v)))
  return p.toString()
}
