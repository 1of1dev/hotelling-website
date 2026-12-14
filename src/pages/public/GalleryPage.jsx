import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Expand } from 'lucide-react'
import { PageIntro } from '@/components/common/PageHero'
import { SmartImage } from '@/components/common/SmartImage'
import { Lightbox } from '@/components/common/Lightbox'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { GALLERY } from '@/data/siteContent'
import { cn } from '@/utils/cn'

const CATEGORIES = ['All', 'Property', 'Rooms', 'Mountain Views', 'Dining', 'Experiences']

export default function GalleryPage() {
  useDocumentTitle('Gallery')
  const [category, setCategory] = useState('All')
  const [index, setIndex] = useState(null)
  const images = GALLERY.filter((g) => category === 'All' || g.category === category)

  return (
    <>
      <PageIntro crumbs={[{ label: 'Gallery' }]} title="Gallery" description="Snowy rooftops, misty pine mornings, fireside dinners — a look inside Murree Hills." />
      <section className="container-page py-10 md:py-14">
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Gallery categories">
          {CATEGORIES.map((c) => (
            <button key={c} role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={cn('rounded-full border px-4 py-2 text-sm font-semibold transition', category === c ? 'border-forest-800 bg-forest-800 text-cream' : 'border-sand-200 bg-white text-ink-600 hover:border-forest-300')}>
              {c}
              <span className="ml-1.5 opacity-60">{c === 'All' ? GALLERY.length : GALLERY.filter((g) => g.category === c).length}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          <AnimatePresence>
            {images.map((img, i) => (
              <motion.button
                layout
                key={img.src}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIndex(i)}
                className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl"
                aria-label={`Open image: ${img.title}`}
              >
                <SmartImage src={img.src} alt={img.title} className={i % 3 === 0 ? 'aspect-[4/5]' : i % 3 === 1 ? 'aspect-[4/3]' : 'aspect-square'} imgClassName="transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/60 via-transparent to-transparent p-4 text-left opacity-0 transition group-hover:opacity-100">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-gold-300 uppercase">{img.category}</p>
                    <p className="text-sm font-medium text-white">{img.title}</p>
                  </div>
                  <Expand className="h-5 w-5 text-white" />
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
      <Lightbox images={images} index={index} onClose={() => setIndex(null)} onIndex={setIndex} />
    </>
  )
}
