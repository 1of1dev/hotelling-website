import { motion } from 'framer-motion'
import { BadgeCheck, BedDouble, CircleSlash, Flame, Users } from 'lucide-react'
import { SmartImage } from '@/components/common/SmartImage'
import { AmenityChip } from '@/components/rooms/AmenityIcon'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatPKR, pluralize } from '@/utils/format'
import { cn } from '@/utils/cn'

export function AvailabilityCard({ result, preferred, onSelect, index }) {
  const { room, available, pricing, bookable, reason, packageName } = result
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className={cn(
        'grid overflow-hidden rounded-3xl border bg-white shadow-soft transition md:grid-cols-[260px_1fr]',
        preferred && bookable ? 'border-gold-400 ring-4 ring-gold-300/30' : 'border-sand-200',
        !bookable && 'opacity-70',
      )}
    >
      <div className="relative">
        <SmartImage src={room.images[0]} alt={room.name} className={cn('aspect-[16/10] h-full md:aspect-auto', !bookable && 'grayscale')} />
        {preferred && bookable && <Badge tone="gold" className="absolute top-3 left-3 bg-gold-300 text-forest-950">Your pick</Badge>}
      </div>
      <div className="flex flex-col gap-4 p-5 md:flex-row md:items-stretch">
        <div className="flex-1">
          <h3 className="font-sans text-lg font-semibold text-ink-900">{room.name}</h3>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-500">
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-forest-600" /> Up to {room.capacity.maxGuests} guests</span>
            <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-forest-600" /> {room.bed}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {room.amenities.slice(0, 5).map((a) => <AmenityChip key={a} id={a} />)}
          </div>
          <div className="mt-3">
            {bookable ? (
              available <= 2 ? (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700"><Flame className="h-3.5 w-3.5" /> Only {pluralize(available, 'room')} left for your dates</p>
              ) : (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-forest-700"><BadgeCheck className="h-3.5 w-3.5" /> {available} rooms available</p>
              )
            ) : (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600"><CircleSlash className="h-3.5 w-3.5" /> {reason}</p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-row items-end justify-between gap-3 border-t border-sand-100 pt-4 md:w-48 md:flex-col md:items-end md:border-t-0 md:border-l md:pt-0 md:pl-5">
          <div className="md:text-right">
            {packageName && <p className="text-[11px] font-semibold text-gold-600">{packageName} rate</p>}
            <p className="text-sm text-ink-500">{formatPKR(pricing.rate)} <span className="text-xs">/ night</span></p>
            <p className="mt-1 text-xl font-bold text-forest-900">{formatPKR(pricing.total)}</p>
            <p className="text-xs text-ink-400">total · {pluralize(pricing.nights, 'night')} · incl. taxes</p>
          </div>
          <Button onClick={() => onSelect(result)} disabled={!bookable} className="md:w-full">
            {bookable ? 'Select' : 'Unavailable'}
          </Button>
        </div>
      </div>
    </motion.article>
  )
}
