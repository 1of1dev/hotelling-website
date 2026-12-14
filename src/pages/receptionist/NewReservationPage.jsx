import { useMemo } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { BadgeCheck, CircleAlert, Save } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Field, Input, Select, Textarea } from '@/components/ui/form'
import { PageHeader } from '@/components/common/misc'
import { PriceBreakdown } from '@/components/booking/BookingSummary'
import { EMAIL_RE, PHONE_RE } from '@/components/booking/GuestDetailsForm'
import { useAuth } from '@/context/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { BOOKING_SOURCES, createBooking } from '@/services/bookingService'
import { getRoomsSync, guestsFit, unitsAvailable } from '@/services/roomService'
import { getSettingsSync } from '@/services/settingsService'
import { calculatePrice } from '@/utils/pricing'
import { addDays, today, validateStay } from '@/utils/dates'

/** Manual reservation for walk-ins and phone bookings (receptionist & admin). */
export default function NewReservationPage() {
  useDocumentTitle('New reservation')
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const base = pathname.startsWith('/admin') ? '/admin' : '/reception'
  const [params] = useSearchParams()
  const rooms = getRoomsSync()
  const initialIn = params.get('checkIn') || today()

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    mode: 'onTouched',
    defaultValues: {
      roomId: params.get('room') || rooms[0]?.id,
      checkIn: initialIn,
      checkOut: params.get('checkOut') || addDays(initialIn, 1),
      adults: 2,
      children: 0,
      rooms: 1,
      source: 'Walk-in',
      status: 'confirmed',
      paymentMethod: 'pay-at-property',
    },
  })

  const v = watch()
  const room = rooms.find((r) => r.id === v.roomId)
  const stayError = validateStay(v.checkIn, v.checkOut)
  const check = useMemo(() => {
    if (!room || stayError) return null
    const n = { adults: Number(v.adults), children: Number(v.children), rooms: Number(v.rooms) }
    const available = unitsAvailable(room, v.checkIn, v.checkOut)
    return {
      available,
      fits: guestsFit(room, n),
      pricing: calculatePrice({ rate: room.price, checkIn: v.checkIn, checkOut: v.checkOut, rooms: n.rooms }, getSettingsSync()),
      enough: available >= n.rooms,
    }
  }, [room, v.checkIn, v.checkOut, v.adults, v.children, v.rooms, stayError])

  const onSubmit = async (f) => {
    try {
      const booking = await createBooking(
        {
          roomId: f.roomId,
          checkIn: f.checkIn,
          checkOut: f.checkOut,
          adults: Number(f.adults),
          children: Number(f.children),
          rooms: Number(f.rooms),
          guest: { name: f.name, email: f.email, phone: f.phone },
          specialRequests: f.specialRequests,
          paymentMethod: f.paymentMethod,
          source: f.source,
          status: f.status,
        },
        { actor: user.name, origin: 'staff' },
      )
      toast.success(`Reservation ${booking.reference} created`, { description: `${booking.guest.name} · ${booking.roomName}` })
      navigate(`${base}/bookings?q=${booking.reference}`)
    } catch (e) {
      toast.error('Could not create reservation', { description: e.message })
    }
  }

  const canSubmit = check && check.enough && check.fits

  return (
    <>
      <PageHeader title="New reservation" description="Create a booking for walk-in, phone or WhatsApp guests. Inventory is checked live." />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Stay" />
            <CardBody className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Room type" required className="sm:col-span-2 lg:col-span-3">
                {(p) => <Select {...p} {...register('roomId')}>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name} — PKR {r.price.toLocaleString()} / night</option>)}</Select>}
              </Field>
              <Field label="Check-in" required>
                {(p) => <Input {...p} type="date" min={today()} {...register('checkIn')} />}
              </Field>
              <Field label="Check-out" required>
                {(p) => <Input {...p} type="date" min={addDays(v.checkIn || today(), 1)} {...register('checkOut')} />}
              </Field>
              <Field label="Rooms">{(p) => <Select {...p} {...register('rooms')}>{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</Select>}</Field>
              <Field label="Adults">{(p) => <Select {...p} {...register('adults')}>{Array.from({ length: 12 }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}</Select>}</Field>
              <Field label="Children">{(p) => <Select {...p} {...register('children')}>{Array.from({ length: 9 }, (_, i) => i).map((n) => <option key={n}>{n}</option>)}</Select>}</Field>
              <Field label="Booking source">{(p) => <Select {...p} {...register('source')}>{BOOKING_SOURCES.map((s) => <option key={s}>{s}</option>)}</Select>}</Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Guest" />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required error={errors.name?.message} className="sm:col-span-2">
                {(p) => <Input {...p} {...register('name', { required: 'Guest name is required' })} />}
              </Field>
              <Field label="Email" required error={errors.email?.message}>
                {(p) => <Input {...p} type="email" {...register('email', { required: 'Email is required', pattern: { value: EMAIL_RE, message: 'Enter a valid email' } })} />}
              </Field>
              <Field label="Phone" required error={errors.phone?.message}>
                {(p) => <Input {...p} type="tel" placeholder="+92 3XX XXXXXXX" {...register('phone', { required: 'Phone is required', pattern: { value: PHONE_RE, message: 'Enter a valid phone number' } })} />}
              </Field>
              <Field label="Special requests / notes" className="sm:col-span-2">{(p) => <Textarea {...p} rows={2} {...register('specialRequests')} />}</Field>
              <Field label="Status">{(p) => <Select {...p} {...register('status')}><option value="confirmed">Confirmed</option><option value="pending">Pending (hold)</option></Select>}</Field>
              <Field label="Payment">{(p) => <Select {...p} {...register('paymentMethod')}><option value="pay-at-property">Pay at property</option><option value="online-demo">Prepaid (demo)</option></Select>}</Field>
            </CardBody>
          </Card>
        </div>

        <aside className="space-y-4">
          <div className="sticky top-24 space-y-4">
            <Card>
              <CardHeader title="Availability & price" />
              <CardBody className="space-y-4">
                {stayError ? (
                  <p className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"><CircleAlert className="h-4 w-4 shrink-0" /> {stayError}</p>
                ) : check && (
                  <>
                    {check.enough ? (
                      <p className="flex items-center gap-2 rounded-xl bg-forest-50 p-3 text-sm font-semibold text-forest-700"><BadgeCheck className="h-4 w-4" /> {check.available} unit{check.available === 1 ? '' : 's'} free for these dates</p>
                    ) : (
                      <p className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700"><CircleAlert className="h-4 w-4 shrink-0" /> Only {check.available} free — reduce rooms or change dates</p>
                    )}
                    {!check.fits && <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"><CircleAlert className="h-4 w-4 shrink-0" /> Too many guests for {v.rooms} × {room.name} (max {room.capacity.maxGuests} each)</p>}
                    <PriceBreakdown pricing={check.pricing} />
                  </>
                )}
                <Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={!canSubmit}><Save className="h-4 w-4" /> Create reservation</Button>
                <p className="text-center text-xs text-ink-400">Guest receives a simulated confirmation email.</p>
              </CardBody>
            </Card>
          </div>
        </aside>
      </form>
    </>
  )
}
