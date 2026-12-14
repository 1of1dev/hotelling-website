import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('h-9 w-9', className)} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#1d3829" />
      <path d="M10 46 L26 22 L34 33 L40 25 L54 46 Z" fill="#c9a85c" />
      <path d="M26 22 L30.5 28.7 L27 31 L23.5 27.2 Z" fill="#faf7f2" />
    </svg>
  )
}

export function Logo({ light, className, to = '/' }) {
  return (
    <Link to={to} className={cn('flex items-center gap-2.5', className)} aria-label="Murree Hills Resort home">
      <LogoMark />
      <div className="leading-none">
        <div className={cn('font-serif text-[1.35rem] font-bold tracking-tight', light ? 'text-cream' : 'text-forest-900')}>
          Murree Hills
        </div>
        <div className={cn('mt-0.5 text-[9px] font-semibold tracking-[0.3em] uppercase', light ? 'text-gold-300' : 'text-gold-500')}>
          Resort &amp; Spa
        </div>
      </div>
    </Link>
  )
}
