import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarDays, Check, Copy, Mail, MapPin, Printer, User } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { EmptyState, Skeleton, StatusBadge } from '@/components/common/misc'
import { SmartImage } from '@/components/common/SmartImage'
import { PriceBreakdown } from '@/components/booking/BookingSummary'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getBookingByReference, PAYMENT_METHODS, PAYMENT_STATUS } from '@/services/bookingService'
import { getRoomByIdSync } from '@/services/roomService'
import { BRAND } from '@/data/siteContent'
import { formatDateLong } from '@/utils/dates'
import { pluralize } from '@/utils/format'

export default function ConfirmationPage() {
  const { reference } = useParams()
  const { user } = useAuth()
  useDocumentTitle(`Booking ${reference}`)
  const { data: booking, loading } = useQuery(() => getBookingByReference(reference), [reference], { watch: ['bookings'] })

  if (loading) return <div className="container-page max-w-3xl space-y-4 pt-32 pb-20"><Skeleton className="h-40" /><Skeleton className="h-80" /></div>
  if (!booking)
    return (
      <div className="container-page max-w-2xl pt-32 pb-20">
        <EmptyState title="Booking not found" description={`We couldn’t find a booking with reference ${reference} in this browser.`} action={<Button to="/book">Make a booking</Button>} />
      </div>
    )

  const room = getRoomByIdSync(booking.roomId)
  const isOwner = user?.role === 'customer' && user.email === booking.guest.email
  const detailsLink = isOwner ? `/account/bookings/${booking.reference}` : `/login?next=${encodeURIComponent(`/account/bookings/${booking.reference}`)}`

  const copy = () => {
    navigator.clipboard?.writeText(booking.reference)
    toast.success('Reference copied')
  }

  return (
    <div className="bg-sand-50/60 pt-[76px] pb-20">
      <div className="relative overflow-hidden bg-forest-900 pb-28 pt-14 text-center text-cream">
        <div className="pointer-events-none absolute inset-0 opacity-20">{room && <SmartImage src={room.images[0]} alt="" className="h-full" />}</div>
        <div className="relative container-page">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold-400 text-forest-950 shadow-[0_0_0_12px_rgba(201,168,92,0.2)]"
          >
            <Check className="h-10 w-10" strokeWidth={3} />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h1 className="mt-6 text-4xl font-semibold md:text-6xl">
              {booking.status === 'pending' ? 'Booking received' : 'You’re going to the mountains!'}
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-cream/75">
              Thank you, {booking.guest.name.split(' ')[0]}. A confirmation has been sent to {booking.guest.email} <span className="text-gold-300">(simulated — no email leaves this demo)</span>.
            </p>
            <button onClick={copy} className="mx-auto mt-6 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur transition hover:bg-white/15">
              <span className="text-xs tracking-[0.2em] text-cream/60 uppercase">Booking reference</span>
              <span className="font-mono text-xl font-bold tracking-wider text-gold-300">{booking.reference}</span>
              <Copy className="h-4 w-4 text-cream/60" />
            </button>
          </motion.div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="container-page relative -mt-16 max-w-4xl">
        <div className="overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-lift">
          <div className="grid md:grid-cols-[240px_1fr]">
            {room && <SmartImage src={room.images[0]} alt={room.name} className="aspect-[16/10] md:aspect-auto md:h-full" />}
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-sans text-xl font-semibold text-ink-900">{booking.roomName}</h2>
                <StatusBadge status={booking.status} />
              </div>
              {booking.packageName && <p className="mt-1 text-sm font-semibold text-gold-600">{booking.packageName} package</p>}
              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div className="flex gap-2.5"><CalendarDays className="mt-0.5 h-4 w-4 text-forest-600" /><div><p className="text-ink-400">Check-in</p><p className="font-semibold text-ink-800">{formatDateLong(booking.checkIn)}</p><p className="text-xs text-ink-400">from {BRAND.checkInTime}</p></div></div>
                <div className="flex gap-2.5"><CalendarDays className="mt-0.5 h-4 w-4 text-forest-600" /><div><p className="text-ink-400">Check-out</p><p className="font-semibold text-ink-800">{formatDateLong(booking.checkOut)}</p><p className="text-xs text-ink-400">by {BRAND.checkOutTime}</p></div></div>
                <div className="flex gap-2.5"><User className="mt-0.5 h-4 w-4 text-forest-600" /><div><p className="text-ink-400">Lead guest</p><p className="font-semibold text-ink-800">{booking.guest.name}</p><p className="text-xs text-ink-400">{booking.guest.phone}</p></div></div>
                <div className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 text-forest-600" /><div><p className="text-ink-400">Party</p><p className="font-semibold text-ink-800">{pluralize(booking.adults, 'adult')}{booking.children ? `, ${pluralize(booking.children, 'child', 'children')}` : ''}</p><p className="text-xs text-ink-400">{pluralize(booking.rooms, 'room')} · {pluralize(booking.pricing.nights, 'night')}</p></div></div>
              </div>
            </div>
          </div>
          <div className="grid gap-6 border-t border-sand-100 p-6 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-semibold text-ink-800">Payment</p>
              <p className="text-sm text-ink-600">{PAYMENT_METHODS[booking.paymentMethod]}</p>
              <p className="mt-1 text-sm font-semibold text-forest-700">{PAYMENT_STATUS[booking.paymentStatus]}</p>
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Demo prototype: no real payment has been taken or processed.</p>
              {booking.specialRequests && <p className="mt-3 text-sm text-ink-500"><span className="font-semibold text-ink-700">Requests:</span> {booking.specialRequests}</p>}
              <p className="mt-3 flex gap-2 text-xs text-ink-400"><MapPin className="h-4 w-4 shrink-0" /> {BRAND.address}</p>
            </div>
            <PriceBreakdown pricing={booking.pricing} />
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-sand-100 bg-sand-50/60 p-5 print:hidden">
            <Button variant="ghost" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
            <Button variant="outline" to="/">Back to home</Button>
            <Button to={detailsLink}>View booking details</Button>
          </div>
        </div>
        {!isOwner && (
          <p className="mt-4 text-center text-sm text-ink-500">
            Sign in or create an account with <span className="font-semibold">{booking.guest.email}</span> to manage this booking in My Bookings.
          </p>
        )}
      </motion.div>
    </div>
  )
}
