import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, ArrowRight, Car } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Route, Vehicle, RoutePrice, RoutePriceInsert } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import toast from 'react-hot-toast'

interface PriceRow extends RoutePrice {
  vehicle?: Vehicle
}

const emptyForm: RoutePriceInsert = {
  route_id: '', vehicle_id: '', price_usd: 0, price_eur: 0,
  price_try: 0, roundtrip_discount_pct: 10, is_active: true,
}

export default function RoutePricing() {
  const [routes, setRoutes] = useState<Route[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [selectedRoute, setSelectedRoute] = useState<string>('')
  const [prices, setPrices] = useState<PriceRow[]>([])
  const [loading, setLoading] = useState(false)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<RoutePrice | null>(null)
  const [form, setForm] = useState<RoutePriceInsert>(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      supabase.from('routes').select('*').eq('is_active', true).order('origin'),
      supabase.from('vehicles').select('*').eq('is_active', true).order('name'),
    ]).then(([r, v]) => {
      setRoutes(r.data ?? [])
      setVehicles(v.data ?? [])
    })
  }, [])

  useEffect(() => {
    if (!selectedRoute) { setPrices([]); return }
    loadPrices(selectedRoute)
  }, [selectedRoute])

  async function loadPrices(routeId: string) {
    setLoading(true)
    const { data } = await supabase.from('route_prices').select('*').eq('route_id', routeId)
    const rows: PriceRow[] = (data ?? []).map(p => ({
      ...p,
      vehicle: vehicles.find(v => v.id === p.vehicle_id),
    }))
    setPrices(rows)
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyForm, route_id: selectedRoute })
    setModal(true)
  }

  function openEdit(p: RoutePrice) {
    setEditing(p)
    setForm({
      route_id: p.route_id, vehicle_id: p.vehicle_id,
      price_usd: p.price_usd, price_eur: p.price_eur, price_try: p.price_try,
      roundtrip_discount_pct: p.roundtrip_discount_pct, is_active: p.is_active,
    })
    setModal(true)
  }

  async function save() {
    if (!form.route_id || !form.vehicle_id) { toast.error('Rota ve araç seçin'); return }
    setSaving(true)
    const { error } = editing
      ? await supabase.from('route_prices').update(form).eq('id', editing.id)
      : await supabase.from('route_prices').insert(form)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'Fiyat güncellendi' : 'Fiyat eklendi')
    setModal(false)
    loadPrices(selectedRoute)
  }

  async function remove(id: string) {
    if (!confirm('Bu fiyatı silmek istediğinize emin misiniz?')) return
    await supabase.from('route_prices').delete().eq('id', id)
    toast.success('Fiyat silindi')
    loadPrices(selectedRoute)
  }

  const routeLabel = (r: Route) => `${r.origin} → ${r.destination}`

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Rota Fiyatları</h1>
        <div className="flex items-center gap-3">
          <select
            value={selectedRoute}
            onChange={e => setSelectedRoute(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-amber-500 bg-white"
          >
            <option value="">— Rota Seçin —</option>
            {routes.map(r => <option key={r.id} value={r.id}>{routeLabel(r)}</option>)}
          </select>
          {selectedRoute && (
            <Button onClick={openCreate} size="sm">
              <Plus size={16} /> Araç Ekle
            </Button>
          )}
        </div>
      </div>

      {!selectedRoute ? (
        <div className="bg-white rounded-xl p-12 text-center text-gray-400 shadow-sm border border-gray-100">
          <ArrowRight size={32} className="mx-auto mb-3 opacity-30" />
          <p>Fiyatları görmek için yukarıdan bir rota seçin</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-3 bg-amber-50 border-b border-amber-100">
            <p className="text-sm font-medium text-amber-700">
              {routeLabel(routes.find(r => r.id === selectedRoute)!)} rotasındaki araçlar ve fiyatları
            </p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">ARAÇ</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">USD</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">EUR</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">TRY</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">GİDİŞ-DÖNÜŞ İND.</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">DURUM</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">Yükleniyor...</td></tr>
              ) : prices.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">Bu rotada henüz araç eklenmemiş</td></tr>
              ) : prices.map(p => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 font-medium text-gray-900">
                      <Car size={15} className="text-gray-400" />
                      {p.vehicle?.name ?? '–'}
                      <span className="text-xs text-gray-400">({p.vehicle?.capacity} kişi)</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-medium text-gray-900">${p.price_usd}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">€{p.price_eur}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">₺{p.price_try}</td>
                  <td className="px-5 py-3 text-gray-600">%{p.roundtrip_discount_pct}</td>
                  <td className="px-5 py-3">
                    <Badge variant={p.is_active ? 'green' : 'red'}>{p.is_active ? 'Aktif' : 'Pasif'}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => remove(p.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Fiyatı Düzenle' : 'Rotaya Araç Ekle'} size="lg">
        <div className="flex flex-col gap-4">
          {!editing && (
            <Select
              label="Araç Seçin"
              value={form.vehicle_id}
              onChange={e => setForm(f => ({ ...f, vehicle_id: e.target.value }))}
            >
              <option value="">— Araç Seçin —</option>
              {vehicles.filter(v => !prices.find(p => p.vehicle_id === v.id)).map(v => (
                <option key={v.id} value={v.id}>{v.name} ({v.capacity} kişi)</option>
              ))}
            </Select>
          )}
          {editing && (
            <div className="text-sm text-gray-600 bg-gray-50 rounded-lg px-4 py-3">
              Araç: <strong>{vehicles.find(v => v.id === form.vehicle_id)?.name}</strong>
            </div>
          )}
          <div className="grid grid-cols-3 gap-4">
            <Input label="Fiyat (USD)" type="number" min={0} step="0.01" value={form.price_usd}
              onChange={e => setForm(f => ({ ...f, price_usd: +e.target.value }))} placeholder="0.00" />
            <Input label="Fiyat (EUR)" type="number" min={0} step="0.01" value={form.price_eur}
              onChange={e => setForm(f => ({ ...f, price_eur: +e.target.value }))} placeholder="0.00" />
            <Input label="Fiyat (TRY)" type="number" min={0} step="0.01" value={form.price_try}
              onChange={e => setForm(f => ({ ...f, price_try: +e.target.value }))} placeholder="0.00" />
          </div>
          <Input
            label="Gidiş-Dönüş İndirimi (%)"
            type="number" min={0} max={100} step="0.5"
            value={form.roundtrip_discount_pct}
            onChange={e => setForm(f => ({ ...f, roundtrip_discount_pct: +e.target.value }))}
            hint="Gidiş-dönüş bilet fiyatına uygulanacak indirim yüzdesi"
          />
          <Select label="Durum" value={form.is_active ? 'true' : 'false'} onChange={e => setForm(f => ({ ...f, is_active: e.target.value === 'true' }))}>
            <option value="true">Aktif</option>
            <option value="false">Pasif</option>
          </Select>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>İptal</Button>
            <Button onClick={save} loading={saving}>{editing ? 'Güncelle' : 'Ekle'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
