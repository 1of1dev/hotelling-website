import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Check, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/form'
import { useAuth } from '@/context/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { EMAIL_RE, PHONE_RE } from '@/components/booking/GuestDetailsForm'
import { AuthShell } from './AuthShell'
import { landingFor } from './LoginPage'

export default function RegisterPage() {
  useDocumentTitle('Create account')
  const { register: signUp } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { register, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm({ mode: 'onTouched' })

  const onSubmit = async (data) => {
    try {
      const user = await signUp(data)
      toast.success('Account created', { description: 'Bookings made with your email now appear in My Bookings.' })
      navigate(landingFor(user, params.get('next')), { replace: true })
    } catch (e) {
      setError('email', { message: e.message })
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Manage bookings, request changes and get faster check-in."
      aside={
        <ul className="space-y-3 text-lg">
          {['See all your stays in one place', 'Request cancellations online', 'Faster booking with saved details', 'Stay reminders (simulated email & WhatsApp)'].map((t) => (
            <li key={t} className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-400 text-forest-950"><Check className="h-4 w-4" /></span>{t}</li>
          ))}
        </ul>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Full name" required error={errors.name?.message}>
          {(p) => <Input {...p} autoComplete="name" {...register('name', { required: 'Please enter your name', minLength: { value: 3, message: 'Name looks too short' } })} />}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" required error={errors.email?.message}>
            {(p) => <Input {...p} type="email" autoComplete="email" {...register('email', { required: 'Please enter your email', pattern: { value: EMAIL_RE, message: 'Enter a valid email' } })} />}
          </Field>
          <Field label="Phone" required error={errors.phone?.message}>
            {(p) => <Input {...p} type="tel" autoComplete="tel" placeholder="+92 3XX XXXXXXX" {...register('phone', { required: 'Please enter your phone', pattern: { value: PHONE_RE, message: 'Enter a valid phone number' } })} />}
          </Field>
        </div>
        <Field label="Password" required error={errors.password?.message} hint="At least 8 characters, including a number">
          {(p) => <Input {...p} type="password" autoComplete="new-password" {...register('password', { required: 'Please choose a password', minLength: { value: 8, message: 'Use at least 8 characters' }, pattern: { value: /\d/, message: 'Include at least one number' } })} />}
        </Field>
        <Field label="Confirm password" required error={errors.confirm?.message}>
          {(p) => <Input {...p} type="password" autoComplete="new-password" {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />}
        </Field>
        <p className="rounded-xl bg-sand-100 p-3 text-xs text-ink-500">Demo account: stored only in this browser’s localStorage. Do not use a real password.</p>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}><UserPlus className="h-4 w-4" /> Create account</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500">
        Already have an account? <Link to="/login" className="font-semibold text-forest-700 hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  )
}
