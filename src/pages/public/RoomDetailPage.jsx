import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Check, CircleAlert, Grid2x2, Star } from 'lucide-react'
import { PageIntro } from '@/components/common/PageHero'
import { SmartImage } from '@/components/common/SmartImage'
import { Lightbox } from '@/components/common/Lightbox'
import { EmptyState, Skeleton } from '@/components/common/misc'
import { BookingSearchForm } from '@/components/booking/BookingSearchForm'
import { RoomCard, RoomMeta } from '@/components/rooms/RoomCard'
import { AmenityChip } from '@/components/rooms/AmenityIcon'
import { Button } from '@/components/ui/button'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getRoomBySlug, getRooms, searchAvailability } from '@/services/roomService'
import { mockReviews } from '@/data/mockReviews'
import { BRAND } from '@/data/siteContent'
import { formatPKR, pluralize } from '@/utils/format'
import { formatDateShort } from '@/utils/dates'
import { searchToQuery } from '@/utils/bookingParams'
import NotFoundPage from './NotFoundPage'

function AvailabilityChecker({ room }) {
  const [state, setState] = useState({ status: 'idle' })

  const check = async (search) => {
    setState({ status: 'loading', search })
    const results = await searchAvailability(search)
    setState({ status: 'done', search, result: results.find((r) => r.room.id === room.id) })
  }

  const { status, search, result } = state
  return (
    <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-lift">
      <p className="text-sm text-ink-400">From</p>
      <p className="text-3xl font-bold text-forest-900">
        {formatPKR(room.price)} <span className="text-base font-medium text-ink-400">/ night</span>
      </p>
      <p className="mt-1 text-xs text-ink-400">+ 5% service charge & 16% tax · breakfast included</p>
      <div className="my-5 h-px bg-sand-100" />
      <BookingSearchForm variant="stacked" onSearch={check} submitLabel="Check availability" />
      <AnimatePresence mode="wait">
        {status === 'loading' && (
          <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 space-y-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-12" />
          </motion.div>
        )}
        {status === 'done' && result && (
          <motion.div key="d" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
            {result.bookable ? (
              <div className="rounded-2xl bg-forest-50 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-forest-700">
                  <BadgeCheck className="h-4 w-4" /> Available · {result.available} left for your dates
                </p>
                <dl className="mt-3 space-y-1 text-sm text-ink-600">
                  <div className="flex justify-between"><dt>{formatDateShort(search.checkIn)} – {formatDateShort(search.checkOut)}</dt><dd>{pluralize(result.pricing.nights, 'night')}</dd></div>
                  <div className="flex justify-between"><dt>{formatPKR(room.price)} × {result.pricing.nights} × {pluralize(search.rooms, 'room')}</dt><dd>{formatPKR(result.pricing.subtotal)}</dd></div>
                  <div className="flex justify-between"><dt>Taxes & fees</dt><dd>{formatPKR(result.pricing.taxes + result.pricing.serviceFee)}</dd></div>
                  <div className="flex justify-between border-t border-forest-200 pt-2 font-bold text-forest-900"><dt>Total</dt><dd>{formatPKR(result.pricing.total)}</dd></div>
                </dl>
                <Button to={`/book?${searchToQuery({ ...search, step: 3, room: room.slug })}`} className="mt-4 w-full">
                  Reserve this room <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
                <p className="flex items-center gap-2 font-semibold"><CircleAlert className="h-4 w-4" /> {result.reason}</p>
                <Button to={`/book?${searchToQuery({ ...search, step: 2 })}`} variant="outline" size="sm" className="mt-3">
                  See other available rooms
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <p className="mt-4 text-center text-xs text-ink-400">Questions? Call {BRAND.phone}</p>
    </div>
  )
}

export default function RoomDetailPage() {
  const { slug } = useParams()
  const { data: room, loading } = useQuery(() => getRoomBySlug(slug), [slug], { watch: ['rooms'] })
  const { data: rooms } = useQuery(() => getRooms(), [], { watch: ['rooms'] })
  const [lightbox, setLightbox] = useState(null)
  useDocumentTitle(room?.name || 'Room')

  if (loading)
    return (
      <div className="container-page space-y-6 pt-28 pb-20">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-[480px] rounded-3xl" />
      </div>
    )
  if (!room) return <NotFoundPage />
  if (!room.active)
    return (
      <div className="container-page pt-32 pb-20">
        <EmptyState title="This room is currently unavailable" description="It has been temporarily closed for booking. Please explore our other rooms." action={<Button to="/rooms">View all rooms</Button>} />
      </div>
    )

  const images = room.images.map((src, i) => ({ src, title: `${room.name} — photo ${i + 1}` }))
  const reviews = mockReviews.filter((r) => r.room === room.name)
  const others = (rooms || []).filter((r) => r.id !== room.id).slice(0, 2)

  return (
    <>
      <PageIntro crumbs={[{ label: 'Rooms & Suites', to: '/rooms' }, { label: room.name }]} title={room.name}>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500">
          <span className="flex items-center gap-1 font-semibold text-ink-800"><Star className="h-4 w-4 fill-gold-400 text-gold-400" /> {room.rating.toFixed(1)} <span className="font-normal text-ink-400">({room.reviews} reviews)</span></span>
          <span>{room.view}</span>
        </div>
      </PageIntro>

      <section className="container-page py-8">
        <div className="relative grid gap-3 md:h-[520px] md:grid-cols-4 md:grid-rows-2">
          {images.slice(0, 4).map((img, i) => (
            <button key={img.src} onClick={() => setLightbox(i)} className={`group overflow-hidden rounded-3xl ${i === 0 ? 'md:col-span-2 md:row-span-2' : i === 1 ? 'md:col-span-2' : ''}`} aria-label={`Open ${img.title}`}>
              <SmartImage src={img.src} alt={img.title} eager={i === 0} className="aspect-[4/3] h-full md:aspect-auto" imgClassName="transition-transform duration-700 group-hover:scale-105" />
            </button>
          ))}
          <Button variant="subtle" size="sm" className="absolute right-4 bottom-4 bg-white/95 shadow" onClick={() => setLightbox(0)}>
            <Grid2x2 className="h-4 w-4" /> View {images.length} photos
          </Button>
        </div>
      </section>

      <section className="container-page grid gap-12 pb-20 lg:grid-cols-[1fr_400px]">
        <div className="space-y-12">
          <div>
            <RoomMeta room={room} />
            <p className="mt-6 text-lg leading-relaxed text-ink-600">{room.description}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              {room.highlights.map((h) => (
                <li key={h} className="flex gap-2 rounded-2xl bg-sand-100 p-4 text-sm font-medium text-ink-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" /> {h}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-3xl font-semibold text-forest-900">Facilities</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {room.amenities.map((a) => <AmenityChip key={a} id={a} full className="px-3 py-2 text-sm" />)}
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-semibold text-forest-900">Room specifications</h2>
            <dl className="mt-5 grid overflow-hidden rounded-2xl border border-sand-200 bg-white sm:grid-cols-2">
              {[
                ['Room type', room.type],
                ['Size', `${room.size} m²`],
                ['Beds', room.bed],
                ['Max occupancy', `${room.capacity.maxGuests} guests (${room.capacity.adults} adults)`],
                ['View', room.view],
                ['Check-in / out', `${BRAND.checkInTime} / ${BRAND.checkOutTime}`],
                ['Units at property', room.inventory],
                ['Nightly rate', formatPKR(room.price)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-sand-100 px-5 py-3.5 text-sm sm:odd:border-r">
                  <dt className="text-ink-400">{k}</dt>
                  <dd className="text-right font-semibold text-ink-800">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {reviews.length > 0 && (
            <div>
              <h2 className="text-3xl font-semibold text-forest-900">What guests say</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {reviews.map((r) => (
                  <figure key={r.id} className="rounded-2xl border border-sand-200 bg-white p-5">
                    <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />)}</div>
                    <blockquote className="mt-2 text-sm leading-relaxed text-ink-600">“{r.text}”</blockquote>
                    <figcaption className="mt-3 text-xs font-semibold text-ink-800">{r.name} · <span className="font-normal text-ink-400">{r.city}</span></figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside>
          <div className="sticky top-24">
            <AvailabilityChecker room={room} />
          </div>
        </aside>
      </section>

      {others.length > 0 && (
        <section className="bg-sand-100/60 py-16">
          <div className="container-page">
            <h2 className="mb-8 text-3xl font-semibold text-forest-900">You may also like</h2>
            <div className="grid gap-6 md:grid-cols-2">{others.map((r) => <RoomCard key={r.id} room={r} />)}</div>
          </div>
        </section>
      )}
      <Lightbox images={images} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />
    </>
  )
}
