import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Car } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Vehicle, VehicleInsert } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import toast from 'react-hot-toast'

const emptyVehicle: VehicleInsert = {
  name: '', category: 'sedan', capacity: 4,
  image_url: null, features: [], is_active: true,
  specs: null, gallery_images: [], sort_order: 0, short_desc: null,
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Vehicle | null>(null)
  const [form, setForm] = useState<VehicleInsert>(emptyVehicle)
  const [featuresText, setFeaturesText] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('vehicles').select('*').order('created_at')
    setVehicles(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openCreate() {
    setEditing(null)
    setForm(emptyVehicle)
    setFeaturesText('')
    setModal(true)
  }

  function openEdit(v: Vehicle) {
    setEditing(v)
    setForm({ name: v.name, category: v.category, capacity: v.capacity, image_url: v.image_url, features: v.features, is_active: v.is_active, specs: v.specs, gallery_images: v.gallery_images ?? [], sort_order: v.sort_order ?? 0, short_desc: v.short_desc })
    setFeaturesText(v.features.join(', '))
    setModal(true)
  }

  async function save() {
    setSaving(true)
    const payload = { ...form, features: featuresText.split(',').map(s => s.trim()).filter(Boolean) }
    const { error } = editing
      ? await supabase.from('vehicles').update(payload).eq('id', editing.id)
      : await supabase.from('vehicles').insert(payload)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'Araç güncellendi' : 'Araç eklendi')
    setModal(false)
    load()
  }

  async function remove(id: string) {
    if (!confirm('Bu aracı silmek istediğinize emin misiniz?')) return
    const { error } = await supabase.from('vehicles').delete().eq('id', id)
    if (error) { toast.error(error.message); return }
    toast.success('Araç silindi')
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Araçlar</h1>
        <Button onClick={openCreate} size="sm">
          <Plus size={16} /> Araç Ekle
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">ARAÇ ADI</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">KATEGORİ</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">KAPASİTE</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">ÖZELLİKLER</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">DURUM</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-gray-400">Yükleniyor...</td></tr>
            ) : vehicles.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-gray-400">Araç bulunamadı</td></tr>
            ) : vehicles.map(v => (
              <tr key={v.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-gray-900">
                  <div className="flex items-center gap-2">
                    <Car size={16} className="text-gray-400" />
                    {v.name}
                  </div>
                </td>
                <td className="px-5 py-3 capitalize text-gray-600">{v.category}</td>
                <td className="px-5 py-3 text-gray-600">{v.capacity} kişi</td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap gap-1">
                    {v.features.slice(0, 3).map(f => (
                      <Badge key={f} variant="blue">{f}</Badge>
                    ))}
                    {v.features.length > 3 && <Badge variant="gray">+{v.features.length - 3}</Badge>}
                  </div>
                </td>
                <td className="px-5 py-3">
                  <Badge variant={v.is_active ? 'green' : 'red'}>{v.is_active ? 'Aktif' : 'Pasif'}</Badge>
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => openEdit(v)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(v.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Aracı Düzenle' : 'Yeni Araç'}>
        <div className="flex flex-col gap-4">
          <Input label="Araç Adı" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Mercedes E-Class" required />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Kategori" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="sedan">Sedan</option>
              <option value="minivan">Minivan</option>
              <option value="vip-van">VIP Van</option>
              <option value="bus">Minibüs</option>
            </Select>
            <Input label="Kapasite" type="number" min={1} max={60} value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: +e.target.value }))} />
          </div>
          <Input label="Resim URL (opsiyonel)" value={form.image_url ?? ''} onChange={e => setForm(f => ({ ...f, image_url: e.target.value || null }))} placeholder="https://..." />
          <Input label="Özellikler (virgülle ayırın)" value={featuresText} onChange={e => setFeaturesText(e.target.value)} placeholder="WiFi, Water, Air Conditioning" hint="Virgülle ayırarak giriniz" />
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
