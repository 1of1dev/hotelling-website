import { Link } from 'react-router-dom'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { BRAND } from '@/data/siteContent'
import { Logo } from './Logo'

const COLUMNS = [
  {
    title: 'Stay',
    links: [
      { to: '/rooms', label: 'Rooms & Suites' },
      { to: '/rooms/premium-cottage', label: 'Cottages' },
      { to: '/rooms/luxury-mountain-villa', label: 'Mountain Villa' },
      { to: '/book', label: 'Book a stay' },
    ],
  },
  {
    title: 'Discover',
    links: [
      { to: '/packages', label: 'Experiences & Packages' },
      { to: '/gallery', label: 'Gallery' },
      { to: '/about', label: 'Our story' },
      { to: '/contact', label: 'Contact & directions' },
    ],
  },
  {
    title: 'Guests',
    links: [
      { to: '/account/bookings', label: 'My bookings' },
      { to: '/login', label: 'Sign in' },
      { to: '/register', label: 'Create account' },
      { to: '/contact#faq', label: 'FAQs' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-forest-950 text-cream/70">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            A boutique mountain retreat among the pines of Murree — where misty mornings, warm hospitality and the quiet of the Galiyat come together.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" /> {BRAND.address}
            </li>
            <li>
              <a href={BRAND.phoneHref} className="flex gap-3 hover:text-cream">
                <Phone className="h-4 w-4 text-gold-400" /> {BRAND.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND.email}`} className="flex gap-3 hover:text-cream">
                <Mail className="h-4 w-4 text-gold-400" /> {BRAND.email}
              </a>
            </li>
            <li>
              <a href={BRAND.whatsappHref} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-cream">
                <MessageCircle className="h-4 w-4 text-gold-400" /> WhatsApp {BRAND.whatsapp}
              </a>
            </li>
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase">{col.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="transition hover:text-cream">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-cream/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Murree Hills Resort · Client demonstration prototype. Contact details are placeholders.</p>
          <p>Staff demo: <Link to="/login" className="text-gold-300 hover:underline">admin &amp; reception sign-in</Link></p>
        </div>
      </div>
    </footer>
  )
}
