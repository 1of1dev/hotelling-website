import { useMemo, useState } from 'react'
import { BedDouble, Clock, DoorOpen, LogIn, LogOut, Plus, Search, Users } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/form'
import { PageHeader, Skeleton, StatusBadge } from '@/components/common/misc'
import { StatCard } from '@/components/dashboard/StatCard'
import { BookingActionButtons, useBookingActions } from '@/components/dashboard/bookingActions'
import { BookingDetailsDialog } from '@/components/dashboard/BookingDetailsDialog'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getBookings } from '@/services/bookingService'
import { inventorySnapshot } from '@/services/roomService'
import { formatDateShort, today } from '@/utils/dates'
import { formatPKR, pluralize } from '@/utils/format'
import { cn } from '@/utils/cn'

function GuestList({ title, icon: Icon, tone, items, empty, onOpen, run, busy, loading }) {
  return (
    <Card>
      <CardHeader
        title={<span className="flex items-center gap-2"><span className={cn('flex h-7 w-7 items-center justify-center rounded-lg', tone)}><Icon className="h-4 w-4" /></span>{title} <span className="text-ink-400">({items?.length ?? 0})</span></span>}
      />
      {loading ? (
        <div className="space-y-2 p-4">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : items.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-ink-400">{empty}</p>
      ) : (
        <ul className="divide-y divide-sand-100">
          {items.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <button onClick={() => onOpen(b.id)} className="min-w-0 text-left">
                <p className="flex items-center gap-2 font-semibold text-ink-800 hover:text-forest-700">
                  {b.guest.name}
                  {b.checkOut < today() && b.status === 'checked-in' && <span className="rounded bg-red-50 px-1.5 text-[10px] font-bold text-red-600 uppercase">Overdue</span>}
                </p>
                <p className="text-xs text-ink-400">
                  <span className="font-mono">{b.reference}</span> · {b.roomName}{b.rooms > 1 ? ` ×${b.rooms}` : ''} · {pluralize(b.adults + b.children, 'guest')} · {formatDateShort(b.checkIn)}–{formatDateShort(b.checkOut)}
                </p>
                {b.specialRequests && <p className="mt-0.5 text-xs text-gold-600">“{b.specialRequests}”</p>}
              </button>
              <div className="flex items-center gap-2">
                <StatusBadge status={b.status} />
                <BookingActionButtons booking={b} run={run} busy={busy} exclude={['cancelled']} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default function ReceptionToday() {
  useDocumentTitle('Reception desk')
  const { user } = useAuth()
  const { data, loading } = useQuery(() => getBookings(), [], { watch: ['bookings'] })
  const { run, busy, confirmDialog } = useBookingActions()
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState('')
  const t = today()

  const groups = useMemo(() => {
    const all = data || []
    return {
      arrivals: all.filter((b) => b.checkIn === t && ['confirmed', 'pending'].includes(b.status)),
      departures: all.filter((b) => b.status === 'checked-in' && b.checkOut <= t),
      inHouse: all.filter((b) => b.status === 'checked-in' && b.checkOut > t),
      pending: all.filter((b) => ['pending', 'cancellation-requested'].includes(b.status)),
    }
  }, [data, t])

  const matches = query.trim().length >= 2
    ? (data || []).filter((b) => b.reference.toLowerCase().includes(query.toLowerCase()) || b.guest.name.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : []
  const snapshot = data ? inventorySnapshot() : []
  const freeTonight = snapshot.reduce((s, x) => s + x.free, 0)
  const selected = data?.find((b) => b.id === selectedId) || null
  const listProps = { onOpen: setSelectedId, run, busy, loading }

  return (
    <>
      <PageHeader
        title={`Assalam-o-Alaikum, ${user.name.split(' ')[0]}`}
        description="Today’s front desk operations at a glance."
        actions={<Button to="/reception/new-booking"><Plus className="h-4 w-4" /> Walk-in / phone booking</Button>}
      />

      <div className="relative mb-6">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink-400" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a booking by reference (MH-…) or guest name" className="h-14 rounded-2xl pl-12 text-base shadow-soft" aria-label="Search bookings by reference or guest name" />
        {query.trim().length >= 2 && (
          <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-lift">
            {matches.length === 0 ? (
              <p className="px-5 py-4 text-sm text-ink-400">No booking matches “{query}”.</p>
            ) : (
              matches.map((b) => (
                <button key={b.id} onClick={() => { setSelectedId(b.id); setQuery('') }} className="flex w-full items-center justify-between gap-4 border-b border-sand-100 px-5 py-3 text-left last:border-0 hover:bg-sand-50">
                  <span>
                    <span className="block text-sm font-semibold text-ink-800">{b.guest.name} <span className="font-mono text-xs font-normal text-ink-400">{b.reference}</span></span>
                    <span className="block text-xs text-ink-400">{b.roomName} · {formatDateShort(b.checkIn)}–{formatDateShort(b.checkOut)} · {formatPKR(b.pricing.total)}</span>
                  </span>
                  <StatusBadge status={b.status} />
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard loading={loading} icon={LogIn} tone="blue" label="Arrivals today" value={groups.arrivals.length} />
        <StatCard loading={loading} icon={LogOut} tone="gold" label="Departures" value={groups.departures.length} />
        <StatCard loading={loading} icon={Users} label="In-house guests" value={groups.inHouse.reduce((s, b) => s + b.adults + b.children, 0) + groups.departures.reduce((s, b) => s + b.adults + b.children, 0)} sub={`${groups.inHouse.length + groups.departures.length} occupied stays`} />
        <StatCard loading={loading} icon={Clock} tone="amber" label="Pending confirmations" value={groups.pending.length} />
        <StatCard loading={loading} icon={DoorOpen} tone="violet" label="Rooms free tonight" value={freeTonight} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <GuestList title="Today’s arrivals" icon={LogIn} tone="bg-sky-50 text-sky-700" items={groups.arrivals} empty="No more arrivals expected today." {...listProps} />
        <GuestList title="Today’s departures" icon={LogOut} tone="bg-gold-200/40 text-gold-600" items={groups.departures} empty="All departures are checked out." {...listProps} />
        <GuestList title="Current guests" icon={Users} tone="bg-forest-50 text-forest-700" items={groups.inHouse} empty="No other guests in-house." {...listProps} />
        <GuestList title="Pending confirmations" icon={Clock} tone="bg-amber-50 text-amber-700" items={groups.pending} empty="Nothing waiting for confirmation." {...listProps} />
      </div>

      <Card className="mt-6">
        <CardHeader title="Room availability tonight" action={<Button to="/reception/availability" variant="ghost" size="sm">14-day view</Button>} />
        <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-5">
          {snapshot.map(({ room, free, total }) => (
            <div key={room.id} className={cn('rounded-2xl border p-4', !room.active ? 'border-sand-200 bg-sand-50' : free === 0 ? 'border-red-200 bg-red-50' : 'border-forest-200 bg-forest-50/50')}>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-500"><BedDouble className="h-3.5 w-3.5" /> {room.type}</p>
              <p className="mt-1 text-sm font-semibold text-ink-800">{room.name}</p>
              <p className="mt-2 text-2xl font-bold text-ink-900">{room.active ? free : '—'}<span className="text-sm font-medium text-ink-400"> / {total} free</span></p>
            </div>
          ))}
        </div>
      </Card>

      <BookingDetailsDialog booking={selected} onClose={() => setSelectedId(null)} run={run} busy={busy} />
      {confirmDialog}
    </>
  )
}
