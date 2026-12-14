import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, ChevronDown, LayoutDashboard, LogOut, Repeat, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { useClickOutside } from '@/hooks/useClickOutside'
import { ROLE_META } from '@/data/mockUsers'
import { Dialog } from '@/components/ui/dialog'
import { initials } from '@/utils/format'
import { cn } from '@/utils/cn'
import { RoleSwitcher } from './RoleSwitcher'

export function Avatar({ name, className }) {
  return (
    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-300 text-xs font-bold text-forest-900', className)}>
      {initials(name)}
    </span>
  )
}

export function RoleSwitchDialog({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} title="Switch demo role" description="Instantly sign in as a preconfigured demo account. Demo credentials only — not real security." size="sm">
      <RoleSwitcher compact onDone={onClose} />
    </Dialog>
  )
}

export function UserMenu({ light }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [switching, setSwitching] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useClickOutside(open, close)

  const items =
    user.role === 'customer'
      ? [
          { to: '/account/bookings', label: 'My bookings', icon: CalendarDays },
          { to: '/account/profile', label: 'My profile', icon: UserRound },
        ]
      : [{ to: ROLE_META[user.role].home, label: user.role === 'admin' ? 'Admin dashboard' : 'Reception desk', icon: LayoutDashboard }]

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn('flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition', light ? 'hover:bg-white/10' : 'hover:bg-sand-100')}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar name={user.name} />
        <span className={cn('hidden text-sm font-semibold xl:block', light ? 'text-cream' : 'text-ink-700')}>{user.name.split(' ')[0]}</span>
        <ChevronDown className={cn('h-4 w-4', light ? 'text-cream/70' : 'text-ink-400')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-sand-200 bg-white p-1.5 shadow-lift"
          >
            <div className="px-3 py-2.5">
              <p className="text-sm font-semibold text-ink-800">{user.name}</p>
              <p className="truncate text-xs text-ink-400">{user.email}</p>
              <span className="mt-1.5 inline-block rounded-md bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-700">{ROLE_META[user.role].label}</span>
            </div>
            <div className="my-1 h-px bg-sand-100" />
            {items.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={close} role="menuitem" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-700 hover:bg-sand-50">
                <Icon className="h-4 w-4 text-ink-400" /> {label}
              </Link>
            ))}
            <button onClick={() => { close(); setSwitching(true) }} role="menuitem" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-700 hover:bg-sand-50">
              <Repeat className="h-4 w-4 text-ink-400" /> Switch demo role
            </button>
            <div className="my-1 h-px bg-sand-100" />
            <button
              role="menuitem"
              onClick={() => {
                close()
                logout(() => navigate('/'))
                toast('Signed out')
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <RoleSwitchDialog open={switching} onClose={() => setSwitching(false)} />
    </div>
  )
}
