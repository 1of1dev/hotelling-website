import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, Clock, Flame, MapPin, Mountain, Navigation, Quote, ShieldCheck, Sparkles, Star, UtensilsCrossed } from 'lucide-react'

const WHY_ICONS = { Mountain, Sparkles, Flame, UtensilsCrossed, ShieldCheck, MapPin }
import { SectionHeading, Reveal, Skeleton } from '@/components/common/misc'
import { SmartImage } from '@/components/common/SmartImage'
import { Accordion } from '@/components/common/Accordion'
import { Lightbox } from '@/components/common/Lightbox'
import { Button } from '@/components/ui/button'
import { RoomMeta } from '@/components/rooms/RoomCard'
import { AmenityChip } from '@/components/rooms/AmenityIcon'
import { useQuery } from '@/hooks/useQuery'
import { getRooms } from '@/services/roomService'
import { getPackages } from '@/services/packageService'
import { BRAND, EXPERIENCES, FAQS, GALLERY, STATS, WHY_US } from '@/data/siteContent'
import { mockReviews } from '@/data/mockReviews'
import { photo } from '@/data/images'
import { formatPKR } from '@/utils/format'

export function StatsStrip() {
  return (
    <section className="border-b border-sand-200 bg-sand-50">
      <div className="container-page grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="text-center">
            <p className="font-serif text-4xl font-semibold text-forest-800">{s.value}</p>
            <p className="mt-1 text-xs font-medium tracking-[0.18em] text-ink-400 uppercase">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function FeaturedStay() {
  const { data: rooms } = useQuery(() => getRooms(), [], { watch: ['rooms'] })
  const villa = rooms?.find((r) => r.slug === 'luxury-mountain-villa') || rooms?.[0]
  return (
    <section className="py-20 md:py-28">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <SmartImage src={photo('logChalet', 1400)} alt="Luxury Mountain Villa in the snow" className="aspect-[4/5] rounded-[2rem] shadow-lift md:aspect-[5/5]" />
          <SmartImage src={photo('villaLiving', 900)} alt="Villa living room" className="absolute -right-4 -bottom-10 hidden aspect-[4/3] w-[46%] rounded-3xl border-[6px] border-cream shadow-lift md:block lg:-right-10" />
          <div className="absolute top-6 left-6 rounded-2xl bg-white/95 px-4 py-3 shadow-soft backdrop-blur">
            <p className="eyebrow !text-[10px]">Featured stay</p>
            <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-ink-800">
              <Star className="h-4 w-4 fill-gold-400 text-gold-400" /> 5.0 · Guest favourite
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">Featured accommodation</p>
          <h2 className="mt-3 text-4xl leading-[1.05] font-semibold text-forest-900 md:text-5xl">
            The Luxury Mountain Villa — your private ridge-top home
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink-500">
            Three en-suite bedrooms, a double-height living room around a stone fireplace and a heated jacuzzi on a terrace that looks out over the entire Galiyat. A dedicated butler takes care of everything else.
          </p>
          {villa ? (
            <>
              <RoomMeta room={villa} className="mt-6" />
              <div className="mt-5 flex flex-wrap gap-2">
                {['jacuzzi', 'butler', 'fireplace', 'breakfast', 'mountain-view'].map((a) => (
                  <AmenityChip key={a} id={a} full />
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <div>
                  <p className="text-xs text-ink-400">From</p>
                  <p className="text-2xl font-bold text-forest-900">{formatPKR(villa.price)}<span className="text-sm font-medium text-ink-400"> / night</span></p>
                </div>
                <Button to={`/rooms/${villa.slug}`} size="lg">
                  Discover the villa <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <Skeleton className="mt-6 h-32" />
          )}
        </Reveal>
      </div>
    </section>
  )
}

export function PopularStays() {
  const { data: rooms, loading } = useQuery(() => getRooms(), [], { watch: ['rooms'] })
  return (
    <section className="bg-sand-100/60 py-20 md:py-28">
      <div className="container-page">
        <SectionHeading
          align="left"
          eyebrow="Popular stays"
          title="Rooms, suites & cottages for every kind of escape"
          description="From cosy rooms for two to a three-bedroom villa — all with heating, breakfast and the mountains outside your window."
          action={<Button to="/rooms" variant="outline">View all rooms <ArrowRight className="h-4 w-4" /></Button>}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {loading &&
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-3xl" />)}
          {rooms?.map((room, i) => (
            <Reveal key={room.id} delay={i * 0.06} className={i === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}>
              <Link to={`/rooms/${room.slug}`} className="group relative block overflow-hidden rounded-3xl">
                <SmartImage src={room.images[0]} alt={room.name} className="aspect-[3/4]" imgClassName="transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-300 uppercase">{room.type}</p>
                  <h3 className="mt-1 text-2xl leading-tight font-semibold">{room.name}</h3>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span>
                      {formatPKR(room.price)}
                      <span className="text-cream/60"> /night</span>
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-gold-400 group-hover:text-forest-950">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-forest-900 py-20 text-cream md:py-28">
      <div className="pointer-events-none absolute inset-0 opacity-15">
        <SmartImage src={photo('pineForest', 1800)} alt="" className="h-full w-full bg-transparent" />
      </div>
      <div className="container-page relative">
        <SectionHeading light eyebrow="Why Murree Hills" title="Hospitality shaped by the mountains" description="Everything you love about Murree, without the crowds — and with the comfort of a world-class retreat." />
        <div className="grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_US.map((item, i) => {
            const Icon = WHY_ICONS[item.icon] || Sparkles
            return (
              <Reveal key={item.title} delay={i * 0.05} className="bg-forest-900/90 p-8 backdrop-blur">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-300">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-2xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/65">{item.text}</p>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function ExperiencesSection() {
  return (
    <section className="py-20 md:py-28">
      <div className="container-page">
        <SectionHeading align="left" eyebrow="Around Murree" title="Experiences on your doorstep" description="Our concierge arranges transport, guides and tickets — just ask at the desk or in the chat." action={<Button to="/packages" variant="outline">Experiences & packages <ArrowRight className="h-4 w-4" /></Button>} />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCES.map((exp, i) => (
            <Reveal key={exp.title} delay={(i % 3) * 0.08}>
              <article className="group overflow-hidden rounded-3xl bg-white shadow-soft">
                <div className="relative">
                  <SmartImage src={exp.image} alt={exp.title} className="aspect-[16/10]" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest-800">
                    <Clock className="h-3.5 w-3.5" /> {exp.distance}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-semibold text-forest-900">{exp.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{exp.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function OffersSection() {
  const { data: packages, loading } = useQuery(() => getPackages(), [], { watch: ['packages'] })
  const [first, ...rest] = packages || []
  return (
    <section className="bg-sand-100/60 py-20 md:py-28">
      <div className="container-page">
        <SectionHeading eyebrow="Special packages & offers" title="Curated stays, thoughtfully priced" />
        {loading ? (
          <div className="grid gap-5 lg:grid-cols-2"><Skeleton className="h-[460px] rounded-3xl" /><Skeleton className="h-[460px] rounded-3xl" /></div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {first && (
              <Reveal>
                <Link to="/packages" className="group relative block h-full min-h-[460px] overflow-hidden rounded-3xl">
                  <SmartImage src={first.image} alt={first.name} className="absolute inset-0 h-full" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/95 via-forest-950/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-8 text-cream">
                    <span className="rounded-full bg-gold-400 px-3 py-1 text-xs font-bold text-forest-950">Most booked</span>
                    <h3 className="mt-4 text-4xl font-semibold">{first.name}</h3>
                    <p className="mt-2 text-cream/75">{first.tagline} · {first.nights} nights</p>
                    <ul className="mt-4 grid gap-1.5 text-sm text-cream/85 sm:grid-cols-2">
                      {first.includes.slice(0, 4).map((inc) => (
                        <li key={inc} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />{inc}</li>
                      ))}
                    </ul>
                    <p className="mt-5 text-2xl font-bold">{formatPKR(first.price)} <span className="text-sm font-normal text-cream/60">per package</span></p>
                  </div>
                </Link>
              </Reveal>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              {rest.slice(0, 4).map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06}>
                  <Link to="/packages" className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition hover:shadow-lift">
                    <SmartImage src={p.image} alt={p.name} className="aspect-[16/10]" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-500 uppercase">{p.category} · {p.nights} nights</p>
                      <h3 className="mt-1 text-xl font-semibold text-forest-900">{p.name}</h3>
                      <p className="mt-auto pt-3 text-sm font-bold text-forest-800">{formatPKR(p.price)}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function GalleryTeaser() {
  const [index, setIndex] = useState(null)
  const images = GALLERY.slice(0, 7)
  const spans = ['md:col-span-2 md:row-span-2', '', '', 'md:row-span-2', '', 'md:col-span-2', '']
  return (
    <section className="py-20 md:py-28">
      <div className="container-page">
        <SectionHeading align="left" eyebrow="Gallery" title="A glimpse of life on the ridge" action={<Button to="/gallery" variant="outline">Open full gallery <ArrowRight className="h-4 w-4" /></Button>} />
        <div className="grid auto-rows-[180px] grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-4">
          {images.map((img, i) => (
            <button key={img.src} onClick={() => setIndex(i)} className={`group relative overflow-hidden rounded-2xl ${spans[i]}`} aria-label={`Open image: ${img.title}`}>
              <SmartImage src={img.src} alt={img.title} className="h-full" imgClassName="transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-left text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">{img.title}</span>
            </button>
          ))}
        </div>
      </div>
      <Lightbox images={images} index={index} onClose={() => setIndex(null)} onIndex={setIndex} />
    </section>
  )
}

export function Testimonials() {
  return (
    <section className="overflow-hidden bg-sand-100/60 py-20 md:py-28">
      <div className="container-page">
        <SectionHeading eyebrow="Guest stories" title="Loved by families, couples & adventurers" />
        <div className="columns-1 gap-5 md:columns-2 lg:columns-3">
          {mockReviews.slice(0, 6).map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 0.07} className="mb-5 break-inside-avoid">
              <figure className="rounded-3xl bg-white p-7 shadow-soft">
                <Quote className="h-7 w-7 text-gold-300" />
                <blockquote className="mt-3 font-serif text-xl leading-snug text-ink-800">“{r.text}”</blockquote>
                <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-sand-100 pt-4">
                  <div>
                    <p className="text-sm font-semibold text-ink-800">{r.name}</p>
                    <p className="text-xs text-ink-400">{r.city} · {r.room}</p>
                  </div>
                  <span className="flex" aria-label={`${r.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, k) => (
                      <Star key={k} className={`h-4 w-4 ${k < r.rating ? 'fill-gold-400 text-gold-400' : 'text-sand-300'}`} />
                    ))}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function LocationSection() {
  const travel = [
    ['Islamabad', '1 hr 15 min'],
    ['Rawalpindi', '1 hr 30 min'],
    ['Mall Road, Murree', '8 min'],
    ['Patriata (New Murree)', '25 min'],
    ['Nathia Gali', '1 hr'],
  ]
  return (
    <section className="py-20 md:py-28">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div>
          <p className="eyebrow">Location</p>
          <h2 className="mt-3 text-4xl leading-[1.05] font-semibold text-forest-900 md:text-5xl">Quietly tucked above Kashmir Point</h2>
          <p className="mt-4 flex gap-2 text-ink-500"><MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-500" /> {BRAND.address}</p>
          <ul className="mt-6 divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-white">
            {travel.map(([place, time]) => (
              <li key={place} className="flex items-center justify-between px-5 py-3.5 text-sm">
                <span className="text-ink-700">{place}</span>
                <span className="font-semibold text-forest-700">{time}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={BRAND.mapLink}><Navigation className="h-4 w-4" /> Get directions</Button>
            <Button to="/contact" variant="outline">Contact us</Button>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-sand-200 bg-sand-100 shadow-soft">
          <iframe title="Map showing Murree Hills Resort near Kashmir Point, Murree" src={BRAND.mapEmbed} className="h-[440px] w-full border-0 grayscale-[30%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
    </section>
  )
}

export function FAQSection() {
  return (
    <section id="faq" className="bg-sand-100/60 py-20 md:py-28">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="eyebrow">FAQ</p>
          <h2 className="mt-3 text-4xl leading-[1.05] font-semibold text-forest-900 md:text-5xl">Good to know before you go</h2>
          <p className="mt-4 text-ink-500">Can’t find your answer? Our Mountain Concierge replies instantly, any time of day.</p>
        </div>
        <Accordion items={FAQS} />
      </div>
    </section>
  )
}

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden py-24">
      <SmartImage src={photo('snowPines', 2000)} alt="" className="absolute inset-0 h-full" />
      <div className="absolute inset-0 bg-forest-950/70" />
      <div className="container-page relative text-center text-cream">
        <h2 className="mx-auto max-w-3xl text-4xl leading-tight font-semibold md:text-6xl">Your mountain escape is three steps away</h2>
        <p className="mx-auto mt-4 max-w-xl text-cream/75">Pick your dates, choose your room, confirm. Instant confirmation, no phone calls needed.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/book" variant="gold" size="lg">Check availability <ArrowRight className="h-4 w-4" /></Button>
          <Button to="/packages" variant="outline-light" size="lg">See packages</Button>
        </div>
      </div>
    </section>
  )
}
