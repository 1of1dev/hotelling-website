import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { Badge } from '@/components/ui/badge'
import { BOOKING_STATUS } from '@/services/bookingService'

export function SectionHeading({ eyebrow, title, description, align = 'center', light, className, action }) {
  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-3 md:mb-12',
        align === 'center' ? 'items-center text-center' : 'items-start md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cn(align === 'center' && 'flex flex-col items-center')}>
        {eyebrow && <p className={cn('eyebrow mb-3', light && 'text-gold-300')}>{eyebrow}</p>}
        <h2 className={cn('max-w-2xl text-4xl leading-[1.05] font-semibold md:text-5xl', light ? 'text-cream' : 'text-forest-900')}>
          {title}
        </h2>
        {description && (
          <p className={cn('mt-4 max-w-xl text-base leading-relaxed', light ? 'text-cream/75' : 'text-ink-500')}>
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

export function Reveal({ children, delay = 0, className, y = 24 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand-300 bg-sand-50/60 px-6 py-14 text-center', className)}>
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-forest-600 shadow-soft">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="font-sans text-base font-semibold text-ink-800">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-ink-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

const statusTone = {
  pending: 'amber',
  confirmed: 'green',
  'checked-in': 'blue',
  'checked-out': 'neutral',
  cancelled: 'red',
  'cancellation-requested': 'violet',
}

export function StatusBadge({ status }) {
  return (
    <Badge tone={statusTone[status] || 'neutral'} dot>
      {BOOKING_STATUS[status]?.label || status}
    </Badge>
  )
}

export function Skeleton({ className }) {
  return <div className={cn('skeleton', className)} />
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-sans text-2xl font-bold tracking-tight text-ink-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function DemoTag({ className, children = 'Demo' }) {
  return (
    <span className={cn('rounded-md bg-gold-200/50 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-gold-600 uppercase', className)}>
      {children}
    </span>
  )
}
