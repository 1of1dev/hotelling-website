import { Dialog } from '@/components/ui/dialog'
import { StatusBadge } from '@/components/common/misc'
import { PriceBreakdown } from '@/components/booking/BookingSummary'
import { Badge } from '@/components/ui/badge'
import { PAYMENT_METHODS, PAYMENT_STATUS } from '@/services/bookingService'
import { formatDateLong, formatDateTime } from '@/utils/dates'
import { pluralize } from '@/utils/format'
import { BookingActionButtons } from './bookingActions'

export function BookingDetailsDialog({ booking, onClose, run, busy }) {
  return (
    <Dialog
      open={!!booking}
      onClose={onClose}
      size="lg"
      title={booking ? `Booking ${booking.reference}` : ''}
      description={booking ? `Created ${formatDateTime(booking.createdAt)} · via ${booking.source}` : ''}
      footer={booking && <BookingActionButtons booking={booking} run={run} busy={busy} size="md" />}
    >
      {booking && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={booking.status} />
              <Badge tone={booking.origin === 'seed' ? 'neutral' : 'blue'}>{booking.origin === 'seed' ? 'Seeded demo data' : booking.origin === 'staff' ? 'Created by staff (demo)' : 'Created by guest (demo)'}</Badge>
            </div>
            <dl className="divide-y divide-sand-100 rounded-2xl border border-sand-200 text-sm">
              {[
                ['Guest', booking.guest.name],
                ['Email', booking.guest.email],
                ['Phone', booking.guest.phone],
                ['Room', `${booking.roomName}${booking.rooms > 1 ? ` × ${booking.rooms}` : ''}`],
                ...(booking.packageName ? [['Package', booking.packageName]] : []),
                ['Check-in', formatDateLong(booking.checkIn)],
                ['Check-out', formatDateLong(booking.checkOut)],
                ['Guests', `${pluralize(booking.adults, 'adult')}, ${pluralize(booking.children, 'child', 'children')}`],
                ['Payment', `${PAYMENT_METHODS[booking.paymentMethod]} · ${PAYMENT_STATUS[booking.paymentStatus]}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-400">{k}</dt>
                  <dd className="text-right font-medium text-ink-800">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="space-y-4">
            <PriceBreakdown pricing={booking.pricing} />
            <div className="rounded-2xl bg-sand-50 p-4 text-sm">
              <p className="font-semibold text-ink-800">Special requests</p>
              <p className="mt-1 text-ink-500">{booking.specialRequests || 'None'}</p>
            </div>
            {(booking.checkedInAt || booking.checkedOutAt || booking.cancellationRequestedAt) && (
              <ul className="space-y-1 text-xs text-ink-400">
                {booking.cancellationRequestedAt && <li>Cancellation requested {formatDateTime(booking.cancellationRequestedAt)}</li>}
                {booking.checkedInAt && <li>Checked in {formatDateTime(booking.checkedInAt)}</li>}
                {booking.checkedOutAt && <li>Checked out {formatDateTime(booking.checkedOutAt)}</li>}
              </ul>
            )}
          </div>
        </div>
      )}
    </Dialog>
  )
}
