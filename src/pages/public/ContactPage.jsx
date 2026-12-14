import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { PageIntro } from '@/components/common/PageHero'
import { Accordion } from '@/components/common/Accordion'
import { DemoTag } from '@/components/common/misc'
import { Button } from '@/components/ui/button'
import { Field, Input, Select, Textarea } from '@/components/ui/form'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { BRAND, FAQS } from '@/data/siteContent'
import { notify, logActivity } from '@/services/notificationService'
import { latency } from '@/services/db'

const CHANNELS = [
  { icon: Phone, label: 'Call reservations', value: BRAND.phone, href: BRAND.phoneHref },
  { icon: MessageCircle, label: 'WhatsApp', value: BRAND.whatsapp, href: BRAND.whatsappHref, external: true },
  { icon: Mail, label: 'Email', value: BRAND.email, href: `mailto:${BRAND.email}` },
  { icon: Clock, label: 'Front desk', value: 'Open 24 hours, 7 days' },
]

export default function ContactPage() {
  useDocumentTitle('Contact')
  const [sent, setSent] = useState(null)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { topic: 'Reservation' } })

  const onSubmit = async (data) => {
    await latency(700)
    // Simulated: routes the inquiry to the staff notification center.
    notify({ audience: 'staff', type: 'inquiry', title: `New inquiry: ${data.topic}`, message: `${data.name} (${data.email}) — “${data.message.slice(0, 90)}”`, channel: 'Email (simulated)' })
    logActivity('System', `Logged website inquiry from ${data.name} and sent auto-reply email (simulated)`)
    setSent(data.name.split(' ')[0])
    reset()
    toast.success('Message received', { description: 'Our team will get back to you shortly (demo).' })
  }

  return (
    <>
      <PageIntro crumbs={[{ label: 'Contact' }]} title="We’d love to host you" description="Questions about rooms, events or getting here in snowfall? Reach us any way you like." />
      <section className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_1.15fr] lg:py-16">
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {CHANNELS.map(({ icon: Icon, label, value, href, external }) => {
              const content = (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700"><Icon className="h-5 w-5" /></span>
                  <span>
                    <span className="block text-xs text-ink-400">{label}</span>
                    <span className="block text-sm font-semibold text-ink-800">{value}</span>
                  </span>
                </>
              )
              return href ? (
                <a key={label} href={href} target={external ? '_blank' : undefined} rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-sand-200 bg-white p-4 transition hover:border-forest-300 hover:shadow-soft">{content}</a>
              ) : (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-sand-200 bg-white p-4">{content}</div>
              )
            })}
          </div>
          <a href={BRAND.whatsappHref} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 rounded-3xl bg-[#1f7a4d] p-6 text-white shadow-soft transition hover:bg-[#1a6a43]">
            <span>
              <span className="block text-lg font-semibold">Chat with us on WhatsApp</span>
              <span className="block text-sm text-white/80">Fastest replies for bookings and directions</span>
            </span>
            <MessageCircle className="h-9 w-9" />
          </a>
          <div className="overflow-hidden rounded-3xl border border-sand-200">
            <iframe title="Map of Murree Hills Resort location" src={BRAND.mapEmbed} className="h-72 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <p className="flex gap-2 bg-white p-4 text-sm text-ink-600"><MapPin className="h-4 w-4 shrink-0 text-gold-500" /> {BRAND.address}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-soft md:p-8">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <CheckCircle2 className="h-14 w-14 text-forest-600" />
              <h2 className="mt-4 text-3xl font-semibold text-forest-900">Thank you, {sent}!</h2>
              <p className="mt-2 max-w-sm text-ink-500">Your message has reached our front desk (demo — routed to the staff notification center, no email was sent).</p>
              <Button variant="outline" className="mt-6" onClick={() => setSent(null)}>Send another message</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div className="flex items-center gap-2">
                <h2 className="font-sans text-xl font-semibold text-ink-800">Send us a message</h2>
                <DemoTag />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Full name" required error={errors.name?.message}>
                  {(p) => <Input {...p} autoComplete="name" {...register('name', { required: 'Please enter your name' })} />}
                </Field>
                <Field label="Email" required error={errors.email?.message}>
                  {(p) => <Input {...p} type="email" autoComplete="email" {...register('email', { required: 'Please enter your email', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email' } })} />}
                </Field>
                <Field label="Phone" hint="Optional">
                  {(p) => <Input {...p} type="tel" autoComplete="tel" placeholder="+92 3XX XXXXXXX" {...register('phone')} />}
                </Field>
                <Field label="Topic">
                  {(p) => (
                    <Select {...p} {...register('topic')}>
                      <option>Reservation</option>
                      <option>Events & weddings</option>
                      <option>Corporate retreat</option>
                      <option>Directions & transport</option>
                      <option>Other</option>
                    </Select>
                  )}
                </Field>
              </div>
              <Field label="Message" required error={errors.message?.message}>
                {(p) => <Textarea {...p} rows={6} placeholder="Tell us about your plans…" {...register('message', { required: 'Please write a message', minLength: { value: 10, message: 'A little more detail please (10+ characters)' } })} />}
              </Field>
              <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                <Send className="h-4 w-4" /> Send message
              </Button>
            </form>
          )}
        </div>
      </section>

      <section id="faq" className="bg-sand-100/60 py-16">
        <div className="container-page max-w-3xl">
          <h2 className="mb-8 text-center text-4xl font-semibold text-forest-900">Frequently asked questions</h2>
          <Accordion items={FAQS} />
        </div>
      </section>
    </>
  )
}
