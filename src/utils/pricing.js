import { nightsBetween } from './dates'

export const DEFAULT_PRICING = { taxRate: 0.16, serviceRate: 0.05 }

/**
 * Pure pricing function shared by the booking flow, dashboards and seed data.
 * Keep it pure so a backend can replicate the exact same calculation.
 */
export function calculatePrice({ rate, checkIn, checkOut, rooms = 1 }, { taxRate, serviceRate } = DEFAULT_PRICING) {
  const nights = nightsBetween(checkIn, checkOut)
  const subtotal = rate * nights * rooms
  const serviceFee = Math.round(subtotal * serviceRate)
  const taxes = Math.round((subtotal + serviceFee) * taxRate)
  return {
    rate,
    nights,
    rooms,
    subtotal,
    serviceFee,
    taxes,
    total: subtotal + serviceFee + taxes,
    taxRate,
    serviceRate,
  }
}
