import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CalendarCheck, CalendarX, Info, LogIn, Mail, MessageSquare } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useClickOutside } from '@/hooks/useClickOutside'
import { getNotifications, markAllRead, markRead } from '@/services/notificationService'
import { timeAgo } from '@/utils/format'
import { cn } from '@/utils/cn'

export const NOTIF_ICON = { booking: CalendarCheck, cancellation: CalendarX, checkin: LogIn, inquiry: MessageSquare, reminder: Mail, system: Info }
export const NOTIF_TONE = {
  booking: 'bg-forest-50 text-forest-700',
  cancellation: 'bg-red-50 text-red-600',
  checkin: 'bg-sky-50 text-sky-700',
  inquiry: 'bg-violet-50 text-violet-700',
  reminder: 'bg-amber-50 text-amber-700',
  system: 'bg-sand-100 text-ink-600',
}

export function NotificationBell({ light, viewAllTo }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useClickOutside(open, close)
  const { data = [] } = useQuery(() => getNotifications(user), [user?.id], { watch: ['notifications'] })
  const unread = data.filter((n) => !n.read).length

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        className={cn(
          'relative flex h-10 w-10 items-center justify-center rounded-xl transition',
          light ? 'text-cream hover:bg-white/10' : 'text-ink-600 hover:bg-sand-100',
        )}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-forest-950">
            {unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute right-0 z-50 mt-2 w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-sand-200 bg-white text-left shadow-lift"
          >
            <div className="flex items-center justify-between border-b border-sand-100 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-ink-800">Notifications</p>
                <p className="text-[11px] text-ink-400">Simulated automation — no real emails or WhatsApp are sent</p>
              </div>
              {unread > 0 && (
                <button onClick={() => markAllRead(user)} className="text-xs font-semibold text-forest-700 hover:underline">
                  Mark all read
                </button>
              )}
            </div>
            <ul className="scrollbar-thin max-h-96 divide-y divide-sand-100 overflow-y-auto">
              {data.length === 0 && <li className="px-4 py-10 text-center text-sm text-ink-400">You're all caught up.</li>}
              {data.slice(0, 12).map((n) => {
                const Icon = NOTIF_ICON[n.type] || Info
                return (
                  <li key={n.id}>
                    <button onClick={() => markRead(n.id)} className={cn('flex w-full gap-3 px-4 py-3 text-left transition hover:bg-sand-50', !n.read && 'bg-gold-200/15')}>
                      <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', NOTIF_TONE[n.type])}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-ink-800">{n.title}</span>
                          {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-gold-400" />}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-ink-500">{n.message}</span>
                        <span className="mt-1 block text-[11px] text-ink-300">
                          {timeAgo(n.createdAt)} · {n.channel}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {viewAllTo && (
              <Link to={viewAllTo} onClick={close} className="block border-t border-sand-100 py-3 text-center text-sm font-semibold text-forest-700 hover:bg-sand-50">
                View notification center
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
