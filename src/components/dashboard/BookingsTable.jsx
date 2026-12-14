import { useState } from 'react'
import { CalendarX2 } from 'lucide-react'
import { EmptyState, Skeleton, StatusBadge } from '@/components/common/misc'
import { formatDateShort } from '@/utils/dates'
import { formatPKR } from '@/utils/format'
import { BookingActionButtons, useBookingActions } from './bookingActions'
import { BookingDetailsDialog } from './BookingDetailsDialog'

/** Shared bookings table for admin & reception (with row actions + detail dialog). */
export function BookingsTable({ bookings, loading, compact, emptyText = 'No bookings match your filters.', showActions = true }) {
  const { run, busy, confirmDialog } = useBookingActions()
  const [selectedId, setSelectedId] = useState(null)
  const selected = bookings?.find((b) => b.id === selectedId) || null

  if (loading) return <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
  if (!bookings?.length) return <EmptyState icon={CalendarX2} title={emptyText} className="m-4 border-0" />

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-sand-200 text-xs font-semibold tracking-wide text-ink-400 uppercase">
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Room</th>
              <th className="px-4 py-3">Check-in</th>
              <th className="px-4 py-3">Check-out</th>
              {!compact && <th className="px-4 py-3 text-center">Guests</th>}
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">Status</th>
              {showActions && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-100">
            {bookings.map((b) => (
              <tr key={b.id} onClick={() => setSelectedId(b.id)} className="cursor-pointer transition hover:bg-sand-50/70">
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="font-mono text-xs font-semibold text-ink-700">{b.reference}</span>
                  {b.origin !== 'seed' && <span className="ml-1.5 rounded bg-sky-50 px-1 py-0.5 text-[9px] font-bold text-sky-700 uppercase">new</span>}
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink-800">{b.guest.name}</p>
                  {!compact && <p className="text-xs text-ink-400">{b.source}</p>}
                </td>
                <td className="px-4 py-3 text-ink-600">{b.roomName}{b.rooms > 1 && <span className="text-ink-400"> ×{b.rooms}</span>}</td>
                <td className="px-4 py-3 text-ink-600">{formatDateShort(b.checkIn)}</td>
                <td className="px-4 py-3 text-ink-600">{formatDateShort(b.checkOut)}</td>
                {!compact && <td className="px-4 py-3 text-center text-ink-600">{b.adults + b.children}</td>}
                <td className="px-4 py-3 text-right font-semibold text-ink-800">{formatPKR(b.pricing.total)}</td>
                <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                {showActions && (
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5"><BookingActionButtons booking={b} run={run} busy={busy} exclude={compact ? ['cancelled'] : []} /></div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <BookingDetailsDialog booking={selected} onClose={() => setSelectedId(null)} run={run} busy={busy} />
      {confirmDialog}
    </>
  )
}
