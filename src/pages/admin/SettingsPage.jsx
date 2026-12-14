import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Database, RefreshCw, Save, Zap } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/form'
import { PageHeader, Skeleton } from '@/components/common/misc'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getSettings, updateSettings } from '@/services/settingsService'
import { logActivity } from '@/services/notificationService'
import { readRaw, resetDemoData } from '@/services/db'
import { formatDateTime } from '@/utils/dates'
import { Toggle } from './RoomsManager'

const AUTOMATIONS = [
  ['autoConfirmOnline', 'Auto-confirm website bookings', 'Instantly confirm when inventory is available (otherwise bookings wait as Pending).'],
  ['sendGuestEmails', 'Guest confirmation emails', 'Simulated — logs a confirmation “email” to the guest’s notifications.'],
  ['sendWhatsappReminders', 'WhatsApp check-in reminders', 'Simulated — queues a reminder 2 days before arrival.'],
  ['notifyReception', 'Notify reception of new bookings', 'Shows a new-booking alert in the staff notification center.'],
]

function SettingsForm({ settings }) {
  const { user } = useAuth()
  const [flags, setFlags] = useState(() => Object.fromEntries(AUTOMATIONS.map(([k]) => [k, settings[k]])))
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { ...settings, taxRate: settings.taxRate * 100, serviceRate: settings.serviceRate * 100 },
  })

  const onSubmit = async (v) => {
    await updateSettings({ hotelName: v.hotelName, email: v.email, phone: v.phone, checkInTime: v.checkInTime, checkOutTime: v.checkOutTime, taxRate: Number(v.taxRate) / 100, serviceRate: Number(v.serviceRate) / 100, ...flags })
    logActivity(user.name, 'Updated hotel settings')
    toast.success('Settings saved', { description: 'New tax/service rates apply to new bookings.' })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader title="Property details" />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Hotel name" className="sm:col-span-2" error={errors.hotelName?.message}>{(p) => <Input {...p} {...register('hotelName', { required: 'Required' })} />}</Field>
          <Field label="Reservations email">{(p) => <Input {...p} type="email" {...register('email')} />}</Field>
          <Field label="Reservations phone">{(p) => <Input {...p} {...register('phone')} />}</Field>
          <Field label="Check-in time">{(p) => <Input {...p} type="time" {...register('checkInTime')} />}</Field>
          <Field label="Check-out time">{(p) => <Input {...p} type="time" {...register('checkOutTime')} />}</Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Pricing rules" description="Used by the booking flow, dashboards and concierge" />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="GST / tax rate (%)" error={errors.taxRate?.message}>{(p) => <Input {...p} type="number" step="0.5" {...register('taxRate', { validate: (x) => (x >= 0 && x <= 30) || '0–30%' })} />}</Field>
          <Field label="Service charge (%)" error={errors.serviceRate?.message}>{(p) => <Input {...p} type="number" step="0.5" {...register('serviceRate', { validate: (x) => (x >= 0 && x <= 20) || '0–20%' })} />}</Field>
          <p className="text-xs text-ink-400 sm:col-span-2">Room prices are edited per category under Rooms & Inventory. Existing bookings keep the price they were booked at.</p>
        </CardBody>
      </Card>
      <Card className="xl:col-span-2">
        <CardHeader title="Automation" description="Simulated workflows — nothing is actually sent" action={<Zap className="h-4 w-4 text-gold-500" />} />
        <CardBody className="divide-y divide-sand-100 p-0">
          {AUTOMATIONS.map(([key, title, text]) => (
            <div key={key} className="flex items-center justify-between gap-6 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-ink-800">{title}</p>
                <p className="text-xs text-ink-400">{text}</p>
              </div>
              <Toggle checked={flags[key]} label={title} onChange={() => setFlags((f) => ({ ...f, [key]: !f[key] }))} />
            </div>
          ))}
        </CardBody>
      </Card>
      <div className="flex justify-end xl:col-span-2">
        <Button type="submit" size="lg" loading={isSubmitting}><Save className="h-4 w-4" /> Save settings</Button>
      </div>
    </form>
  )
}

export default function SettingsPage() {
  useDocumentTitle('Settings')
  const { data, loading } = useQuery(getSettings, [], { watch: ['settings'] })
  const [confirmReset, setConfirmReset] = useState(false)
  const seededAt = readRaw('seededAt')

  return (
    <>
      <PageHeader title="Settings" description="Hotel configuration, pricing rules and automation preferences." />
      {loading ? <Skeleton className="h-96 rounded-2xl" /> : <SettingsForm key={JSON.stringify(data)} settings={data} />}
      <Card className="mt-6 border-red-100">
        <CardHeader title="Demo data" description={seededAt ? `Seeded ${formatDateTime(seededAt)} · stored in this browser’s localStorage` : 'Stored in localStorage'} action={<Database className="h-4 w-4 text-ink-300" />} />
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm text-ink-500">Reset restores the original rooms, packages, 29 sample bookings, customers and notifications — removing everything created during demos. Handy before a client presentation.</p>
          <Button variant="danger-outline" onClick={() => setConfirmReset(true)}><RefreshCw className="h-4 w-4" /> Reset demo data</Button>
        </CardBody>
      </Card>
      <Dialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        size="sm"
        title="Reset all demo data?"
        footer={<><Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button><Button variant="danger" onClick={() => { resetDemoData(); setConfirmReset(false); toast.success('Demo data restored') }}>Reset data</Button></>}
      >
        <p className="text-sm text-ink-600">All bookings, rooms, accounts and settings created or changed in this browser will be replaced by the original seed data. You’ll stay signed in if your demo account still exists.</p>
      </Dialog>
    </>
  )
}
