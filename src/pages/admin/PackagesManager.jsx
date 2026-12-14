import { useState } from 'react'
import { toast } from 'sonner'
import { Check, Pencil } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/form'
import { PageHeader, Skeleton } from '@/components/common/misc'
import { SmartImage } from '@/components/common/SmartImage'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getPackages, updatePackage } from '@/services/packageService'
import { formatPKR } from '@/utils/format'
import { Toggle } from './RoomsManager'

export default function PackagesManager() {
  useDocumentTitle('Packages')
  const { user } = useAuth()
  const { data, loading } = useQuery(() => getPackages({ includeInactive: true }), [], { watch: ['packages'] })
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    const price = Number(editing.price)
    const nights = Number(editing.nights)
    if (!(price >= 1000) || !(nights >= 1)) return toast.error('Enter a valid price and number of nights')
    setSaving(true)
    await updatePackage(editing.id, { price, nights, tagline: editing.tagline }, user.name)
    setSaving(false)
    toast.success('Package updated')
    setEditing(null)
  }

  return (
    <>
      <PageHeader title="Packages & offers" description="Curated stays shown on the Experiences page and recommended by the concierge." />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-sand-200 text-xs font-semibold tracking-wide text-ink-400 uppercase">
                <th className="px-5 py-3">Package</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Duration</th>
                <th className="px-5 py-3">Includes</th>
                <th className="px-5 py-3 text-right">Price</th>
                <th className="px-5 py-3">Live</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {loading && <tr><td colSpan={7} className="p-5"><Skeleton className="h-40" /></td></tr>}
              {data?.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <SmartImage src={p.image} alt={p.name} className="h-12 w-16 shrink-0 rounded-lg" />
                      <div>
                        <p className="font-semibold text-ink-800">{p.name}</p>
                        <p className="text-xs text-ink-400">{p.tagline}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3"><Badge tone="gold">{p.category}</Badge></td>
                  <td className="px-5 py-3 text-ink-600">{p.nights} nights</td>
                  <td className="px-5 py-3 text-xs text-ink-500">
                    {p.includes.slice(0, 2).map((i) => <span key={i} className="flex items-center gap-1"><Check className="h-3 w-3 text-forest-600" />{i}</span>)}
                    {p.includes.length > 2 && <span className="text-ink-400">+{p.includes.length - 2} more</span>}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-ink-800">{formatPKR(p.price)}</td>
                  <td className="px-5 py-3">
                    <Toggle checked={p.active} label={`Toggle ${p.name}`} onChange={async () => { await updatePackage(p.id, { active: !p.active }, user.name); toast(`${p.name} ${p.active ? 'hidden from' : 'published on'} the website`) }} />
                  </td>
                  <td className="px-5 py-3 text-right"><Button size="sm" variant="outline" onClick={() => setEditing({ ...p })}><Pencil className="h-3.5 w-3.5" /> Edit</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={`Edit ${editing?.name || ''}`} size="sm" footer={<><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" form="pkg-form" loading={saving}>Save</Button></>}>
        {editing && (
          <form id="pkg-form" onSubmit={save} className="space-y-4">
            <Field label="Tagline">{(p) => <Input {...p} value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} />}</Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (PKR)">{(p) => <Input {...p} type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} />}</Field>
              <Field label="Nights">{(p) => <Input {...p} type="number" value={editing.nights} onChange={(e) => setEditing({ ...editing, nights: e.target.value })} />}</Field>
            </div>
            <p className="text-xs text-ink-400">The package’s nightly rate (price ÷ nights) is applied automatically in the booking flow.</p>
          </form>
        )}
      </Dialog>
    </>
  )
}
