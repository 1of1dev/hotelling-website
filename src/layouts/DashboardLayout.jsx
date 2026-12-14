import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3, BedDouble, Bell, CalendarCheck2, ConciergeBell, CreditCard, ExternalLink, Gift, LayoutDashboard, LogOut, Menu, PlusCircle, Repeat, Settings, Users, X, CalendarRange,
} from 'lucide-react'
import { toast } from 'sonner'
import { Logo } from '@/components/layout/Logo'
import { NotificationBell } from '@/components/layout/NotificationBell'
import { Avatar, RoleSwitchDialog } from '@/components/layout/UserMenu'
import { useAuth } from '@/context/AuthContext'
import { ROLE_META } from '@/data/mockUsers'
import { formatDateLong, today } from '@/utils/dates'
import { cn } from '@/utils/cn'

const NAV = {
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck2 },
    { to: '/admin/rooms', label: 'Rooms & Inventory', icon: BedDouble },
    { to: '/admin/packages', label: 'Packages', icon: Gift },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/payments', label: 'Payments', icon: CreditCard },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  reception: [
    { to: '/reception', label: 'Today at the desk', icon: ConciergeBell, end: true },
    { to: '/reception/bookings', label: 'All bookings', icon: CalendarCheck2 },
    { to: '/reception/availability', label: 'Room availability', icon: CalendarRange },
    { to: '/reception/new-booking', label: 'New reservation', icon: PlusCircle },
    { to: '/reception/notifications', label: 'Notifications', icon: Bell },
  ],
}

function Sidebar({ area, onNavigate }) {
  const { user } = useAuth()
  const links = NAV[area]
  return (
    <div className="flex h-full flex-col bg-forest-950 text-cream/75">
      <div className="flex h-[72px] items-center border-b border-white/5 px-5">
        <Logo light to={area === 'admin' ? '/admin' : '/reception'} />
      </div>
      <div className="px-5 pt-5 pb-2 text-[10px] font-bold tracking-[0.2em] text-cream/40 uppercase">
        {area === 'admin' ? 'Hotel management' : 'Front desk'}
      </div>
      <nav className="flex-1 space-y-0.5 px-3" aria-label="Dashboard">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-white/10 text-cream' : 'hover:bg-white/5 hover:text-cream')
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('h-[18px] w-[18px]', isActive && 'text-gold-300')} />
                {label}
              </>
            )}
          </NavLink>
        ))}
        {user.role === 'admin' && (
          <>
            <div className="px-2 pt-6 pb-2 text-[10px] font-bold tracking-[0.2em] text-cream/40 uppercase">Switch area</div>
            <NavLink
              to={area === 'admin' ? '/reception' : '/admin'}
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/5 hover:text-cream"
            >
              {area === 'admin' ? <ConciergeBell className="h-[18px] w-[18px]" /> : <LayoutDashboard className="h-[18px] w-[18px]" />}
              {area === 'admin' ? 'Reception desk' : 'Admin dashboard'}
            </NavLink>
          </>
        )}
      </nav>
      <div className="m-3 rounded-2xl bg-white/5 p-4">
        <p className="text-xs font-semibold text-gold-300">Demo environment</p>
        <p className="mt-1 text-[11px] leading-relaxed text-cream/50">Data is stored in this browser. Emails & WhatsApp are simulated.</p>
        <Link to="/" className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-cream hover:text-gold-300">
          <ExternalLink className="h-3.5 w-3.5" /> View public website
        </Link>
      </div>
    </div>
  )
}

export default function DashboardLayout({ area }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [mobileNav, setMobileNav] = useState(false)
  const [switching, setSwitching] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="min-h-screen bg-[#f6f3ed]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <Sidebar area={area} />
      </aside>
      <AnimatePresence>
        {mobileNav && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileNav(false)} />
            <motion.aside className="absolute inset-y-0 left-0 w-72" initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
              <Sidebar area={area} onNavigate={() => setMobileNav(false)} />
              <button onClick={() => setMobileNav(false)} aria-label="Close navigation" className="absolute top-5 -right-12 rounded-full bg-white p-2"><X className="h-5 w-5" /></button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-sand-200 bg-white/85 px-4 backdrop-blur-xl sm:px-6">
          <button onClick={() => setMobileNav(true)} aria-label="Open navigation" className="rounded-lg p-2 hover:bg-sand-100 lg:hidden"><Menu className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-800">{area === 'admin' ? 'Admin dashboard' : 'Reception desk'}</p>
            <p className="hidden text-xs text-ink-400 sm:block">{formatDateLong(today())}</p>
          </div>
          <button onClick={() => setSwitching(true)} className="hidden items-center gap-2 rounded-xl border border-sand-200 px-3 py-2 text-xs font-semibold text-ink-600 hover:bg-sand-50 md:flex">
            <Repeat className="h-3.5 w-3.5" /> Switch demo role
          </button>
          <NotificationBell viewAllTo={area === 'admin' ? '/admin/notifications' : '/reception/notifications'} />
          <div className="flex items-center gap-2.5 border-l border-sand-200 pl-3">
            <Avatar name={user.name} />
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-semibold text-ink-800">{user.name}</p>
              <p className="text-xs text-ink-400">{ROLE_META[user.role].label}</p>
            </div>
            <button
              onClick={() => {
                logout(() => navigate('/login'))
                toast('Signed out')
              }}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-ink-400 hover:bg-sand-100 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>
        <motion.main key={pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </motion.main>
      </div>
      <RoleSwitchDialog open={switching} onClose={() => setSwitching(false)} />
    </div>
  )
}
