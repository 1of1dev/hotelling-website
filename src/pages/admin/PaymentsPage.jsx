import { useState } from 'react'
import { Banknote, CreditCard, RotateCcw, Wallet } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader, Skeleton } from '@/components/common/misc'
import { StatCard } from '@/components/dashboard/StatCard'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getBookings, PAYMENT_METHODS, PAYMENT_STATUS } from '@/services/bookingService'
import { formatDateShort } from '@/utils/dates'
import { formatPKR, formatPKRCompact } from '@/utils/format'
import { cn } from '@/utils/cn'

const TONE = { paid: 'green', unpaid: 'amber', refunded: 'red' }

export default function PaymentsPage() {
  useDocumentTitle('Payments')
  const { data, loading } = useQuery(() => getBookings(), [], { watch: ['bookings'] })
  const [filter, setFilter] = useState('all')
  const rows = (data || []).filter((b) => filter === 'all' || b.paymentStatus === filter)
  const sum = (s) => (data || []).filter((b) => b.paymentStatus === s).reduce((t, b) => t + b.pricing.total, 0)
  const outstanding = (data || []).filter((b) => b.paymentStatus === 'unpaid' && b.status !== 'cancelled').reduce((t, b) => t + b.pricing.total, 0)
  const taxes = (data || []).filter((b) => b.status !== 'cancelled').reduce((t, b) => t + b.pricing.taxes, 0)

  return (
    <>
      <PageHeader title="Payments" description="Demo ledger — no real transactions are processed. Online payments are simulated." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard loading={loading} icon={Wallet} label="Collected (demo)" value={formatPKRCompact(sum('paid'))} sub="Prepaid online & settled at desk" />
        <StatCard loading={loading} icon={Banknote} tone="amber" label="Due at property" value={formatPKRCompact(outstanding)} sub="Upcoming & in-house" />
        <StatCard loading={loading} icon={RotateCcw} tone="red" label="Refunded (demo)" value={formatPKRCompact(sum('refunded'))} sub="Cancelled prepaid bookings" />
        <StatCard loading={loading} icon={CreditCard} tone="violet" label="GST collected" value={formatPKRCompact(taxes)} sub="16% on room + service" />
      </div>
      <Card>
        <div className="flex gap-1 border-b border-sand-100 p-4">
          {['all', 'paid', 'unpaid', 'refunded'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn('rounded-lg px-3 py-1.5 text-sm font-semibold transition', filter === f ? 'bg-forest-800 text-cream' : 'text-ink-500 hover:bg-sand-100')}>
              {f === 'all' ? 'All' : PAYMENT_STATUS[f]}
            </button>
          ))}
        </div>
        {loading ? (
          <div className="p-4"><Skeleton className="h-64" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-sand-200 text-xs font-semibold tracking-wide text-ink-400 uppercase">
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Stay</th>
                  <th className="px-4 py-3 text-right">Room + service</th>
                  <th className="px-4 py-3 text-right">Tax</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {rows.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-ink-700">{b.reference}</td>
                    <td className="px-4 py-3 font-medium text-ink-800">{b.guest.name}</td>
                    <td className="px-4 py-3 text-ink-600">{PAYMENT_METHODS[b.paymentMethod]}</td>
                    <td className="px-4 py-3 text-ink-600">{formatDateShort(b.checkIn)} – {formatDateShort(b.checkOut)}</td>
                    <td className="px-4 py-3 text-right text-ink-600">{formatPKR(b.pricing.subtotal + b.pricing.serviceFee)}</td>
                    <td className="px-4 py-3 text-right text-ink-600">{formatPKR(b.pricing.taxes)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-ink-800">{formatPKR(b.pricing.total)}</td>
                    <td className="px-4 py-3"><Badge tone={TONE[b.paymentStatus]} dot>{PAYMENT_STATUS[b.paymentStatus]}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
