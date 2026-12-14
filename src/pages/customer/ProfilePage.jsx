import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/form'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getBookingsForEmail } from '@/services/bookingService'
import { PHONE_RE } from '@/components/booking/GuestDetailsForm'
import { formatPKR } from '@/utils/format'

export default function ProfilePage() {
  useDocumentTitle('My profile')
  const { user, updateProfile } = useAuth()
  const { data: bookings = [] } = useQuery(() => getBookingsForEmail(user.email), [user.email], { watch: ['bookings'] })
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty }, reset } = useForm({ defaultValues: { name: user.name, phone: user.phone || '', city: user.city || '' } })

  const onSubmit = async (data) => {
    const u = await updateProfile(data)
    reset({ name: u.name, phone: u.phone, city: u.city })
    toast.success('Profile updated')
  }

  const stays = bookings.filter((b) => b.status === 'checked-out').length
  const nights = bookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.pricing.nights, 0)
  const spend = bookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.pricing.total, 0)

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-3xl border border-sand-200 bg-white p-6 shadow-soft md:p-8">
        <h2 className="font-sans text-lg font-semibold text-ink-900">Personal details</h2>
        <p className="mt-1 text-sm text-ink-400">Used to prefill your bookings.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Full name" required error={errors.name?.message} className="sm:col-span-2">
            {(p) => <Input {...p} {...register('name', { required: 'Name is required' })} />}
          </Field>
          <Field label="Email" hint="Email is your login and can’t be changed in the demo">
            {(p) => <Input {...p} value={user.email} disabled readOnly />}
          </Field>
          <Field label="Phone" required error={errors.phone?.message}>
            {(p) => <Input {...p} type="tel" {...register('phone', { required: 'Phone is required', pattern: { value: PHONE_RE, message: 'Enter a valid phone number' } })} />}
          </Field>
          <Field label="City">
            {(p) => <Input {...p} placeholder="e.g. Lahore" {...register('city')} />}
          </Field>
        </div>
        <div className="mt-8 flex justify-end">
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}><Save className="h-4 w-4" /> Save changes</Button>
        </div>
      </form>
      <aside className="h-fit rounded-3xl bg-forest-900 p-6 text-cream shadow-soft">
        <p className="eyebrow text-gold-300">Your mountain story</p>
        <dl className="mt-5 space-y-4">
          {[['Bookings', bookings.length], ['Completed stays', stays], ['Nights booked', nights], ['Total value', formatPKR(spend)]].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between border-b border-white/10 pb-3">
              <dt className="text-sm text-cream/70">{k}</dt>
              <dd className="font-serif text-2xl font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-xs text-cream/60">Member status: {bookings.length >= 2 ? 'Returning guest ✦' : 'Welcome guest'}</p>
      </aside>
    </div>
  )
}
