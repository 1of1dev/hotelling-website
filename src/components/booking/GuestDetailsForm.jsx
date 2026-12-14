import { useForm } from 'react-hook-form'
import { Building2, CreditCard, Lock, ShieldCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/form'
import { DemoTag } from '@/components/common/misc'
import { formatPKR } from '@/utils/format'
import { cn } from '@/utils/cn'

const PAYMENT_OPTIONS = [
  { value: 'pay-at-property', icon: Building2, title: 'Pay at property', text: 'Pay by cash or card when you check in. Nothing is charged now.' },
  { value: 'online-demo', icon: CreditCard, title: 'Online payment', text: 'Demo only — simulates a prepaid booking. No card details are collected and no payment is processed.', demo: true },
]

export const PHONE_RE = /^\+?[0-9\s-]{10,16}$/
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Step 3: guest details, payment choice and confirmation. */
export function GuestDetailsForm({ defaultValues, total, onSubmit, submitting, user }) {
  const location = useLocation()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: { paymentMethod: 'pay-at-property', ...defaultValues }, mode: 'onTouched' })
  const payment = watch('paymentMethod')

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-sans text-lg font-semibold text-ink-900">Guest details</h2>
          {!user && (
            <p className="text-sm text-ink-400">
              Have an account? <Link to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} className="font-semibold text-forest-700 hover:underline">Sign in</Link> to prefill
            </p>
          )}
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Full name" required error={errors.name?.message} className="sm:col-span-2">
            {(p) => <Input {...p} autoComplete="name" placeholder="e.g. Ayesha Khan" {...register('name', { required: 'Please enter the lead guest’s full name', minLength: { value: 3, message: 'Name looks too short' } })} />}
          </Field>
          <Field label="Email" required error={errors.email?.message} hint="Your confirmation is sent here (simulated)">
            {(p) => <Input {...p} type="email" autoComplete="email" placeholder="you@example.com" {...register('email', { required: 'Please enter your email', pattern: { value: EMAIL_RE, message: 'Enter a valid email address' } })} />}
          </Field>
          <Field label="Phone number" required error={errors.phone?.message} hint="For arrival coordination">
            {(p) => <Input {...p} type="tel" autoComplete="tel" placeholder="+92 3XX XXXXXXX" {...register('phone', { required: 'Please enter a phone number', pattern: { value: PHONE_RE, message: 'Enter a valid phone number (10–16 digits)' } })} />}
          </Field>
          <Field label="Special requests" hint="Optional — e.g. late arrival, baby cot, anniversary" className="sm:col-span-2">
            {(p) => <Textarea {...p} rows={3} maxLength={400} {...register('specialRequests')} />}
          </Field>
        </div>
      </div>

      <fieldset className="rounded-3xl border border-sand-200 bg-white p-6 shadow-soft">
        <legend className="sr-only">Payment method</legend>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Payment method</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {PAYMENT_OPTIONS.map(({ value, icon: Icon, title, text, demo }) => (
            <label
              key={value}
              className={cn(
                'flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition',
                payment === value ? 'border-forest-700 bg-forest-50/60' : 'border-sand-200 hover:border-forest-300',
              )}
            >
              <input type="radio" value={value} {...register('paymentMethod')} className="mt-1 h-4 w-4 accent-forest-700" />
              <span>
                <span className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <Icon className="h-4 w-4 text-forest-600" /> {title} {demo && <DemoTag />}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-ink-500">{text}</span>
              </span>
            </label>
          ))}
        </div>
        {payment === 'online-demo' && (
          <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            <Lock className="h-4 w-4 shrink-0" /> This prototype never processes real payments. The booking will be marked “Paid (demo)” for demonstration purposes only.
          </p>
        )}
      </fieldset>

      <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-soft">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-600">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-forest-700" aria-invalid={errors.terms ? true : undefined} {...register('terms', { required: 'Please accept the booking terms to continue' })} />
          <span>I agree to the booking terms: check-in from 2:00 pm, check-out by 12:00 noon, free cancellation up to 72 hours before arrival.</span>
        </label>
        {errors.terms && <p role="alert" className="mt-2 text-xs font-medium text-red-600">{errors.terms.message}</p>}
        <div className="mt-5 flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-ink-400"><ShieldCheck className="h-4 w-4 text-forest-600" /> Instant confirmation · your details stay in this browser (demo)</p>
          <Button type="submit" size="lg" loading={submitting}>
            {submitting ? 'Confirming…' : `Confirm booking · ${formatPKR(total)}`}
          </Button>
        </div>
      </div>
    </form>
  )
}
