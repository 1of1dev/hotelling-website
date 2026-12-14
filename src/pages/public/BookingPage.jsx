import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, BadgeCheck, CalendarSearch, Clock3, Headset, Pencil, ShieldCheck, Sparkles } from 'lucide-react'
import { BookingSteps } from '@/components/booking/BookingSteps'
import { BookingSearchForm } from '@/components/booking/BookingSearchForm'
import { BookingSummary } from '@/components/booking/BookingSummary'
import { AvailabilityCard } from '@/components/booking/AvailabilityResults'
import { GuestDetailsForm } from '@/components/booking/GuestDetailsForm'
import { guestSummary } from '@/components/booking/GuestPicker'
import { EmptyState, Skeleton } from '@/components/common/misc'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { searchAvailability } from '@/services/roomService'
import { createBooking } from '@/services/bookingService'
import { getPackagesSync } from '@/services/packageService'
import { formatDateShort, nightsBetween, validateStay } from '@/utils/dates'
import { parseSearch, searchToQuery } from '@/utils/bookingParams'
import { pluralize } from '@/utils/format'

const fade = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.3 } }

/**
 * The three-step booking journey. All state lives in the URL, so every step is
 * shareable and survives refresh: /book?checkIn=…&checkOut=…&adults=2&step=3&room=…
 */
export default function BookingPage() {
  useDocumentTitle('Book your stay')
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const search = parseSearch(params)
  const roomSlug = params.get('room')
  const packageSlug = params.get('package')
  const pkg = packageSlug ? getPackagesSync().find((p) => p.slug === packageSlug) : null
  const dateError = validateStay(search.checkIn, search.checkOut)
  const requestedStep = Number(params.get('step')) || 1
  const step = dateError ? 1 : roomSlug ? requestedStep : Math.min(requestedStep, 2)
  const nights = nightsBetween(search.checkIn, search.checkOut)
  const searchKey = searchToQuery({ ...search, packageSlug })

  const { data: results, loading } = useQuery(
    () => (step >= 2 ? searchAvailability({ ...search, packageSlug }) : Promise.resolve(null)),
    [searchKey, step >= 2],
    { watch: ['bookings', 'rooms'] },
  )

  const sorted = useMemo(() => {
    if (!results) return []
    return [...results].sort((a, b) => (b.bookable - a.bookable) || (b.room.slug === roomSlug) - (a.room.slug === roomSlug) || a.room.price - b.room.price)
  }, [results, roomSlug])
  const selection = results?.find((r) => r.room.slug === roomSlug)

  const go = (next, extra = {}) => {
    const p = { ...search, step: next, room: roomSlug, package: packageSlug, ...extra }
    setParams(searchToQuery(p))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const confirm = async (form) => {
    setSubmitting(true)
    try {
      const booking = await createBooking(
        {
          roomId: selection.room.id,
          ...search,
          packageSlug,
          guest: { name: form.name, email: form.email, phone: form.phone },
          specialRequests: form.specialRequests,
          paymentMethod: form.paymentMethod,
          source: 'Website',
        },
        { actor: form.name, origin: 'customer' },
      )
      toast.success('Booking confirmed!', { description: `Reference ${booking.reference}` })
      navigate(`/booking/confirmation/${booking.reference}`, { replace: true })
    } catch (err) {
      toast.error('We couldn’t complete your booking', { description: err.message })
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-sand-50/60 pt-[76px]">
      <div className="border-b border-sand-200 bg-white">
        <div className="container-page py-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Book direct · best rate</p>
              <h1 className="mt-1 text-3xl font-semibold text-forest-900 md:text-4xl">Book your mountain stay</h1>
            </div>
            {pkg && <p className="rounded-full bg-gold-200/50 px-3 py-1.5 text-xs font-semibold text-gold-600">Package selected: {pkg.name} ({pluralize(pkg.nights, 'night')})</p>}
          </div>
          <BookingSteps current={step} onStep={(n) => go(n, n === 1 ? {} : {})} />
        </div>
      </div>

      <div className="container-page py-8 md:py-10">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="s1" {...fade} className="grid gap-8 lg:grid-cols-[1fr_340px]">
              <div>
                <h2 className="font-sans text-xl font-semibold text-ink-900">When would you like to visit?</h2>
                <p className="mt-1 text-sm text-ink-500">Choose your dates and party size — we’ll show live availability instantly.</p>
                {dateError && params.get('step') && (
                  <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{dateError} Please choose new dates.</p>
                )}
                <BookingSearchForm
                  variant="panel"
                  className="mt-5"
                  initial={search}
                  onSearch={(s) => {
                    setParams(searchToQuery({ ...s, step: 2, room: roomSlug, package: packageSlug }))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
                {roomSlug && <p className="mt-4 text-sm text-ink-500">You’ll see <span className="font-semibold text-forest-700">your chosen room</span> highlighted on the next step.</p>}
              </div>
              <aside className="space-y-3">
                {[
                  [Sparkles, 'Book in 3 steps', 'Search, select, confirm — about a minute.'],
                  [BadgeCheck, 'Instant confirmation', 'Get your booking reference immediately.'],
                  [ShieldCheck, 'Pay at the property', 'No prepayment needed to reserve.'],
                  [Headset, 'Need help?', 'Ask the Mountain Concierge in the corner.'],
                ].map(([Icon, title, text]) => (
                  <div key={title} className="flex gap-3 rounded-2xl border border-sand-200 bg-white p-4">
                    <Icon className="h-5 w-5 shrink-0 text-gold-500" />
                    <div>
                      <p className="text-sm font-semibold text-ink-800">{title}</p>
                      <p className="text-xs text-ink-500">{text}</p>
                    </div>
                  </div>
                ))}
              </aside>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="s2" {...fade} className="grid gap-8 lg:grid-cols-[1fr_360px]">
              <div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white px-5 py-3.5">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-600">
                    <CalendarSearch className="h-4 w-4 text-forest-600" />
                    <span className="font-semibold text-ink-900">{formatDateShort(search.checkIn)} – {formatDateShort(search.checkOut)}</span>
                    <span>· {pluralize(nights, 'night')}</span>
                    <span>· {guestSummary(search)}</span>
                  </p>
                  <Button variant="ghost" size="sm" onClick={() => go(1)}><Pencil className="h-3.5 w-3.5" /> Modify</Button>
                </div>
                {loading ? (
                  <div className="space-y-4">
                    <p className="flex items-center gap-2 text-sm text-ink-500"><Clock3 className="h-4 w-4 animate-spin" /> Checking live availability…</p>
                    {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-3xl" />)}
                  </div>
                ) : sorted.some((r) => r.bookable) ? (
                  <div className="space-y-4">
                    <p className="text-sm text-ink-500">
                      <span className="font-semibold text-ink-900">{sorted.filter((r) => r.bookable).length} room types</span> available for your dates
                    </p>
                    {sorted.map((r, i) => (
                      <AvailabilityCard key={r.room.id} index={i} result={r} preferred={r.room.slug === roomSlug} onSelect={(sel) => go(3, { room: sel.room.slug })} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={CalendarSearch}
                    title="Fully booked for these dates"
                    description={`No room type can host ${guestSummary(search)} on these dates. Try different dates, fewer guests per room, or an extra room.`}
                    action={<Button onClick={() => go(1)}>Change search</Button>}
                  />
                )}
              </div>
              <aside className="hidden lg:block">
                <div className="sticky top-24"><BookingSummary search={search} nights={nights} selection={null} /></div>
              </aside>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="s3" {...fade} className="grid gap-8 lg:grid-cols-[1fr_380px]">
              <div>
                <button onClick={() => go(2)} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline">
                  <ArrowLeft className="h-4 w-4" /> Back to rooms
                </button>
                {loading ? (
                  <Skeleton className="h-[520px] rounded-3xl" />
                ) : !selection ? (
                  <EmptyState title="Room not found" description="This room type isn’t available online right now." action={<Button onClick={() => go(2, { room: null })}>Choose another room</Button>} />
                ) : !selection.bookable ? (
                  <EmptyState title={`${selection.room.name} is unavailable`} description={`${selection.reason}. Please pick another room or change your dates.`} action={<Button onClick={() => go(2)}>See available rooms</Button>} />
                ) : (
                  <>
                    <div className="mb-6 lg:hidden"><BookingSummary search={search} nights={nights} selection={selection} /></div>
                    <GuestDetailsForm
                      user={user}
                      total={selection.pricing.total}
                      submitting={submitting}
                      onSubmit={confirm}
                      defaultValues={user?.role === 'customer' ? { name: user.name, email: user.email, phone: user.phone } : {}}
                    />
                  </>
                )}
              </div>
              <aside className="hidden lg:block">
                <div className="sticky top-24">{selection && <BookingSummary search={search} nights={nights} selection={selection} />}</div>
              </aside>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
