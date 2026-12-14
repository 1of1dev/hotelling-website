import { useState } from 'react'
import { ArrowRight, CalendarRange, Check, Clock, Users } from 'lucide-react'
import { PageHero } from '@/components/common/PageHero'
import { Reveal, SectionHeading, Skeleton } from '@/components/common/misc'
import { SmartImage } from '@/components/common/SmartImage'
import { Button } from '@/components/ui/button'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getPackages } from '@/services/packageService'
import { EXPERIENCES } from '@/data/siteContent'
import { photo } from '@/data/images'
import { addDays, today } from '@/utils/dates'
import { formatPKR } from '@/utils/format'
import { searchToQuery } from '@/utils/bookingParams'
import { cn } from '@/utils/cn'

function packageBookingLink(p) {
  const checkIn = addDays(today(), 14)
  const guests = p.slug === 'family-getaway' ? { adults: 2, children: 2 } : { adults: 2, children: 0 }
  return `/book?${searchToQuery({ checkIn, checkOut: addDays(checkIn, p.nights), ...guests, rooms: 1, step: 3, room: p.roomSlug, package: p.slug })}`
}

export default function PackagesPage() {
  useDocumentTitle('Experiences & Packages')
  const { data: packages, loading } = useQuery(() => getPackages(), [], { watch: ['packages'] })
  const [category, setCategory] = useState('All')
  const categories = ['All', ...new Set((packages || []).map((p) => p.category))]
  const list = (packages || []).filter((p) => category === 'All' || p.category === category)

  return (
    <>
      <PageHero image={photo('hikers', 2000)} eyebrow="Experiences & packages" title="Stays with the story already written" description="Thoughtfully bundled getaways — rooms, meals and Murree’s best experiences at one clear price." />

      <section className="container-page py-16 md:py-20">
        <div className="mb-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Package categories">
          {categories.map((c) => (
            <button key={c} role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={cn('rounded-full border px-4 py-2 text-sm font-semibold transition', category === c ? 'border-forest-800 bg-forest-800 text-cream' : 'border-sand-200 bg-white text-ink-600 hover:border-forest-300')}>
              {c}
            </button>
          ))}
        </div>

        <div className="space-y-8">
          {loading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[360px] rounded-3xl" />)}
          {list.map((p, i) => (
            <Reveal key={p.id}>
              <article className={cn('grid overflow-hidden rounded-[2rem] border border-sand-200 bg-white shadow-soft lg:grid-cols-2', i % 2 && 'lg:[&>*:first-child]:order-2')}>
                <div className="relative min-h-[300px]">
                  <SmartImage src={p.image} alt={p.name} className="absolute inset-0 h-full" />
                  <span className="absolute top-5 left-5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold tracking-wide text-forest-800 uppercase">{p.category}</span>
                </div>
                <div className="flex flex-col p-8 md:p-10">
                  <p className="eyebrow">{p.tagline}</p>
                  <h2 className="mt-2 text-4xl font-semibold text-forest-900">{p.name}</h2>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-ink-500">
                    <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-forest-600" /> {p.nights} nights</span>
                    <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-forest-600" /> {p.guests}</span>
                  </div>
                  <p className="mt-6 text-sm font-semibold text-ink-800">What’s included</p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {p.includes.map((inc) => (
                      <li key={inc} className="flex gap-2 text-sm text-ink-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" /> {inc}</li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-sand-100 pt-6">
                    <div>
                      <p className="text-xs text-ink-400">Package price</p>
                      <p className="text-3xl font-bold text-forest-900">{formatPKR(p.price)}</p>
                      <p className="text-xs text-ink-400">≈ {formatPKR(p.price / p.nights)} per night</p>
                    </div>
                    <Button to={packageBookingLink(p)} size="lg">Book package <ArrowRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm text-ink-400">
          <CalendarRange className="h-4 w-4" /> Packages open the 3-step booking with suggested dates — you can change them on step 1.
        </p>
      </section>

      <section className="bg-sand-100/60 py-16 md:py-24">
        <div className="container-page">
          <SectionHeading eyebrow="À la carte" title="Experiences you can add to any stay" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {EXPERIENCES.map((e) => (
              <div key={e.title} className="flex gap-4 rounded-2xl bg-white p-4 shadow-soft">
                <SmartImage src={e.image} alt={e.title} className="h-24 w-24 shrink-0 rounded-xl" />
                <div>
                  <h3 className="text-xl font-semibold text-forest-900">{e.title}</h3>
                  <p className="text-xs font-semibold text-gold-500">{e.distance}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-500">{e.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
