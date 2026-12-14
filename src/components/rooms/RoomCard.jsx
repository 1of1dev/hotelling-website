import { Link } from 'react-router-dom'
import { BedDouble, Maximize2, Star, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { SmartImage } from '@/components/common/SmartImage'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatPKR } from '@/utils/format'
import { searchToQuery } from '@/utils/bookingParams'
import { AmenityChip } from './AmenityIcon'

export function RoomMeta({ room, className = '' }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-500 ${className}`}>
      <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-forest-600" /> Up to {room.capacity.maxGuests}</span>
      <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-forest-600" /> {room.bed}</span>
      <span className="flex items-center gap-1.5"><Maximize2 className="h-4 w-4 text-forest-600" /> {room.size} m²</span>
    </div>
  )
}

export function RoomCard({ room, search, layout = 'grid' }) {
  const bookQuery = search ? searchToQuery({ ...search, step: 3, room: room.slug }) : searchToQuery({ room: room.slug })
  const horizontal = layout === 'list'
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={`group flex overflow-hidden rounded-3xl border border-sand-200/80 bg-white shadow-soft transition-shadow hover:shadow-lift ${horizontal ? 'flex-col md:flex-row' : 'flex-col'}`}
    >
      <Link to={`/rooms/${room.slug}`} className={`relative block ${horizontal ? 'md:w-[42%]' : ''}`} aria-label={`View ${room.name}`}>
        <SmartImage src={room.images[0]} alt={room.name} className={horizontal ? 'aspect-[4/3] h-full md:aspect-auto' : 'aspect-[4/3]'} imgClassName="transition-transform duration-700 group-hover:scale-105" />
        <Badge tone="dark" className="absolute top-4 left-4">{room.type}</Badge>
        <span className="absolute top-4 right-4 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-ink-800 shadow">
          <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" /> {room.rating.toFixed(1)}
          <span className="font-medium text-ink-400">({room.reviews})</span>
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl leading-tight font-semibold text-forest-900">
            <Link to={`/rooms/${room.slug}`} className="hover:text-forest-700">{room.name}</Link>
          </h3>
        </div>
        <RoomMeta room={room} className="mt-2" />
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-500">{room.shortDescription}</p>
        <div className="mt-4 mb-5 flex flex-wrap gap-1.5">
          {room.amenities.slice(0, horizontal ? 6 : 4).map((a) => (
            <AmenityChip key={a} id={a} />
          ))}
          {room.amenities.length > (horizontal ? 6 : 4) && (
            <span className="rounded-lg px-2 py-1 text-xs font-medium text-ink-400">+{room.amenities.length - (horizontal ? 6 : 4)} more</span>
          )}
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-sand-100 pt-5">
          <div>
            <p className="text-xs text-ink-400">From</p>
            <p className="text-xl font-bold text-forest-900">
              {formatPKR(room.price)} <span className="text-sm font-medium text-ink-400">/ night</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button to={`/rooms/${room.slug}`} variant="outline" size="sm">View details</Button>
            <Button to={`/book?${bookQuery}`} size="sm">Book now</Button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
