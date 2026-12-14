import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Eye, EyeOff, Info, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/form'
import { DEMO_ACCOUNTS } from '@/components/layout/RoleSwitcher'
import { useAuth } from '@/context/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { DEMO_PASSWORD, ROLE_META } from '@/data/mockUsers'
import { cn } from '@/utils/cn'
import { AuthShell } from './AuthShell'

/** Where to land after sign-in: the requested page if the role allows it, else the role's home. */
export function landingFor(user, next) {
  // Only same-site paths: reject absolute URLs and protocol-relative //host redirects
  if (next && next.startsWith('/') && !next.startsWith('//')) {
    const allowed =
      (next.startsWith('/admin') && user.role === 'admin') ||
      (next.startsWith('/reception') && ['admin', 'receptionist'].includes(user.role)) ||
      (next.startsWith('/account') && user.role === 'customer') ||
      !/^\/(admin|reception|account)/.test(next)
    if (allowed) return next
  }
  return ROLE_META[user.role].home
}

export default function LoginPage() {
  useDocumentTitle('Sign in')
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next')
  const [show, setShow] = useState(false)
  const [error, setError] = useState(null)
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async ({ email, password }) => {
    setError(null)
    try {
      const user = await login(email, password)
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`)
      navigate(landingFor(user, next), { replace: true })
    } catch (e) {
      setError(e.message)
    }
  }

  const fill = (email) => {
    setValue('email', email, { shouldValidate: true })
    setValue('password', DEMO_PASSWORD, { shouldValidate: true })
    setError(null)
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your stays — or explore the staff dashboards with a demo account.">
      <div className="mb-6 rounded-2xl border border-gold-300/60 bg-gold-200/25 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink-800"><Info className="h-4 w-4 text-gold-600" /> Demo accounts · password <code className="rounded bg-white px-1.5 py-0.5 text-xs">{DEMO_PASSWORD}</code></p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((a) => {
            const Icon = a.icon
            return (
              <button key={a.email} type="button" onClick={() => fill(a.email)} className="flex items-center gap-2 rounded-xl border border-sand-200 bg-white px-3 py-2 text-left text-xs transition hover:border-forest-400">
                <Icon className="h-4 w-4 shrink-0 text-forest-600" />
                <span>
                  <span className="block font-semibold text-ink-800">{ROLE_META[a.role].label}</span>
                  <span className="block text-ink-400">{a.email.split('@')[0]}@…</span>
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-[11px] text-ink-400">Click to fill the form, then sign in. Demo credentials only — this is not real security.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
        <Field label="Email" error={errors.email?.message}>
          {(p) => <Input {...p} type="email" autoComplete="username" placeholder="you@example.com" {...register('email', { required: 'Please enter your email' })} />}
        </Field>
        <Field label="Password" error={errors.password?.message}>
          {(p) => (
            <div className="relative">
              <Input {...p} type={show ? 'text' : 'password'} autoComplete="current-password" className="pr-11" {...register('password', { required: 'Please enter your password' })} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-400 hover:text-ink-700">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          <LogIn className="h-4 w-4" /> Sign in
        </Button>
      </form>
      <p className={cn('mt-6 text-center text-sm text-ink-500')}>
        New to Murree Hills? <Link to={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-forest-700 hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  )
}
