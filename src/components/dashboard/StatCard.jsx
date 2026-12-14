import { cn } from '@/utils/cn'
import { Skeleton } from '@/components/common/misc'

const tones = {
  green: 'bg-forest-50 text-forest-700',
  gold: 'bg-gold-200/40 text-gold-600',
  blue: 'bg-sky-50 text-sky-700',
  red: 'bg-red-50 text-red-600',
  violet: 'bg-violet-50 text-violet-700',
  amber: 'bg-amber-50 text-amber-700',
}

export function StatCard({ icon: Icon, label, value, sub, tone = 'green', loading, onClick }) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp onClick={onClick} className={cn('rounded-2xl border border-sand-200/70 bg-white p-5 text-left shadow-soft', onClick && 'transition hover:-translate-y-0.5 hover:shadow-lift')}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-500">{label}</p>
        {Icon && (
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', tones[tone])}>
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}
      </div>
      {loading ? <Skeleton className="mt-3 h-8 w-24" /> : <p className="mt-2 text-[1.7rem] leading-tight font-bold tracking-tight text-ink-900">{value}</p>}
      {sub && <p className="mt-1 text-xs text-ink-400">{sub}</p>}
    </Comp>
  )
}
