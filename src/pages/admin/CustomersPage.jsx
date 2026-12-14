import { useState } from 'react'
import { Crown, Mail, Phone, Search, Users } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/form'
import { Dialog } from '@/components/ui/dialog'
import { EmptyState, PageHeader, Skeleton, StatusBadge } from '@/components/common/misc'
import { Avatar } from '@/components/layout/UserMenu'
import { StatCard } from '@/components/dashboard/StatCard'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getCustomers } from '@/services/customerService'
import { getCustomerStats } from '@/services/analyticsService'
import { formatDate, formatDateShort } from '@/utils/dates'
import { formatPKR, formatPKRCompact } from '@/utils/format'

export default function CustomersPage() {
  useDocumentTitle('Customers')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const { data, loading } = useQuery(() => getCustomers(search), [search], { watch: ['customers', 'bookings'], keepPrevious: true })
  const { data: stats } = useQuery(getCustomerStats, [], { watch: ['customers', 'bookings'] })

  return (
    <>
      <PageHeader title="Customers" description="Guest directory with booking history and lifetime value." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Users} label="Guests" value={stats?.total} loading={!stats} />
        <StatCard icon={Crown} tone="gold" label="Repeat guest rate" value={stats && `${stats.repeatRate}%`} loading={!stats} />
        <StatCard label="Avg. stay length" tone="blue" value={stats && `${stats.avgStay} nights`} loading={!stats} />
        <StatCard label="Avg. booking value" tone="violet" value={stats && formatPKRCompact(stats.avgValue)} loading={!stats} />
      </div>
      <Card>
        <div className="border-b border-sand-100 p-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or phone…" className="h-10 pl-9" aria-label="Search customers" />
          </div>
        </div>
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" className="m-4 border-0" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-sand-200 text-xs font-semibold tracking-wide text-ink-400 uppercase">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3 text-center">Bookings</th>
                  <th className="px-4 py-3">Last stay</th>
                  <th className="px-4 py-3 text-right">Lifetime value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {data.map((c) => (
                  <tr key={c.id} onClick={() => setSelected(c)} className="cursor-pointer hover:bg-sand-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={c.name} className="h-8 w-8 text-[11px]" />
                        <div>
                          <p className="flex items-center gap-1.5 font-semibold text-ink-800">{c.name} {c.vip && <Crown className="h-3.5 w-3.5 text-gold-500" aria-label="VIP" />}</p>
                          <p className="text-xs text-ink-400">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-600">{c.phone}</td>
                    <td className="px-4 py-3 text-ink-600">{c.city}</td>
                    <td className="px-4 py-3 text-center font-semibold text-ink-800">{c.bookingCount}</td>
                    <td className="px-4 py-3 text-ink-600">{c.lastStay ? formatDateShort(c.lastStay) : '—'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-ink-800">{formatPKR(c.spend)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog open={!!selected} onClose={() => setSelected(null)} title={selected?.name} description={selected && `Guest since ${formatDate(selected.joined)}`} size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-3 text-sm">
              <a href={`mailto:${selected.email}`} className="flex items-center gap-2 rounded-xl bg-sand-50 px-3 py-2 text-ink-700 hover:bg-sand-100"><Mail className="h-4 w-4 text-forest-600" />{selected.email}</a>
              <a href={`tel:${selected.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 rounded-xl bg-sand-50 px-3 py-2 text-ink-700 hover:bg-sand-100"><Phone className="h-4 w-4 text-forest-600" />{selected.phone}</a>
              {selected.vip && <Badge tone="gold">VIP guest</Badge>}
              {selected.origin === 'demo' && <Badge tone="blue">Added during demo</Badge>}
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-ink-800">Booking history ({selected.bookings.length})</p>
              {selected.bookings.length === 0 ? (
                <p className="text-sm text-ink-400">No bookings yet.</p>
              ) : (
                <ul className="divide-y divide-sand-100 rounded-2xl border border-sand-200">
                  {selected.bookings.map((b) => (
                    <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                      <div>
                        <p className="font-semibold text-ink-800">{b.roomName}</p>
                        <p className="text-xs text-ink-400">{b.reference} · {formatDateShort(b.checkIn)} – {formatDateShort(b.checkOut)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-ink-700">{formatPKR(b.pricing.total)}</span>
                        <StatusBadge status={b.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Dialog>
    </>
  )
}
