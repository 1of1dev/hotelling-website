import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { BedDouble, Pencil, Plus, Users } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input, Select, Textarea } from '@/components/ui/form'
import { PageHeader, Skeleton } from '@/components/common/misc'
import { SmartImage } from '@/components/common/SmartImage'
import { AMENITY_ICONS } from '@/components/rooms/AmenityIcon'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getRooms, inventorySnapshot, saveRoom, toggleRoomActive } from '@/services/roomService'
import { AMENITIES, ROOM_TYPES } from '@/data/mockRooms'
import { photo } from '@/data/images'
import { formatPKR } from '@/utils/format'
import { cn } from '@/utils/cn'

function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} className={cn('relative h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-forest-600' : 'bg-sand-300')}>
      <span className={cn('absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', checked && 'translate-x-5')} />
    </button>
  )
}
export { Toggle }

function RoomForm({ room, onClose }) {
  const { user } = useAuth()
  const isNew = !room?.id
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: room?.id
      ? { ...room, adults: room.capacity.adults, children: room.capacity.children, maxGuests: room.capacity.maxGuests, image: room.images[0] }
      : { type: 'Room', price: 20000, inventory: 2, adults: 2, children: 1, maxGuests: 3, size: 30, bed: '1 King bed', amenities: ['wifi', 'heating', 'breakfast'], image: photo('roomClassic') },
  })

  const onSubmit = async (v) => {
    const data = {
      ...(room?.id ? { id: room.id } : {}),
      name: v.name.trim(),
      type: v.type,
      price: Number(v.price),
      inventory: Number(v.inventory),
      size: Number(v.size),
      bed: v.bed,
      view: v.view,
      capacity: { adults: Number(v.adults), children: Number(v.children), maxGuests: Number(v.maxGuests) },
      shortDescription: v.shortDescription,
      description: v.description,
      amenities: v.amenities || [],
      images: room?.id ? [v.image, ...room.images.slice(1)] : [v.image, photo('roomBed'), photo('roomBath')],
    }
    await saveRoom(data, user.name)
    toast.success(isNew ? 'Room category added' : 'Room updated', { description: data.name })
    onClose()
  }

  const num = (min, msg) => ({ required: 'Required', valueAsNumber: false, validate: (x) => Number(x) >= min || msg })

  return (
    <form id="room-form" onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Room name" required error={errors.name?.message} className="sm:col-span-2">
        {(p) => <Input {...p} {...register('name', { required: 'Name is required' })} />}
      </Field>
      <Field label="Type">{(p) => <Select {...p} {...register('type')}>{ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}</Select>}</Field>
      <Field label="Price per night (PKR)" required error={errors.price?.message}>{(p) => <Input {...p} type="number" min={1000} step={500} {...register('price', num(1000, 'Minimum PKR 1,000'))} />}</Field>
      <Field label="Units in inventory" required error={errors.inventory?.message}>{(p) => <Input {...p} type="number" min={1} {...register('inventory', num(1, 'At least 1 unit'))} />}</Field>
      <Field label="Size (m²)" error={errors.size?.message}>{(p) => <Input {...p} type="number" {...register('size', num(5, 'Too small'))} />}</Field>
      <Field label="Max adults" error={errors.adults?.message}>{(p) => <Input {...p} type="number" {...register('adults', num(1, 'At least 1'))} />}</Field>
      <Field label="Max guests (total)" error={errors.maxGuests?.message}>{(p) => <Input {...p} type="number" {...register('maxGuests', num(1, 'At least 1'))} />}</Field>
      <Field label="Bed type">{(p) => <Input {...p} {...register('bed')} />}</Field>
      <Field label="View">{(p) => <Input {...p} placeholder="e.g. Pine valley" {...register('view')} />}</Field>
      <Field label="Short description" required error={errors.shortDescription?.message} className="sm:col-span-2">
        {(p) => <Input {...p} {...register('shortDescription', { required: 'Add a one-line description' })} />}
      </Field>
      <Field label="Full description" className="sm:col-span-2">{(p) => <Textarea {...p} rows={3} {...register('description')} />}</Field>
      <Field label="Cover image URL" className="sm:col-span-2" hint="Any https image URL — a fallback shows if it fails to load">{(p) => <Input {...p} {...register('image')} />}</Field>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium text-ink-700">Facilities</legend>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {Object.entries(AMENITIES).map(([id, a]) => {
            const Icon = AMENITY_ICONS[id]
            return (
              <label key={id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-sand-200 px-2.5 py-2 text-xs text-ink-700 has-[:checked]:border-forest-500 has-[:checked]:bg-forest-50">
                <input type="checkbox" value={id} {...register('amenities')} className="accent-forest-700" />
                <Icon className="h-3.5 w-3.5 text-forest-600" /> {a.short}
              </label>
            )
          })}
        </div>
      </fieldset>
      <input type="submit" hidden disabled={isSubmitting} />
    </form>
  )
}

export default function RoomsManager() {
  useDocumentTitle('Rooms & inventory')
  const { user } = useAuth()
  const { data: rooms, loading } = useQuery(() => getRooms({ includeInactive: true }), [], { watch: ['rooms', 'bookings'] })
  const [editing, setEditing] = useState(null)
  const snapshot = rooms ? Object.fromEntries(inventorySnapshot().map((s) => [s.room.id, s])) : {}

  const toggle = async (room) => {
    const r = await toggleRoomActive(room.id, user.name)
    toast(r.active ? `${r.name} is open for booking` : `${r.name} closed for booking`, { description: r.active ? 'Visible on the website again.' : 'Hidden from search and the booking flow.' })
  }

  return (
    <>
      <PageHeader title="Rooms & Inventory" description="Manage room categories, pricing, capacity and availability." actions={<Button onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Add room category</Button>} />
      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {loading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}
        {rooms?.map((room) => {
          const snap = snapshot[room.id]
          return (
            <Card key={room.id} className={cn('overflow-hidden', !room.active && 'opacity-75')}>
              <div className="relative">
                <SmartImage src={room.images[0]} alt={room.name} className={cn('aspect-[16/8]', !room.active && 'grayscale')} />
                <Badge tone={room.active ? 'green' : 'neutral'} className="absolute top-3 left-3 bg-white/95" dot>{room.active ? 'Active' : 'Inactive'}</Badge>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-gold-600">{room.type}</p>
                    <h3 className="font-sans text-base font-semibold text-ink-900">{room.name}</h3>
                  </div>
                  <Toggle checked={room.active} onChange={() => toggle(room)} label={`Toggle ${room.name} availability`} />
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-sand-50 py-2"><dt className="text-[11px] text-ink-400">Price</dt><dd className="text-sm font-bold text-ink-800">{formatPKR(room.price).replace('PKR ', '')}</dd></div>
                  <div className="rounded-xl bg-sand-50 py-2"><dt className="text-[11px] text-ink-400">Capacity</dt><dd className="flex items-center justify-center gap-1 text-sm font-bold text-ink-800"><Users className="h-3.5 w-3.5" />{room.capacity.maxGuests}</dd></div>
                  <div className="rounded-xl bg-sand-50 py-2"><dt className="text-[11px] text-ink-400">Free tonight</dt><dd className="flex items-center justify-center gap-1 text-sm font-bold text-ink-800"><BedDouble className="h-3.5 w-3.5" />{room.active ? `${snap?.free}/${room.inventory}` : '—'}</dd></div>
                </dl>
                <div className="mt-3 flex flex-wrap gap-1">
                  {room.amenities.slice(0, 6).map((a) => <span key={a} className="rounded-md bg-sand-100 px-1.5 py-0.5 text-[11px] text-ink-500">{AMENITIES[a]?.short}</span>)}
                  {room.amenities.length > 6 && <span className="px-1 text-[11px] text-ink-400">+{room.amenities.length - 6}</span>}
                </div>
                <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => setEditing(room)}><Pencil className="h-3.5 w-3.5" /> Edit details & pricing</Button>
              </div>
            </Card>
          )
        })}
      </div>
      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        size="lg"
        title={editing?.id ? `Edit ${editing.name}` : 'Add room category'}
        description="Changes apply immediately to the website, booking flow and concierge."
        footer={<><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" form="room-form">{editing?.id ? 'Save changes' : 'Add room'}</Button></>}
      >
        {editing && <RoomForm room={editing} onClose={() => setEditing(null)} />}
      </Dialog>
    </>
  )
}
