import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ShieldCheck, ConciergeBell, User } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROLE_META } from '@/data/mockUsers'
import { cn } from '@/utils/cn'

export const DEMO_ACCOUNTS = [
  { email: 'admin@murree.demo', role: 'admin', name: 'Sana Malik', icon: ShieldCheck, blurb: 'Analytics, rooms, pricing, settings' },
  { email: 'reception@murree.demo', role: 'receptionist', name: 'Bilal Ahmed', icon: ConciergeBell, blurb: 'Arrivals, check-in/out, walk-ins' },
  { email: 'customer@murree.demo', role: 'customer', name: 'Ayesha Khan', icon: User, blurb: 'Book stays, manage My Bookings' },
]

/** One-click demo role switching for stakeholder presentations. */
export function RoleSwitcher({ onDone, compact }) {
  const { user, switchRole } = useAuth()
  const navigate = useNavigate()

  const go = async (acc) => {
    const u = await switchRole(acc.email, (next) => navigate(ROLE_META[next.role].home))
    toast.success(`Signed in as ${u.name}`, { description: `${ROLE_META[u.role].label} demo account` })
    onDone?.()
  }

  return (
    <div className={cn('grid gap-2', !compact && 'sm:grid-cols-3')}>
      {DEMO_ACCOUNTS.map((acc) => {
        const Icon = acc.icon
        const active = user?.email === acc.email
        return (
          <button
            key={acc.email}
            onClick={() => go(acc)}
            className={cn(
              'group flex items-start gap-3 rounded-xl border p-3 text-left transition',
              active ? 'border-forest-600 bg-forest-50' : 'border-sand-200 bg-white hover:border-forest-300 hover:bg-sand-50',
            )}
          >
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', active ? 'bg-forest-700 text-cream' : 'bg-sand-100 text-forest-700')}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink-800">{ROLE_META[acc.role].label}</span>
              <span className="block truncate text-xs text-ink-400">{acc.blurb}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
