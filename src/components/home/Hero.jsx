import { motion } from 'framer-motion'
import { ArrowRight, MessageCircle, Star } from 'lucide-react'
import { BookingSearchForm } from '@/components/booking/BookingSearchForm'
import { Button } from '@/components/ui/button'
import { useUI } from '@/context/UIContext'
import { photo } from '@/data/images'

export function Hero() {
  const { openChat } = useUI()
  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-forest-950 pt-28 pb-10 md:items-center md:pb-16">
      <motion.img
        src={photo('heroMountains', 2400)}
        alt="Sea of clouds over pine-covered mountains near Murree"
        className="absolute inset-0 h-full w-full object-cover"
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.4, ease: 'easeOut' }}
        onError={(e) => (e.currentTarget.style.display = 'none')}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/45 to-forest-950/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-forest-950/50 to-transparent" />

      <div className="container-page relative">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2 }} className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-cream backdrop-blur">
            <span className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-gold-300 text-gold-300" />
              ))}
            </span>
            Rated 4.9 by 700+ guests · Murree, Pakistan
          </div>
          <h1 className="text-[3.25rem] leading-[0.95] font-semibold text-cream sm:text-7xl lg:text-[6.25rem]">
            Escape to the <em className="font-medium text-gold-300 italic">Mountains</em>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/80 md:text-lg">
            A peaceful luxury retreat among the pines of Murree — misty mornings over Kashmir Point, fireside evenings and warm Pakistani hospitality, minutes from Mall Road.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/rooms" variant="gold" size="lg">
              Explore rooms <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline-light" size="lg" onClick={() => openChat()}>
              <MessageCircle className="h-4 w-4" /> Ask our concierge
            </Button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45 }} className="mt-10 md:mt-14">
          <BookingSearchForm variant="hero" />
        </motion.div>
      </div>
    </section>
  )
}
