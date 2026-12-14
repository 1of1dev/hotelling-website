import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Search } from 'lucide-react'
import { addDays, nightsBetween, today, validateStay } from '@/utils/dates'
import { defaultSearch, searchToQuery } from '@/utils/bookingParams'
import { pluralize } from '@/utils/format'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'
import { GuestPicker } from './GuestPicker'

function DateField({ id, label, value, min, onChange, dark }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={cn('mb-1.5 block text-[11px] font-semibold tracking-[0.14em] uppercase', dark ? 'text-ink-400' : 'text-ink-400')}>
        {label}
      </label>
      <div className="relative">
        <CalendarDays className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-forest-600" />
        <input
          id={id}
          type="date"
          value={value}
          min={min}
          required
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full rounded-xl border border-sand-200 bg-white pr-2 pl-10 text-sm text-ink-800 transition hover:border-forest-300 focus:border-forest-500 focus:ring-4 focus:ring-forest-500/10 focus:outline-none"
        />
      </div>
    </div>
  )
}

/**
 * Step 1 search widget. Used in the hero, the booking page and room pages.
 * `onSearch` overrides the default behaviour of navigating to /book.
 */
export function BookingSearchForm({ initial, onSearch, variant = 'hero', submitLabel = 'Search availability', extraQuery, className }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({ ...defaultSearch(), ...initial }))
  const [error, setError] = useState(null)
  const nights = nightsBetween(form.checkIn, form.checkOut)

  const setCheckIn = (checkIn) => {
    // Keep check-out after check-in automatically
    const checkOut = form.checkOut <= checkIn ? addDays(checkIn, 1) : form.checkOut
    setForm({ ...form, checkIn, checkOut })
    setError(null)
  }

  const submit = (e) => {
    e.preventDefault()
    const err = validateStay(form.checkIn, form.checkOut)
    if (err) return setError(err)
    if (onSearch) onSearch(form)
    else navigate(`/book?${searchToQuery(form, { step: 2, ...extraQuery })}`)
  }

  const isHero = variant === 'hero'
  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn(
        isHero && 'rounded-3xl border border-white/30 bg-white/95 p-4 shadow-lift backdrop-blur-xl md:p-5',
        variant === 'panel' && 'rounded-3xl border border-sand-200 bg-white p-5 shadow-soft md:p-6',
        className,
      )}
      aria-label="Check availability"
    >
      <div className={cn('grid gap-3', variant === 'stacked' ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-[1fr_1fr_1.25fr_auto]')}>
        <DateField id={`${variant}-checkin`} label="Check-in" value={form.checkIn} min={today()} onChange={setCheckIn} />
        <DateField
          id={`${variant}-checkout`}
          label="Check-out"
          value={form.checkOut}
          min={addDays(form.checkIn || today(), 1)}
          onChange={(checkOut) => {
            setForm({ ...form, checkOut })
            setError(null)
          }}
        />
        <div className={cn(variant !== 'stacked' && 'col-span-2 lg:col-span-1')}>
          <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Guests & rooms</span>
          <GuestPicker value={form} onChange={(v) => setForm({ ...form, ...v })} />
        </div>
        <div className={cn('flex items-end', variant !== 'stacked' && 'col-span-2 lg:col-span-1')}>
          <Button type="submit" size="lg" className="h-11 w-full lg:px-6">
            <Search className="h-4 w-4" /> {submitLabel}
          </Button>
        </div>
      </div>
      <div className="mt-3 flex min-h-5 flex-wrap items-center justify-between gap-2 px-1 text-xs">
        {error ? (
          <p role="alert" className="font-medium text-red-600">{error}</p>
        ) : (
          <p className="text-ink-400">
            {nights > 0 ? `${pluralize(nights, 'night')} · ` : ''}Free cancellation up to 72 hours before arrival
          </p>
        )}
        {isHero && <p className="hidden font-semibold text-forest-700 sm:block">Best rate guaranteed when booking direct</p>}
      </div>
    </form>
  )
}
