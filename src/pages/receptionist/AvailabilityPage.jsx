import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PageHeader, Skeleton } from '@/components/common/misc'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getRooms, unitsAvailable } from '@/services/roomService'
import { addDays, parseISODate, today } from '@/utils/dates'
import { searchToQuery } from '@/utils/bookingParams'
import { useLocation, useNavigate } from 'react-router-dom'
import { cn } from '@/utils/cn'

const DAYS = 14

export default function AvailabilityPage() {
  useDocumentTitle('Room availability')
  const [start, setStart] = useState(today())
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const base = pathname.startsWith('/admin') ? '/admin' : '/reception'
  const { data: rooms, loading } = useQuery(() => getRooms({ includeInactive: true }), [], { watch: ['rooms', 'bookings'] })
  const days = Array.from({ length: DAYS }, (_, i) => addDays(start, i))

  return (
    <>
      <PageHeader
        title="Room availability"
        description="Free units per room type per night. Click a cell to start a reservation for that night."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Previous week" disabled={start <= today()} onClick={() => setStart(addDays(start, -7) < today() ? today() : addDays(start, -7))}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" onClick={() => setStart(today())}>Today</Button>
            <Button variant="outline" size="icon" aria-label="Next week" onClick={() => setStart(addDays(start, 7))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        }
      />
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-5"><Skeleton className="h-72" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-white px-4 py-3 text-left text-xs font-semibold text-ink-400 uppercase">Room type</th>
                  {days.map((d) => {
                    const date = parseISODate(d)
                    const weekend = [5, 6].includes(date.getDay())
                    return (
                      <th key={d} className={cn('px-1 py-3 text-center text-xs font-medium', weekend ? 'text-gold-600' : 'text-ink-400', d === today() && 'text-forest-700')}>
                        <span className="block">{date.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                        <span className="block text-sm font-bold text-ink-800">{date.getDate()}</span>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {rooms.map((room) => (
                  <tr key={room.id} className="border-t border-sand-100">
                    <td className="sticky left-0 z-10 bg-white px-4 py-3">
                      <p className="font-semibold text-ink-800">{room.name}</p>
                      <p className="text-xs text-ink-400">{room.inventory} units{!room.active && ' · closed'}</p>
                    </td>
                    {days.map((d) => {
                      const free = room.active ? unitsAvailable(room, d, addDays(d, 1)) : 0
                      const ratio = free / room.inventory
                      return (
                        <td key={d} className="p-1">
                          <button
                            disabled={!room.active || free === 0}
                            onClick={() => navigate(`${base}/new-booking?${searchToQuery({ room: room.id, checkIn: d, checkOut: addDays(d, 1) })}`)}
                            title={`${room.name} · ${d}: ${free} free`}
                            className={cn(
                              'h-11 w-full rounded-lg text-sm font-bold transition',
                              !room.active ? 'bg-sand-100 text-ink-300' : free === 0 ? 'bg-red-100 text-red-700' : ratio <= 0.34 ? 'bg-amber-100 text-amber-800 hover:ring-2 hover:ring-amber-400' : 'bg-forest-100 text-forest-800 hover:ring-2 hover:ring-forest-500',
                            )}
                          >
                            {room.active ? free : '–'}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap gap-4 border-t border-sand-100 px-5 py-3 text-xs text-ink-500">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-forest-100" /> Good availability</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-amber-100" /> Limited</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-100" /> Sold out</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-sand-100" /> Closed</span>
        </div>
      </Card>
    </>
  )
}
