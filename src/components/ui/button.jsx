import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

const variants = {
  primary: 'bg-forest-800 text-cream hover:bg-forest-700 shadow-sm',
  gold: 'bg-gold-400 text-forest-950 hover:bg-gold-300 shadow-sm',
  outline: 'border border-forest-800/20 bg-transparent text-forest-800 hover:bg-forest-800/5',
  'outline-light': 'border border-white/40 bg-white/5 text-white backdrop-blur hover:bg-white/15',
  ghost: 'text-forest-800 hover:bg-forest-800/5',
  subtle: 'bg-sand-100 text-forest-800 hover:bg-sand-200',
  danger: 'bg-red-700 text-white hover:bg-red-800',
  'danger-outline': 'border border-red-200 text-red-700 hover:bg-red-50',
  link: 'text-forest-700 underline-offset-4 hover:underline px-0 h-auto',
}

const sizes = {
  sm: 'h-9 px-3.5 text-sm rounded-lg gap-1.5',
  md: 'h-11 px-5 text-sm rounded-xl gap-2',
  lg: 'h-13 px-7 text-base rounded-xl gap-2',
  icon: 'h-10 w-10 rounded-xl',
  'icon-sm': 'h-8 w-8 rounded-lg',
}

export function buttonClasses({ variant = 'primary', size = 'md', className } = {}) {
  return cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  )
}

/**
 * Button following shadcn/ui conventions. Pass `to` to render a router Link,
 * or `href` for an external anchor.
 */
export const Button = forwardRef(function Button(
  { variant, size, className, loading, children, to, href, type = 'button', ...props },
  ref,
) {
  const classes = buttonClasses({ variant, size, className })
  const content = (
    <>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </>
  )
  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }
  if (href) {
    return (
      <a ref={ref} href={href} className={classes} target="_blank" rel="noreferrer" {...props}>
        {content}
      </a>
    )
  }
  return (
    <button ref={ref} type={type} className={classes} disabled={loading || props.disabled} {...props}>
      {content}
    </button>
  )
})
