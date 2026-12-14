import { useState } from 'react'
import { BellOff, CheckCheck, Info } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EmptyState, PageHeader, Skeleton } from '@/components/common/misc'
import { NOTIF_ICON, NOTIF_TONE } from '@/components/layout/NotificationBell'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getNotifications, markAllRead, markRead } from '@/services/notificationService'
import { formatDateTime } from '@/utils/dates'
import { timeAgo } from '@/utils/format'
import { cn } from '@/utils/cn'
import { ActivityLog } from './AdminOverview'

const TYPES = { all: 'All', booking: 'Bookings', checkin: 'Check-ins', cancellation: 'Cancellations', inquiry: 'Inquiries', reminder: 'Reminders', system: 'System' }

export default function NotificationsPage() {
  useDocumentTitle('Notifications')
  const { user } = useAuth()
  const [type, setType] = useState('all')
  const { data, loading } = useQuery(() => getNotifications(user), [user.id], { watch: ['notifications'] })
  const list = (data || []).filter((n) => type === 'all' || n.type === type)
  const unread = (data || []).filter((n) => !n.read).length

  return (
    <>
      <PageHeader
        title="Notification center"
        description="Automated alerts for the team. Email and WhatsApp messages are simulated and clearly labelled."
        actions={<Button variant="outline" onClick={() => markAllRead(user)} disabled={!unread}><CheckCheck className="h-4 w-4" /> Mark all read ({unread})</Button>}
      />
      <div className="mb-4 flex items-start gap-2 rounded-2xl border border-gold-300/60 bg-gold-200/25 p-4 text-sm text-ink-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
        Demo automation: new bookings, cancellations, check-ins and inquiries create these notifications automatically. No real emails or WhatsApp messages are sent.
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card>
          <div className="scrollbar-thin flex gap-1 overflow-x-auto border-b border-sand-100 p-4">
            {Object.entries(TYPES).map(([k, label]) => (
              <button key={k} onClick={() => setType(k)} className={cn('shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold transition', type === k ? 'bg-forest-800 text-cream' : 'text-ink-500 hover:bg-sand-100')}>{label}</button>
            ))}
          </div>
          {loading ? (
            <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : list.length === 0 ? (
            <EmptyState icon={BellOff} title="Nothing here" description="No notifications of this type yet." className="m-4 border-0" />
          ) : (
            <ul className="divide-y divide-sand-100">
              {list.map((n) => {
                const Icon = NOTIF_ICON[n.type] || Info
                return (
                  <li key={n.id} className={cn('flex gap-4 px-5 py-4', !n.read && 'bg-gold-200/10')}>
                    <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', NOTIF_TONE[n.type])}><Icon className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink-800">{n.title}</p>
                        <Badge tone={n.channel === 'In-app' ? 'neutral' : 'gold'}>{n.channel}</Badge>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-gold-400" aria-label="Unread" />}
                      </div>
                      <p className="mt-0.5 text-sm text-ink-500">{n.message}</p>
                      <p className="mt-1 text-xs text-ink-400" title={formatDateTime(n.createdAt)}>{timeAgo(n.createdAt)}</p>
                    </div>
                    {!n.read && <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>Mark read</Button>}
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
        <div><ActivityLog limit={12} /></div>
      </div>
    </>
  )
}
