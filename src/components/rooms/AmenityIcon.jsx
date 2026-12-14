import {
  Bath, Car, ConciergeBell, Flame, Mountain, Refrigerator, Soup, Thermometer, Trees, Tv, UserRoundCheck, Utensils, Wifi, Wine, Blocks, Fence,
} from 'lucide-react'
import { AMENITIES } from '@/data/mockRooms'
import { cn } from '@/utils/cn'

export const AMENITY_ICONS = {
  wifi: Wifi,
  heating: Thermometer,
  breakfast: Soup,
  'mountain-view': Mountain,
  balcony: Fence,
  fireplace: Flame,
  kitchenette: Refrigerator,
  jacuzzi: Bath,
  'room-service': ConciergeBell,
  parking: Car,
  tv: Tv,
  minibar: Wine,
  garden: Trees,
  butler: UserRoundCheck,
  'kids-corner': Blocks,
}

export function AmenityChip({ id, className, full }) {
  const Icon = AMENITY_ICONS[id] || Utensils
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-lg bg-sand-100 px-2 py-1 text-xs font-medium text-ink-600', className)}>
      <Icon className="h-3.5 w-3.5 text-forest-600" aria-hidden />
      {full ? AMENITIES[id]?.label : AMENITIES[id]?.short || id}
    </span>
  )
}
