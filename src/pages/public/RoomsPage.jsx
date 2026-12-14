import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { BedDouble, LayoutGrid, Rows3, SlidersHorizontal, X } from 'lucide-react'
import { PageIntro } from '@/components/common/PageHero'
import { EmptyState, Skeleton } from '@/components/common/misc'
import { RoomCard } from '@/components/rooms/RoomCard'
import { AMENITY_ICONS } from '@/components/rooms/AmenityIcon'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/form'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getRooms } from '@/services/roomService'
import { AMENITIES, ROOM_TYPES } from '@/data/mockRooms'
import { formatPKR } from '@/utils/format'
import { cn } from '@/utils/cn'

const PRICE_MAX = 60000
const FILTER_AMENITIES = ['fireplace', 'balcony', 'jacuzzi', 'kitchenette', 'kids-corner', 'butler', 'garden', 'minibar']
const DEFAULT_FILTERS = { maxPrice: PRICE_MAX, guests: 1, types: [], amenities: [], sort: 'recommended' }

function Filters({ filters, setFilters, onReset }) {
  const toggle = (key, value) =>
    setFilters((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }))
  return (
    <div className="space-y-7">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <label htmlFor="price" className="text-sm font-semibold text-ink-800">Max price / night</label>
          <span className="text-sm font-semibold text-forest-700">{formatPKR(filters.maxPrice)}</span>
        </div>
        <input
          id="price"
          type="range"
          min={15000}
          max={PRICE_MAX}
          step={1000}
          value={filters.maxPrice}
          onChange={(e) => setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
          className="w-full accent-forest-700"
        />
        <div className="mt-1 flex justify-between text-xs text-ink-400"><span>PKR 15K</span><span>PKR 60K</span></div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold text-ink-800">Guests</p>
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 4, 6].map((n) => (
            <button
              key={n}
              onClick={() => setFilters((f) => ({ ...f, guests: n }))}
              aria-pressed={filters.guests === n}
              className={cn('rounded-xl border py-2 text-sm font-semibold transition', filters.guests === n ? 'border-forest-700 bg-forest-800 text-cream' : 'border-sand-200 bg-white text-ink-600 hover:border-forest-300')}
            >
              {n}{n > 1 ? '+' : ''}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold text-ink-800">Room type</p>
        <div className="flex flex-wrap gap-2">
          {ROOM_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => toggle('types', t)}
              aria-pressed={filters.types.includes(t)}
              className={cn('rounded-full border px-3.5 py-1.5 text-sm font-medium transition', filters.types.includes(t) ? 'border-forest-700 bg-forest-800 text-cream' : 'border-sand-200 bg-white text-ink-600 hover:border-forest-300')}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold text-ink-800">Amenities</p>
        <div className="space-y-1">
          {FILTER_AMENITIES.map((a) => {
            const Icon = AMENITY_ICONS[a]
            return (
              <label key={a} className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 text-sm text-ink-700 hover:bg-sand-50">
                <input type="checkbox" checked={filters.amenities.includes(a)} onChange={() => toggle('amenities', a)} className="h-4 w-4 accent-forest-700" />
                <Icon className="h-4 w-4 text-forest-600" /> {AMENITIES[a].label}
              </label>
            )
          })}
        </div>
      </div>
      <Button variant="subtle" className="w-full" onClick={onReset}>Reset filters</Button>
    </div>
  )
}

export default function RoomsPage() {
  useDocumentTitle('Rooms & Suites')
  const { data: rooms, loading } = useQuery(() => getRooms(), [], { watch: ['rooms'] })
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [layout, setLayout] = useState('grid')
  const [drawer, setDrawer] = useState(false)

  const results = useMemo(() => {
    if (!rooms) return []
    const list = rooms.filter(
      (r) =>
        r.price <= filters.maxPrice &&
        r.capacity.maxGuests >= filters.guests &&
        (filters.types.length === 0 || filters.types.includes(r.type)) &&
        filters.amenities.every((a) => r.amenities.includes(a)),
    )
    const sorters = {
      recommended: () => 0,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      capacity: (a, b) => b.capacity.maxGuests - a.capacity.maxGuests,
    }
    return [...list].sort(sorters[filters.sort])
  }, [rooms, filters])

  const activeCount = (filters.maxPrice < PRICE_MAX ? 1 : 0) + (filters.guests > 1 ? 1 : 0) + filters.types.length + filters.amenities.length
  const reset = () => setFilters(DEFAULT_FILTERS)

  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Rooms & Suites' }]}
        title="Rooms & Accommodation"
        description="Five ways to stay in the pines — each with central heating, breakfast and views of the Murree hills."
      />
      <section className="container-page grid gap-8 py-10 lg:grid-cols-[280px_1fr] lg:py-14">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-sand-200 bg-white p-6 shadow-soft">
            <h2 className="mb-5 flex items-center gap-2 font-sans text-base font-semibold"><SlidersHorizontal className="h-4 w-4" /> Filters</h2>
            <Filters filters={filters} setFilters={setFilters} onReset={reset} />
          </div>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-500">
              {loading ? 'Loading rooms…' : <><span className="font-semibold text-ink-800">{results.length}</span> of {rooms?.length} room types</>}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setDrawer(true)}>
                <SlidersHorizontal className="h-4 w-4" /> Filters{activeCount > 0 && ` (${activeCount})`}
              </Button>
              <div className="w-44">
                <Select aria-label="Sort rooms" value={filters.sort} onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))} className="h-9">
                  <option value="recommended">Recommended</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="capacity">Most spacious</option>
                </Select>
              </div>
              <div className="hidden rounded-xl border border-sand-200 bg-white p-1 md:flex">
                {[['grid', LayoutGrid], ['list', Rows3]].map(([v, Icon]) => (
                  <button key={v} onClick={() => setLayout(v)} aria-label={`${v} view`} aria-pressed={layout === v} className={cn('rounded-lg p-1.5', layout === v ? 'bg-forest-800 text-cream' : 'text-ink-400 hover:text-ink-700')}>
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[460px] rounded-3xl" />)}
            </div>
          ) : results.length === 0 ? (
            <EmptyState icon={BedDouble} title="No rooms match these filters" description="Try raising the price limit or removing an amenity." action={<Button onClick={reset}>Reset filters</Button>} />
          ) : (
            <div className={cn('grid gap-6', layout === 'grid' ? 'md:grid-cols-2' : 'grid-cols-1')}>
              <AnimatePresence mode="popLayout">
                {results.map((room) => <RoomCard key={room.id} room={room} layout={layout} />)}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {drawer && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-forest-950/50" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 right-0 w-[88%] max-w-sm overflow-y-auto bg-cream p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-sans text-lg font-semibold">Filters</h2>
              <button onClick={() => setDrawer(false)} aria-label="Close filters" className="rounded-lg p-2 hover:bg-sand-100"><X className="h-5 w-5" /></button>
            </div>
            <Filters filters={filters} setFilters={setFilters} onReset={reset} />
            <Button className="mt-4 w-full" onClick={() => setDrawer(false)}>Show {results.length} rooms</Button>
          </div>
        </div>
      )}
    </>
  )
}
