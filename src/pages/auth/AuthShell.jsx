import { Star } from 'lucide-react'
import { SmartImage } from '@/components/common/SmartImage'
import { photo } from '@/data/images'

export function AuthShell({ title, subtitle, children, aside }) {
  return (
    <section className="grid min-h-screen pt-[76px] lg:grid-cols-[1fr_1.05fr]">
      <div className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-semibold text-forest-900 md:text-5xl">{title}</h1>
          {subtitle && <p className="mt-2 text-ink-500">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <SmartImage src={photo('cabinSnow', 1600)} alt="Snowy cottage among pines" className="absolute inset-0 h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-cream">
          {aside || (
            <>
              <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-gold-300 text-gold-300" />)}</div>
              <p className="mt-3 max-w-md font-serif text-3xl leading-snug">“Snowfall outside, fireplace inside. It felt like our own private cabin in the pines.”</p>
              <p className="mt-3 text-sm text-cream/70">Zainab H. · Premium Cottage</p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
