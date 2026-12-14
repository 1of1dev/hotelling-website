import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, Users } from 'lucide-react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { LIMITS } from '@/utils/bookingParams'
import { pluralize } from '@/utils/format'
import { cn } from '@/utils/cn'

function Stepper({ label, hint, value, onChange, range }) {
  const [min, max] = range
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-semibold text-ink-800">{label}</p>
        <p className="text-xs text-ink-400">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 text-ink-600 transition hover:border-forest-500 disabled:opacity-30">
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">{value}</span>
        <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 text-ink-600 transition hover:border-forest-500 disabled:opacity-30">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export function guestSummary({ adults, children, rooms }) {
  return `${pluralize(adults, 'adult')}${children ? `, ${pluralize(children, 'child', 'children')}` : ''} · ${pluralize(rooms, 'room')}`
}

export function GuestPicker({ value, onChange, className, buttonClassName }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useClickOutside(open, close)
  const set = (k) => (v) => onChange({ ...value, [k]: v })

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Guests: ${guestSummary(value)}`}
        className={cn('flex h-11 w-full items-center gap-2 rounded-xl border border-sand-200 bg-white px-3.5 text-left text-sm text-ink-800 transition hover:border-forest-300', buttonClassName)}
      >
        <Users className="h-4 w-4 shrink-0 text-forest-600" />
        <span className="truncate">{guestSummary(value)}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-sand-200 bg-white px-4 py-1 shadow-lift"
          >
            <div className="divide-y divide-sand-100">
              <Stepper label="Adults" hint="Ages 13+" value={value.adults} onChange={set('adults')} range={LIMITS.adults} />
              <Stepper label="Children" hint="Ages 0–12" value={value.children} onChange={set('children')} range={LIMITS.children} />
              <Stepper label="Rooms" hint="Same room type" value={value.rooms} onChange={set('rooms')} range={LIMITS.rooms} />
            </div>
            <button type="button" onClick={close} className="mb-2 w-full rounded-lg bg-sand-100 py-2 text-sm font-semibold text-forest-800 hover:bg-sand-200">
              Done
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
