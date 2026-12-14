import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Luggage, Moon, Users } from 'lucide-react'
import { EmptyState, Skeleton, StatusBadge } from '@/components/common/misc'
import { SmartImage } from '@/components/common/SmartImage'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getBookingsForEmail } from '@/services/bookingService'
import { getRoomByIdSync } from '@/services/roomService'
import { formatDateShort, nightsBetween, today } from '@/utils/dates'
import { formatPKR, pluralize } from '@/utils/format'
import { cn } from '@/utils/cn'

const TABS = {
  upcoming: (b) => b.checkOut >= today() && !['cancelled', 'checked-out'].includes(b.status),
  past: (b) => b.status === 'checked-out' || (b.checkOut < today() && b.status !== 'cancelled'),
  cancelled: (b) => b.status === 'cancelled',
}

export function BookingRow({ booking }) {
  const room = getRoomByIdSync(booking.roomId)
  const daysAway = nightsBetween(today(), booking.checkIn)
  return (
    <Link to={`/account/bookings/${booking.reference}`} className="group grid overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-soft transition hover:shadow-lift sm:grid-cols-[220px_1fr]">
      <SmartImage src={room?.images[0]} alt={booking.roomName} className="aspect-[16/9] sm:aspect-auto sm:h-full" />
      <div className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            {booking.origin !== 'seed' && <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 uppercase">Created in demo</span>}
            {booking.status === 'confirmed' && daysAway >= 0 && <span className="text-xs font-semibold text-gold-600">{daysAway === 0 ? 'Arriving today' : `In ${pluralize(daysAway, 'day')}`}</span>}
          </div>
          <h3 className="mt-2 font-sans text-lg font-semibold text-ink-900 group-hover:text-forest-700">{booking.roomName}</h3>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-500">
            <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {formatDateShort(booking.checkIn)} – {formatDateShort(booking.checkOut)}</span>
            <span className="flex items-center gap-1.5"><Moon className="h-4 w-4" /> {pluralize(booking.pricing.nights, 'night')}</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {booking.adults + booking.children} guests</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 md:flex-col md:items-end">
          <div className="md:text-right">
            <p className="font-mono text-xs text-ink-400">{booking.reference}</p>
            <p className="text-lg font-bold text-forest-900">{formatPKR(booking.pricing.total)}</p>
          </div>
          <span className="flex items-center gap-1 text-sm font-semibold text-forest-700">Details <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
        </div>
      </div>
    </Link>
  )
}

export default function MyBookingsPage() {
  useDocumentTitle('My bookings')
  const { user } = useAuth()
  const [tab, setTab] = useState('upcoming')
  const { data, loading } = useQuery(() => getBookingsForEmail(user.email), [user.email], { watch: ['bookings'] })
  const list = (data || []).filter(TABS[tab])
  if (tab === 'upcoming') list.sort((a, b) => a.checkIn.localeCompare(b.checkIn))

  return (
    <div>
      <div className="mb-6 inline-flex rounded-2xl border border-sand-200 bg-white p-1" role="tablist">
        {Object.keys(TABS).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn('rounded-xl px-4 py-2 text-sm font-semibold capitalize transition', tab === t ? 'bg-forest-800 text-cream' : 'text-ink-500 hover:text-ink-800')}>
            {t} <span className="ml-1 opacity-60">{(data || []).filter(TABS[t]).length}</span>
          </button>
        ))}
      </div>
      {loading ? (
        <div className="space-y-4">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-3xl" />)}</div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={Luggage}
          title={tab === 'upcoming' ? 'No upcoming stays yet' : `No ${tab} bookings`}
          description={tab === 'upcoming' ? 'The mountains are calling — book your next escape in three quick steps.' : 'Bookings will appear here once they apply.'}
          action={tab === 'upcoming' && <Button to="/book">Book a stay</Button>}
        />
      ) : (
        <div className="space-y-4">{list.map((b) => <BookingRow key={b.id} booking={b} />)}</div>
      )}
    </div>
  )
}
