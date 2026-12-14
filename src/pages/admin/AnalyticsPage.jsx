import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { PageHeader, Skeleton } from '@/components/common/misc'
import { StatCard } from '@/components/dashboard/StatCard'
import { BookingsTrendChart, DonutChart, HorizontalBars, OccupancyChart, RevenueChart } from '@/components/dashboard/charts'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getCustomerStats, getOverview } from '@/services/analyticsService'
import { formatPKRCompact } from '@/utils/format'
import { BarChart3, CalendarRange, Percent, TrendingUp } from 'lucide-react'

export default function AnalyticsPage() {
  useDocumentTitle('Analytics')
  const { data, loading } = useQuery(getOverview, [], { watch: ['bookings', 'rooms'] })
  const { data: cust } = useQuery(getCustomerStats, [], { watch: ['customers', 'bookings'] })
  const yearRevenue = data?.monthly.reduce((s, m) => s + m.revenue, 0)
  const yearBookings = data?.monthly.reduce((s, m) => s + m.bookings, 0)
  const avgOcc = data && Math.round(data.monthly.reduce((s, m) => s + m.occupancy, 0) / data.monthly.length)
  const peak = data?.monthly.reduce((a, b) => (b.revenue > a.revenue ? b : a))

  return (
    <>
      <PageHeader title="Analytics" description="12-month performance (sample data) combined with live demo bookings." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard loading={loading} icon={TrendingUp} label="Revenue (12 mo)" value={yearRevenue && formatPKRCompact(yearRevenue)} sub="+12% vs previous year" />
        <StatCard loading={loading} icon={CalendarRange} tone="blue" label="Bookings (12 mo)" value={yearBookings} sub="Across all channels" />
        <StatCard loading={loading} icon={Percent} tone="gold" label="Avg. occupancy" value={avgOcc && `${avgOcc}%`} sub="Peaks in summer & snowfall" />
        <StatCard loading={loading} icon={BarChart3} tone="violet" label="Peak month" value={peak?.month} sub={peak && formatPKRCompact(peak.revenue)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Monthly revenue" description="PKR · sample data" />
          <CardBody>{loading ? <Skeleton className="h-[280px]" /> : <RevenueChart data={data.monthly} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Occupancy rate by month" description="% of available room-nights sold" />
          <CardBody>{loading ? <Skeleton className="h-[280px]" /> : <OccupancyChart data={data.monthly} height={280} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Most popular room types" description="All-time bookings (sample + demo)" />
          <CardBody>{loading ? <Skeleton className="h-[260px]" /> : <HorizontalBars data={data.roomPopularity} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Booking trends by channel" description="Direct website bookings are growing fastest" />
          <CardBody>{loading ? <Skeleton className="h-[280px]" /> : <BookingsTrendChart data={data.monthly} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Booking source distribution" />
          <CardBody>{loading ? <Skeleton className="h-[220px]" /> : <DonutChart data={data.sources} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Customer statistics" description="From the guest directory" />
          <CardBody>
            {!cust ? (
              <Skeleton className="h-[220px]" />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                <dl className="space-y-3 text-sm">
                  {[['Total guests', cust.total], ['Repeat guest rate', `${cust.repeatRate}%`], ['Avg. stay', `${cust.avgStay} nights`], ['Avg. booking value', formatPKRCompact(cust.avgValue)]].map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-sand-100 pb-2"><dt className="text-ink-500">{k}</dt><dd className="font-semibold text-ink-900">{v}</dd></div>
                  ))}
                </dl>
                <div>
                  <p className="mb-2 text-xs font-semibold tracking-wide text-ink-400 uppercase">Guests by city</p>
                  <ul className="space-y-2">
                    {cust.cities.slice(0, 6).map((c) => (
                      <li key={c.name}>
                        <div className="mb-0.5 flex justify-between text-xs"><span className="text-ink-600">{c.name}</span><span className="font-semibold">{c.value}</span></div>
                        <div className="h-1.5 rounded-full bg-sand-100"><div className="h-full rounded-full bg-gold-400" style={{ width: `${(c.value / cust.cities[0].value) * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  )
}
