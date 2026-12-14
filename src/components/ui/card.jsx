import { cn } from '@/utils/cn'

export function Card({ className, ...props }) {
  return <div className={cn('rounded-2xl border border-sand-200/70 bg-white shadow-soft', className)} {...props} />
}

export function CardHeader({ title, description, action, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 border-b border-sand-100 px-5 py-4', className)}>
      <div>
        <h3 className="font-sans text-base font-semibold text-ink-800">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-ink-400">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function CardBody({ className, ...props }) {
  return <div className={cn('p-5', className)} {...props} />
}
