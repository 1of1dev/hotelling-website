import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CalendarDays, CalendarX, Check, MessageCircle, Phone, Printer } from 'lucide-react'
import { EmptyState, Skeleton, StatusBadge } from '@/components/common/misc'
import { SmartImage } from '@/components/common/SmartImage'
import { PriceBreakdown } from '@/components/booking/BookingSummary'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'
import { useUI } from '@/context/UIContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getBookingByReference, PAYMENT_METHODS, PAYMENT_STATUS, requestCancellation } from '@/services/bookingService'
import { getRoomByIdSync } from '@/services/roomService'
import { BRAND } from '@/data/siteContent'
import { formatDateLong, formatDateTime } from '@/utils/dates'
import { pluralize } from '@/utils/format'
import { cn } from '@/utils/cn'

const FLOW = ['confirmed', 'checked-in', 'checked-out']

function StatusTimeline({ booking }) {
  if (['cancelled', 'cancellation-requested'].includes(booking.status)) {
    return (
      <div className={cn('rounded-2xl p-4 text-sm', booking.status === 'cancelled' ? 'bg-red-50 text-red-700' : 'bg-violet-50 text-violet-700')}>
        {booking.status === 'cancelled'
          ? `This booking was cancelled.${booking.paymentStatus === 'refunded' ? ' A refund (demo) has been issued.' : ''}`
          : 'Your cancellation request has been sent to our front desk. You’ll be notified once it’s processed.'}
      </div>
    )
  }
  const steps = [{ key: 'pending', label: 'Requested' }, { key: 'confirmed', label: 'Confirmed' }, { key: 'checked-in', label: 'Checked in' }, { key: 'checked-out', label: 'Checked out' }]
  const reached = booking.status === 'pending' ? 0 : FLOW.indexOf(booking.status) + 1
  return (
    <ol className="flex items-center">
      {steps.map((s, i) => (
        <li key={s.key} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <span className={cn('flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold', i <= reached ? 'bg-forest-700 text-cream' : 'bg-sand-200 text-ink-400')}>
              {i <= reached ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={cn('text-[11px] font-semibold whitespace-nowrap', i <= reached ? 'text-forest-800' : 'text-ink-400')}>{s.label}</span>
          </div>
          {i < steps.length - 1 && <span className={cn('mx-1 mb-5 h-0.5 flex-1', i < reached ? 'bg-forest-600' : 'bg-sand-200')} />}
        </li>
      ))}
    </ol>
  )
}

export default function BookingDetailPage() {
  const { reference } = useParams()
  const { user } = useAuth()
  const { openChat } = useUI()
  useDocumentTitle(`Booking ${reference}`)
  const { data: booking, loading } = useQuery(() => getBookingByReference(reference), [reference], { watch: ['bookings'] })
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  if (loading) return <Skeleton className="h-96 rounded-3xl" />
  if (!booking || booking.guest.email !== user.email)
    return <EmptyState title="Booking not found" description="This booking isn’t linked to your account." action={<Button to="/account/bookings">Back to my bookings</Button>} />

  const room = getRoomByIdSync(booking.roomId)
  const cancellable = ['pending', 'confirmed'].includes(booking.status)

  const cancel = async () => {
    setBusy(true)
    try {
      await requestCancellation(booking.id, user)
      toast.success('Cancellation requested', { description: 'Our front desk has been notified (demo).' })
      setConfirming(false)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <Button to="/account/bookings" variant="link" className="gap-1.5"><ArrowLeft className="h-4 w-4" /> All bookings</Button>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-soft">
            <SmartImage src={room?.images[0]} alt={booking.roomName} className="aspect-[21/8]" />
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-ink-400">{booking.reference}</p>
                  <h2 className="font-sans text-2xl font-semibold text-ink-900">{booking.roomName}</h2>
                  {booking.packageName && <p className="text-sm font-semibold text-gold-600">{booking.packageName} package</p>}
                </div>
                <StatusBadge status={booking.status} />
              </div>
              <div className="mt-6"><StatusTimeline booking={booking} /></div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Check-in', formatDateLong(booking.checkIn), `From ${BRAND.checkInTime}`],
              ['Check-out', formatDateLong(booking.checkOut), `By ${BRAND.checkOutTime}`],
              ['Guests', `${pluralize(booking.adults, 'adult')}${booking.children ? `, ${pluralize(booking.children, 'child', 'children')}` : ''}`, `${pluralize(booking.rooms, 'room')} · ${pluralize(booking.pricing.nights, 'night')}`],
              ['Lead guest', booking.guest.name, `${booking.guest.email} · ${booking.guest.phone}`],
            ].map(([k, v, s]) => (
              <div key={k} className="rounded-2xl border border-sand-200 bg-white p-5">
                <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-ink-400 uppercase"><CalendarDays className="h-3.5 w-3.5" /> {k}</p>
                <p className="mt-2 font-semibold text-ink-900">{v}</p>
                <p className="mt-0.5 truncate text-xs text-ink-400">{s}</p>
              </div>
            ))}
          </div>

          {booking.specialRequests && (
            <div className="rounded-2xl border border-sand-200 bg-white p-5">
              <p className="text-sm font-semibold text-ink-800">Special requests</p>
              <p className="mt-1 text-sm text-ink-500">{booking.specialRequests}</p>
            </div>
          )}
          <p className="text-xs text-ink-400">Booked {formatDateTime(booking.createdAt)} via {booking.source}{booking.origin === 'seed' ? ' · seeded demo data' : ' · created during this demo'}</p>
        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl border border-sand-200 bg-white p-5 shadow-soft">
            <p className="mb-3 text-sm font-semibold text-ink-800">Payment summary</p>
            <PriceBreakdown pricing={booking.pricing} />
            <div className="mt-4 flex justify-between text-sm">
              <span className="text-ink-500">{PAYMENT_METHODS[booking.paymentMethod]}</span>
              <span className="font-semibold text-forest-700">{PAYMENT_STATUS[booking.paymentStatus]}</span>
            </div>
            <p className="mt-3 text-[11px] text-ink-400">Demo prototype — no real payments are processed.</p>
          </div>
          <div className="space-y-2 rounded-3xl border border-sand-200 bg-white p-5 shadow-soft">
            <p className="mb-1 text-sm font-semibold text-ink-800">Manage booking</p>
            <Button variant="outline" className="w-full" onClick={() => openChat(`I have a question about booking ${booking.reference}`)}><MessageCircle className="h-4 w-4" /> Ask the concierge</Button>
            <Button variant="outline" className="w-full" href={BRAND.phoneHref}><Phone className="h-4 w-4" /> Call front desk</Button>
            <Button variant="ghost" className="w-full" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print confirmation</Button>
            {cancellable && (
              <Button variant="danger-outline" className="w-full" onClick={() => setConfirming(true)}><CalendarX className="h-4 w-4" /> Request cancellation</Button>
            )}
          </div>
        </aside>
      </div>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Request cancellation?"
        description={`${booking.reference} · ${booking.roomName}`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirming(false)}>Keep booking</Button>
            <Button variant="danger" loading={busy} onClick={cancel}>Send request</Button>
          </>
        }
      >
        <p className="text-sm text-ink-600">Our front desk will review and confirm your cancellation. Cancellations made more than 72 hours before check-in are free of charge.</p>
        <p className="mt-3 rounded-xl bg-sand-100 p-3 text-xs text-ink-500">Demo: this updates the booking status and notifies staff in the dashboard. No email is sent.</p>
      </Dialog>
    </div>
  )
}
