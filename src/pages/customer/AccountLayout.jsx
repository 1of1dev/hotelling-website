import { NavLink, Outlet } from 'react-router-dom'
import { CalendarDays, Plus, UserRound } from 'lucide-react'
import { Avatar } from '@/components/layout/UserMenu'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/utils/cn'

export default function AccountLayout() {
  const { user } = useAuth()
  return (
    <div className="bg-sand-50/60 pt-[76px]">
      <div className="border-b border-sand-200 bg-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 pt-8">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} className="h-14 w-14 text-base" />
            <div>
              <p className="text-sm text-ink-400">My account</p>
              <h1 className="text-3xl font-semibold text-forest-900">Salaam, {user.name.split(' ')[0]}</h1>
            </div>
          </div>
          <Button to="/book"><Plus className="h-4 w-4" /> New booking</Button>
        </div>
        <nav className="container-page mt-6 flex gap-1" aria-label="Account">
          {[
            ['/account/bookings', 'My bookings', CalendarDays],
            ['/account/profile', 'Profile', UserRound],
          ].map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn('flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition', isActive ? 'border-gold-400 text-forest-800' : 'border-transparent text-ink-400 hover:text-ink-700')
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="container-page py-8 md:py-10">
        <Outlet />
      </div>
    </div>
  )
}
