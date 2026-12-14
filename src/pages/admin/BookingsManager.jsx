import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Download, Plus, Search } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/form'
import { PageHeader } from '@/components/common/misc'
import { BookingsTable } from '@/components/dashboard/BookingsTable'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { BOOKING_STATUS, getBookings } from '@/services/bookingService'
import { getRoomsSync } from '@/services/roomService'
import { cn } from '@/utils/cn'

function exportCSV(rows) {
  const header = ['Reference', 'Guest', 'Email', 'Phone', 'Room', 'Check-in', 'Check-out', 'Adults', 'Children', 'Total (PKR)', 'Status', 'Source', 'Origin']
  const lines = rows.map((b) => [b.reference, b.guest.name, b.guest.email, b.guest.phone, b.roomName, b.checkIn, b.checkOut, b.adults, b.children, b.pricing.total, b.status, b.source, b.origin])
  const csv = [header, ...lines].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `murree-bookings-${new Date().toISOString().slice(0, 10)}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

export default function BookingsManager() {
  useDocumentTitle('Bookings')
  const { pathname } = useLocation()
  const base = pathname.startsWith('/admin') ? '/admin' : '/reception'
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') || '')
  const status = params.get('status') || 'all'
  const [roomId, setRoomId] = useState('all')
  const { data, loading } = useQuery(() => getBookings({ status: status === 'pending' ? undefined : status, search, roomId }), [status, search, roomId], { watch: ['bookings'], keepPrevious: true })
  // "pending" tab groups everything that needs a decision
  const rows = status === 'pending' ? data?.filter((b) => ['pending', 'cancellation-requested'].includes(b.status)) : data
  const setStatus = (s) => setParams(s === 'all' ? {} : { status: s })

  return (
    <>
      <PageHeader
        title="Bookings"
        description="Search, filter and manage every reservation. Click a row for full details."
        actions={
          <>
            <Button variant="outline" onClick={() => exportCSV(rows || [])} disabled={!rows?.length}><Download className="h-4 w-4" /> Export CSV</Button>
            <Button to={`${base}/new-booking`}><Plus className="h-4 w-4" /> Manual booking</Button>
          </>
        }
      />
      <Card>
        <div className="flex flex-col gap-3 border-b border-sand-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="scrollbar-thin flex gap-1 overflow-x-auto">
            {['all', 'pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'].map((s) => (
              <button key={s} onClick={() => setStatus(s)} className={cn('shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold transition', status === s ? 'bg-forest-800 text-cream' : 'text-ink-500 hover:bg-sand-100')}>
                {s === 'all' ? 'All' : s === 'pending' ? 'Needs action' : BOOKING_STATUS[s].label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Reference, name, email, phone…" className="h-10 pl-9" aria-label="Search bookings" />
            </div>
            <div className="w-48 shrink-0">
              <Select value={roomId} onChange={(e) => setRoomId(e.target.value)} className="h-10" aria-label="Filter by room">
                <option value="all">All rooms</option>
                {getRoomsSync({ includeInactive: true }).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </div>
          </div>
        </div>
        <BookingsTable bookings={rows} loading={loading} />
        {rows && <p className="border-t border-sand-100 px-4 py-3 text-xs text-ink-400">{rows.length} booking{rows.length === 1 ? '' : 's'} · “new” marks bookings created during this demo</p>}
      </Card>
    </>
  )
}
