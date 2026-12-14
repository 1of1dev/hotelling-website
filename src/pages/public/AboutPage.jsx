import { Award, HeartHandshake, Leaf, Users } from 'lucide-react'
import { PageHero } from '@/components/common/PageHero'
import { Reveal, SectionHeading } from '@/components/common/misc'
import { SmartImage } from '@/components/common/SmartImage'
import { Button } from '@/components/ui/button'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { photo } from '@/data/images'
import { STATS } from '@/data/siteContent'

const VALUES = [
  { icon: HeartHandshake, title: 'Mehmaan nawazi', text: 'Pakistani hospitality at its warmest — guests are welcomed like family, from the first cup of chai.' },
  { icon: Leaf, title: 'Rooted in the hills', text: 'Local deodar timber, Galiyat stone, solar backup and a no-single-use-plastic policy since 2022.' },
  { icon: Users, title: 'A local team', text: '80% of our team are from Murree and the surrounding villages, many with us for over a decade.' },
  { icon: Award, title: 'Quietly excellent', text: 'Consistently rated among the top mountain stays in Punjab by guests on every major platform.' },
]

const TIMELINE = [
  ['1998', 'A family guesthouse of six rooms opens near Kashmir Point.'],
  ['2009', 'The first timber cottages are built among the pines.'],
  ['2018', 'Full renovation — central heating, the Pine & Ember kitchen and the spa.'],
  ['2024', 'The Luxury Mountain Villa opens with panoramic Galiyat views.'],
  ['Today', 'A new digital experience: 3-step booking and a 24/7 AI concierge.'],
]

export default function AboutPage() {
  useDocumentTitle('About us')
  return (
    <>
      <PageHero image={photo('manor', 2000)} eyebrow="Our story" title="Three generations of mountain hospitality" description="What began as a six-room family guesthouse is today Murree’s most loved boutique retreat." />

      <section className="py-20 md:py-28">
        <div className="container-page grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Since 1998</p>
            <h2 className="mt-3 text-4xl leading-[1.05] font-semibold text-forest-900 md:text-5xl">Built on chai, pine air and the art of slowing down</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-500">
              <p>Our grandfather first came to Murree as a young schoolteacher and fell in love with the view from the ridge above Kashmir Point. Decades later, his family opened six simple rooms where travellers could rest, warm up and share a meal.</p>
              <p>Today Murree Hills Resort has grown to 22 rooms, suites, cottages and villas — but the spirit is unchanged. We still greet every guest personally, still serve Kashmiri chai at sunset, and still believe the mountains are best enjoyed slowly.</p>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="font-serif text-3xl font-semibold text-forest-800">{s.value}</p>
                  <p className="text-xs text-ink-400">{s.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
            <SmartImage src={photo('guesthouse', 900)} alt="The original guesthouse" className="aspect-[3/4] rounded-3xl" />
            <SmartImage src={photo('tea', 900)} alt="Kashmiri chai service" className="mt-12 aspect-[3/4] rounded-3xl" />
          </Reveal>
        </div>
      </section>

      <section className="bg-sand-100/60 py-20 md:py-28">
        <div className="container-page">
          <SectionHeading eyebrow="What we believe" title="Hospitality, the mountain way" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06} className="rounded-3xl bg-white p-7 shadow-soft">
                <Icon className="h-8 w-8 text-gold-500" />
                <h3 className="mt-4 text-2xl font-semibold text-forest-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-page max-w-4xl">
          <SectionHeading eyebrow="Our journey" title="From six rooms to a mountain retreat" />
          <ol className="relative border-l-2 border-sand-200 pl-8">
            {TIMELINE.map(([year, text]) => (
              <li key={year} className="relative mb-10 last:mb-0">
                <span className="absolute top-1 -left-[42px] h-5 w-5 rounded-full border-4 border-cream bg-gold-400" />
                <p className="font-serif text-3xl font-semibold text-forest-800">{year}</p>
                <p className="mt-1 text-ink-500">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap justify-center gap-3">
            <Button to="/rooms" size="lg">Explore our rooms</Button>
            <Button to="/contact" variant="outline" size="lg">Get in touch</Button>
          </div>
        </div>
      </section>
    </>
  )
}
