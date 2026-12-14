import { useNavigate } from 'react-router-dom'
import { Activity, BedDouble, CalendarCheck2, Clock, LogIn, LogOut, Percent, Plus, Wallet } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PageHeader, Skeleton } from '@/components/common/misc'
import { StatCard } from '@/components/dashboard/StatCard'
import { BookingsTable } from '@/components/dashboard/BookingsTable'
import { BookingsTrendChart, DonutChart, OccupancyChart, RevenueChart } from '@/components/dashboard/charts'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getOverview } from '@/services/analyticsService'
import { getActivity } from '@/services/notificationService'
import { inventorySnapshot } from '@/services/roomService'
import { formatPKR, formatPKRCompact, initials, timeAgo } from '@/utils/format'

export function ActivityLog({ limit = 8 }) {
  const { data, loading } = useQuery(() => getActivity(limit), [limit], { watch: ['activity'] })
  return (
    <Card>
      <CardHeader title="Activity log" description="Automations & staff actions (simulated messaging)" action={<Activity className="h-4 w-4 text-ink-300" />} />
      <CardBody className="p-0">
        {loading ? (
          <div className="space-y-2 p-5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
        ) : (
          <ul className="divide-y divide-sand-100">
            {data.map((a) => (
              <li key={a.id} className="flex gap-3 px-5 py-3">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${a.actor === 'System' || a.actor === 'Mountain Concierge' ? 'bg-forest-800 text-gold-300' : 'bg-sand-200 text-ink-600'}`}>
                  {a.actor === 'System' ? '⚙' : a.actor === 'Mountain Concierge' ? '✦' : initials(a.actor)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-ink-700"><span className="font-semibold">{a.actor}</span> · {a.action}</p>
                  <p className="text-xs text-ink-400">{timeAgo(a.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

export default function AdminOverview() {
  useDocumentTitle('Admin overview')
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, loading } = useQuery(getOverview, [], { watch: ['bookings', 'rooms'] })
  const inventory = data ? inventorySnapshot() : []

  return (
    <>
      <PageHeader
        title={`Good day, ${user.name.split(' ')[0]}`}
        description="Here’s how Murree Hills is performing today."
        actions={<Button to="/admin/new-booking"><Plus className="h-4 w-4" /> Manual booking</Button>}
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard loading={loading} icon={CalendarCheck2} label="Total bookings" value={data?.totalBookings} sub="Active & completed" onClick={() => navigate('/admin/bookings')} />
        <StatCard loading={loading} icon={LogIn} tone="blue" label="Today’s check-ins" value={data?.checkInsToday} sub="Expected arrivals" onClick={() => navigate('/reception')} />
        <StatCard loading={loading} icon={LogOut} tone="gold" label="Today’s check-outs" value={data?.checkOutsToday} sub="Due to depart" onClick={() => navigate('/reception')} />
        <StatCard loading={loading} icon={Wallet} label="Total revenue" value={data && formatPKRCompact(data.revenue)} sub="Mock data · all bookings" onClick={() => navigate('/admin/payments')} />
        <StatCard loading={loading} icon={Percent} tone="violet" label="Occupancy tonight" value={data && `${data.occupancyRate}%`} sub={data && `${data.occupiedUnits} of ${data.totalUnits} units`} />
        <StatCard loading={loading} icon={Clock} tone="amber" label="Pending actions" value={data?.pending} sub="Confirmations & cancellations" onClick={() => navigate('/admin/bookings?status=pending')} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Revenue trend" description="Last 12 months · sample data (PKR)" />
          <CardBody>{loading ? <Skeleton className="h-[280px]" /> : <RevenueChart data={data.monthly} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Booking sources" description="Sample history + live demo bookings" />
          <CardBody>{loading ? <Skeleton className="h-[220px]" /> : <DonutChart data={data.sources} />}</CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Booking trends" description="Monthly bookings by channel · sample data" />
          <CardBody>{loading ? <Skeleton className="h-[280px]" /> : <BookingsTrendChart data={data.monthly} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Occupancy forecast" description="Next 14 days from current bookings" />
          <CardBody>{loading ? <Skeleton className="h-[280px]" /> : <OccupancyChart data={data.forecast} xKey="day" height={280} />}</CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Recent bookings" action={<Button to="/admin/bookings" variant="ghost" size="sm">View all</Button>} />
          <BookingsTable bookings={data?.recent} loading={loading} compact />
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Inventory tonight" action={<BedDouble className="h-4 w-4 text-ink-300" />} />
            <CardBody className="space-y-3">
              {inventory.map(({ room, total, occupied }) => (
                <div key={room.id}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-ink-700">{room.name}</span>
                    <span className="text-ink-400">{room.active ? `${occupied}/${total} occupied` : 'Closed'}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-sand-100">
                    <div className="h-full rounded-full bg-forest-600" style={{ width: `${room.active ? (occupied / total) * 100 : 0}%` }} />
                  </div>
                </div>
              ))}
              {data && <p className="pt-1 text-xs text-ink-400">Revenue booked: {formatPKR(data.revenue)}</p>}
            </CardBody>
          </Card>
        </div>
      </div>
      <div className="mt-6"><ActivityLog /></div>
    </>
  )
}
