import { useState } from 'react'
import { toast } from 'sonner'
import { Ban, CheckCircle2, LogIn, LogOut, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'
import { BOOKING_STATUS, updateBookingStatus } from '@/services/bookingService'
import { today } from '@/utils/dates'

/** Which next actions make sense for a booking — drives buttons everywhere. */
export function actionsFor(booking) {
  const t = today()
  switch (booking.status) {
    case 'pending':
      return [{ to: 'confirmed', label: 'Confirm', icon: CheckCircle2, variant: 'primary' }, { to: 'cancelled', label: 'Cancel', icon: Ban, variant: 'danger-outline', confirm: true }]
    case 'confirmed':
      return [
        ...(booking.checkIn <= t ? [{ to: 'checked-in', label: 'Check in', icon: LogIn, variant: 'primary' }] : []),
        { to: 'cancelled', label: 'Cancel', icon: Ban, variant: 'danger-outline', confirm: true },
      ]
    case 'checked-in':
      return [{ to: 'checked-out', label: 'Check out', icon: LogOut, variant: 'gold' }]
    case 'cancellation-requested':
      return [
        { to: 'cancelled', label: 'Approve cancellation', icon: Ban, variant: 'danger', confirm: true },
        { to: 'confirmed', label: 'Keep booking', icon: RotateCcw, variant: 'outline' },
      ]
    default:
      return []
  }
}

/** Runs status changes with toasts, loading state and a confirm step for destructive actions. */
export function useBookingActions() {
  const { user } = useAuth()
  const [busy, setBusy] = useState(null)
  const [pending, setPending] = useState(null)

  const execute = async (booking, action) => {
    setBusy(`${booking.id}:${action.to}`)
    try {
      await updateBookingStatus(booking.id, action.to, user.name)
      const msg = {
        confirmed: 'Booking confirmed',
        'checked-in': `${booking.guest.name} checked in`,
        'checked-out': `${booking.guest.name} checked out`,
        cancelled: 'Booking cancelled',
      }[action.to]
      toast.success(msg, { description: `${booking.reference} · guest notified (simulated)` })
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(null)
      setPending(null)
    }
  }

  const run = (booking, action) => (action.confirm ? setPending({ booking, action }) : execute(booking, action))

  const confirmDialog = (
    <Dialog
      open={!!pending}
      onClose={() => setPending(null)}
      size="sm"
      title={pending ? `${pending.action.label}?` : ''}
      description={pending ? `${pending.booking.reference} · ${pending.booking.guest.name} · ${pending.booking.roomName}` : ''}
      footer={
        <>
          <Button variant="ghost" onClick={() => setPending(null)}>Go back</Button>
          <Button variant="danger" loading={!!busy} onClick={() => execute(pending.booking, pending.action)}>
            Yes, {BOOKING_STATUS[pending?.action.to]?.label.toLowerCase() || 'continue'}
          </Button>
        </>
      }
    >
      <p className="text-sm text-ink-600">The room inventory will be released and the guest will be notified (simulated email). Paid demo bookings are marked as refunded.</p>
    </Dialog>
  )

  return { run, busy, confirmDialog }
}

export function BookingActionButtons({ booking, run, busy, size = 'sm', exclude = [] }) {
  return actionsFor(booking)
    .filter((a) => !exclude.includes(a.to))
    .map((a) => {
      const Icon = a.icon
      return (
        <Button key={a.to} size={size} variant={a.variant} loading={busy === `${booking.id}:${a.to}`} onClick={(e) => { e.stopPropagation(); run(booking, a) }}>
          {!busy && <Icon className="h-3.5 w-3.5" />} {a.label}
        </Button>
      )
    })
}
