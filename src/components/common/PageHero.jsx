import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { SmartImage } from './SmartImage'

/** Immersive image header (used under the transparent navbar). */
export function PageHero({ image, eyebrow, title, description, children }) {
  return (
    <section className="relative flex min-h-[440px] items-end overflow-hidden bg-forest-950 pt-32 pb-14 md:min-h-[520px]">
      <SmartImage src={image} alt="" eager className="absolute inset-0 h-full bg-forest-900" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/40 to-forest-950/40" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="container-page relative text-cream">
        {eyebrow && <p className="eyebrow text-gold-300">{eyebrow}</p>}
        <h1 className="mt-3 max-w-3xl text-5xl leading-[1] font-semibold md:text-7xl">{title}</h1>
        {description && <p className="mt-5 max-w-xl text-base text-cream/80 md:text-lg">{description}</p>}
        {children}
      </motion.div>
    </section>
  )
}

/** Compact header for pages on a light background. */
export function PageIntro({ crumbs = [], title, description, children }) {
  return (
    <section className="border-b border-sand-200 bg-sand-50 pt-[76px]">
      <div className="container-page py-10 md:py-12">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-ink-400">
            <Link to="/" className="hover:text-forest-700">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5" />
                {c.to ? <Link to={c.to} className="hover:text-forest-700">{c.label}</Link> : <span className="text-ink-700">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-4xl leading-tight font-semibold text-forest-900 md:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-ink-500">{description}</p>}
        {children}
      </div>
    </section>
  )
}
