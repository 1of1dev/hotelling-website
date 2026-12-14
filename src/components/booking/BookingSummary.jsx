import { CalendarDays, Moon, ShieldCheck, Users } from 'lucide-react'
import { SmartImage } from '@/components/common/SmartImage'
import { formatDateLong } from '@/utils/dates'
import { formatPKR, pluralize } from '@/utils/format'
import { guestSummary } from './GuestPicker'

export function PriceBreakdown({ pricing, compact }) {
  if (!pricing) return null
  return (
    <dl className={`space-y-2 text-sm ${compact ? '' : 'rounded-2xl bg-sand-50 p-4'}`}>
      <div className="flex justify-between text-ink-600">
        <dt>{formatPKR(pricing.rate)} × {pluralize(pricing.nights, 'night')}{pricing.rooms > 1 ? ` × ${pricing.rooms} rooms` : ''}</dt>
        <dd>{formatPKR(pricing.subtotal)}</dd>
      </div>
      <div className="flex justify-between text-ink-600">
        <dt>Service charge ({Math.round(pricing.serviceRate * 100)}%)</dt>
        <dd>{formatPKR(pricing.serviceFee)}</dd>
      </div>
      <div className="flex justify-between text-ink-600">
        <dt>Taxes ({Math.round(pricing.taxRate * 100)}% GST)</dt>
        <dd>{formatPKR(pricing.taxes)}</dd>
      </div>
      <div className="flex justify-between border-t border-sand-200 pt-3 text-base font-bold text-forest-900">
        <dt>Total</dt>
        <dd>{formatPKR(pricing.total)}</dd>
      </div>
    </dl>
  )
}

/** Sticky "your stay" panel shown on steps 2 and 3. */
export function BookingSummary({ search, nights, selection }) {
  return (
    <div className="rounded-3xl border border-sand-200 bg-white shadow-soft">
      {selection && <SmartImage src={selection.room.images[0]} alt={selection.room.name} className="aspect-[16/9] rounded-t-3xl" />}
      <div className="space-y-4 p-5">
        <div>
          <p className="eyebrow !text-[10px]">Your stay</p>
          <h3 className="mt-1 font-sans text-lg font-semibold text-ink-900">{selection ? selection.room.name : 'Choose a room'}</h3>
          {selection?.packageName && <p className="mt-1 text-xs font-semibold text-gold-600">Package: {selection.packageName}</p>}
        </div>
        <ul className="space-y-2.5 text-sm text-ink-600">
          <li className="flex gap-2.5"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" /><span><span className="block">{formatDateLong(search.checkIn)}</span><span className="block text-ink-400">to {formatDateLong(search.checkOut)}</span></span></li>
          <li className="flex gap-2.5"><Moon className="h-4 w-4 text-forest-600" /> {pluralize(nights, 'night')}</li>
          <li className="flex gap-2.5"><Users className="h-4 w-4 text-forest-600" /> {guestSummary(search)}</li>
        </ul>
        {selection ? (
          <PriceBreakdown pricing={selection.pricing} />
        ) : (
          <p className="rounded-2xl bg-sand-50 p-4 text-sm text-ink-400">Select a room to see your full price breakdown.</p>
        )}
        <p className="flex items-center gap-2 text-xs text-ink-400"><ShieldCheck className="h-4 w-4 text-forest-600" /> Free cancellation up to 72 hours before check-in</p>
      </div>
    </div>
  )
}
