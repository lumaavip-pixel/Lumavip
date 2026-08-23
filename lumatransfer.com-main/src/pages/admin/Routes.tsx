import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Route, RouteInsert } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import toast from 'react-hot-toast'

const empty: RouteInsert = {
  origin: '', destination: '', distance_km: null, duration_min: null, is_active: true,
  is_featured: false, display_name_tr: null, display_name_en: null,
}

export default function Routes() {
  const [routes, setRoutes] = useState<Route[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Route | null>(null)
  const [form, setForm] = useState<RouteInsert>(empty)
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('routes').select('*').order('created_at')
    setRoutes(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openCreate() { setEditing(null); setForm(empty); setModal(true) }
  function openEdit(r: Route) {
    setEditing(r)
    setForm({ origin: r.origin, destination: r.destination, distance_km: r.distance_km, duration_min: r.duration_min, is_active: r.is_active, is_featured: r.is_featured, display_name_tr: r.display_name_tr, display_name_en: r.display_name_en })
    setModal(true)
  }

  async function save() {
    if (!form.origin.trim() || !form.destination.trim()) {
      toast.error('Kalkış ve varış zorunludur')
      return
    }
    setSaving(true)
    const { error } = editing
      ? await supabase.from('routes').update(form).eq('id', editing.id)
      : await supabase.from('routes').insert(form)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'Rota güncellendi' : 'Rota eklendi')
    setModal(false)
    load()
  }

  async function remove(id: string) {
    if (!confirm('Bu rotayı silmek istediğinize emin misiniz?')) return
    const { error } = await supabase.from('routes').delete().eq('id', id)
    if (error) { toast.error(error.message); return }
    toast.success('Rota silindi')
    load()
  }

  function durationLabel(min: number | null) {
    if (!min) return '–'
    const h = Math.floor(min / 60)
    const m = min % 60
    return h > 0 ? `${h}s ${m}d` : `${m}d`
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Rotalar</h1>
        <Button onClick={openCreate} size="sm"><Plus size={16} /> Rota Ekle</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">ROTA</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">MESAFE</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">SÜRE</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">DURUM</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400">Yükleniyor...</td></tr>
            ) : routes.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400">Rota bulunamadı</td></tr>
            ) : routes.map(r => (
              <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2 font-medium text-gray-900">
                    {r.origin}
                    <ArrowRight size={14} className="text-gray-400" />
                    {r.destination}
                  </div>
                </td>
                <td className="px-5 py-3 text-gray-600">{r.distance_km ? `${r.distance_km} km` : '–'}</td>
                <td className="px-5 py-3 text-gray-600">{durationLabel(r.duration_min)}</td>
                <td className="px-5 py-3">
                  <Badge variant={r.is_active ? 'green' : 'red'}>{r.is_active ? 'Aktif' : 'Pasif'}</Badge>
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => openEdit(r)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(r.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Rotayı Düzenle' : 'Yeni Rota'}>
        <div className="flex flex-col gap-4">
          <Input label="Kalkış Noktası" value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))} placeholder="Antalya Airport" required />
          <Input label="Varış Noktası" value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} placeholder="Kemer" required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Mesafe (km)" type="number" min={0} step="0.1" value={form.distance_km ?? ''} onChange={e => setForm(f => ({ ...f, distance_km: e.target.value ? +e.target.value : null }))} placeholder="60" />
            <Input label="Süre (dakika)" type="number" min={0} value={form.duration_min ?? ''} onChange={e => setForm(f => ({ ...f, duration_min: e.target.value ? +e.target.value : null }))} placeholder="55" />
          </div>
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
