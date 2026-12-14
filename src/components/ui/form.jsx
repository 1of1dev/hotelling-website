import { forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'

const fieldBase =
  'w-full rounded-xl border border-sand-200 bg-white px-3.5 text-sm text-ink-800 placeholder:text-ink-300 transition focus:border-forest-500 focus:ring-4 focus:ring-forest-500/10 focus:outline-none disabled:bg-sand-50 disabled:text-ink-400 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:ring-red-500/10'

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn(fieldBase, 'h-11', className)} {...props} />
})

export const Textarea = forwardRef(function Textarea({ className, rows = 4, ...props }, ref) {
  return <textarea ref={ref} rows={rows} className={cn(fieldBase, 'resize-none py-3', className)} {...props} />
})

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <div className="relative">
      <select ref={ref} className={cn(fieldBase, 'h-11 cursor-pointer appearance-none pr-9', className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-400" />
    </div>
  )
})

export function Label({ className, ...props }) {
  return <label className={cn('mb-1.5 block text-sm font-medium text-ink-700', className)} {...props} />
}

/**
 * Field wrapper: label + control + error/hint. The child receives the generated id
 * via render-prop so labels are always correctly associated.
 */
export function Field({ label, error, hint, required, className, children }) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={id}>
          {label}
          {required && <span className="ml-0.5 text-gold-500">*</span>}
        </Label>
      )}
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-err` : undefined })}
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ink-400">{hint}</p>
      ) : null}
    </div>
  )
}

export function Checkbox({ label, className, ...props }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-2.5 text-sm text-ink-700', className)}>
      <input
        type="checkbox"
        className="h-4 w-4 cursor-pointer rounded border-sand-300 accent-forest-700"
        {...props}
      />
      {label}
    </label>
  )
}
