import { Check } from 'lucide-react'
import { cn } from '@/utils/cn'

export const STEPS = [
  { n: 1, title: 'Search', sub: 'Dates & guests' },
  { n: 2, title: 'Select room', sub: 'Live availability' },
  { n: 3, title: 'Confirm', sub: 'Guest details' },
]

export function BookingSteps({ current, onStep }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-4" aria-label="Booking progress">
      {STEPS.map((s, i) => {
        const done = s.n < current
        const active = s.n === current
        return (
          <li key={s.n} className="flex flex-1 items-center gap-2 sm:gap-4">
            <button
              type="button"
              disabled={!done}
              onClick={() => done && onStep(s.n)}
              aria-current={active ? 'step' : undefined}
              className={cn('flex items-center gap-3 text-left', done && 'cursor-pointer')}
            >
              <span
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition',
                  done && 'border-forest-700 bg-forest-700 text-cream',
                  active && 'border-gold-400 bg-gold-400 text-forest-950 shadow-[0_0_0_6px_rgba(201,168,92,0.2)]',
                  !done && !active && 'border-sand-300 bg-white text-ink-400',
                )}
              >
                {done ? <Check className="h-5 w-5" /> : s.n}
              </span>
              <span className="hidden sm:block">
                <span className={cn('block text-sm font-semibold', active || done ? 'text-ink-900' : 'text-ink-400')}>{s.title}</span>
                <span className="block text-xs text-ink-400">{s.sub}</span>
              </span>
            </button>
            {i < STEPS.length - 1 && <span className={cn('h-0.5 flex-1 rounded-full', done ? 'bg-forest-600' : 'bg-sand-200')} />}
          </li>
        )
      })}
    </ol>
  )
}
