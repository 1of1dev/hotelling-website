import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Phone, X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { BRAND } from '@/data/siteContent'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'
import { Logo } from './Logo'
import { UserMenu } from './UserMenu'
import { NotificationBell } from './NotificationBell'

export const NAV_LINKS = [
  { to: '/rooms', label: 'Rooms & Suites' },
  { to: '/packages', label: 'Experiences' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const overHero = pathname === '/' || pathname === '/packages' || pathname === '/about'
  const transparent = overHero && !scrolled && !mobileOpen

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the drawer on navigation (adjusting state during render, per React docs)
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMobileOpen(false)
  }

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        transparent ? 'bg-gradient-to-b from-black/40 to-transparent' : 'border-b border-sand-200/70 bg-cream/90 shadow-sm backdrop-blur-xl',
      )}
    >
      <nav className="container-page flex h-[76px] items-center justify-between gap-6" aria-label="Main">
        <Logo light={transparent} />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-lg px-3.5 py-2 text-sm font-medium transition',
                    transparent ? 'text-cream/85 hover:text-white' : 'text-ink-600 hover:text-forest-800',
                    isActive && (transparent ? 'text-white' : 'text-forest-800'),
                    isActive && 'after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold-400',
                  )
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <a href={BRAND.phoneHref} className={cn('mr-2 hidden items-center gap-2 text-sm font-medium 2xl:flex', transparent ? 'text-cream/85' : 'text-ink-500')}>
            <Phone className="h-4 w-4" /> {BRAND.phone}
          </a>
          {user ? (
            <>
              <NotificationBell light={transparent} viewAllTo={user.role === 'admin' ? '/admin/notifications' : user.role === 'receptionist' ? '/reception/notifications' : null} />
              <UserMenu light={transparent} />
            </>
          ) : (
            <Link
              to="/login"
              className={cn('hidden rounded-xl px-3.5 py-2 text-sm font-semibold transition sm:block', transparent ? 'text-cream hover:bg-white/10' : 'text-forest-800 hover:bg-sand-100')}
            >
              Sign in
            </Link>
          )}
          <Button to="/book" variant={transparent ? 'gold' : 'primary'} className="ml-1 hidden sm:inline-flex">
            Book your stay
          </Button>
          <button
            className={cn('ml-1 flex h-10 w-10 items-center justify-center rounded-xl lg:hidden', transparent ? 'text-cream' : 'text-forest-900')}
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-sand-200 bg-cream lg:hidden"
          >
            <div className="container-page flex flex-col gap-1 py-4">
              {NAV_LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} className={({ isActive }) => cn('rounded-xl px-4 py-3 text-base font-medium', isActive ? 'bg-forest-50 text-forest-800' : 'text-ink-700')}>
                  {l.label}
                </NavLink>
              ))}
              {!user && (
                <NavLink to="/login" className="rounded-xl px-4 py-3 text-base font-medium text-ink-700">
                  Sign in
                </NavLink>
              )}
              <Button to="/book" size="lg" className="mt-2">
                Book your stay
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
