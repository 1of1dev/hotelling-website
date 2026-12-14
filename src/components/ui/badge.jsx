import { cn } from '@/utils/cn'

const tones = {
  neutral: 'bg-sand-100 text-ink-600 ring-sand-200',
  green: 'bg-forest-50 text-forest-700 ring-forest-200',
  gold: 'bg-gold-200/40 text-gold-600 ring-gold-300/60',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
  dark: 'bg-forest-900/80 text-cream ring-white/10 backdrop-blur',
}

export function Badge({ tone = 'neutral', className, children, dot }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
