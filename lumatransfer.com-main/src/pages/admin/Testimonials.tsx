import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Star } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Testimonial, TestimonialInsert } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import toast from 'react-hot-toast'

const emptyItem: TestimonialInsert = {
  author_name: '',
  author_role: null,
  content: '',
  rating: 5,
  avatar_url: null,
  is_active: true,
  sort_order: 0,
}

export default function Testimonials() {
  const [items, setItems]   = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]   = useState(false)
  const [editing, setEditing] = useState<Testimonial | null>(null)
  const [form, setForm]     = useState<TestimonialInsert>(emptyItem)
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('testimonials').select('*').order('sort_order')
    setItems(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openCreate() { setEditing(null); setForm(emptyItem); setModal(true) }
  function openEdit(item: Testimonial) {
    setEditing(item)
    setForm({
      author_name: item.author_name,
      author_role: item.author_role,
      content: item.content,
      rating: item.rating,
      avatar_url: item.avatar_url,
      is_active: item.is_active,
      sort_order: item.sort_order,
    })
    setModal(true)
  }

  async function save() {
    if (!form.author_name.trim() || !form.content.trim()) {
      toast.error('Ad ve yorum içeriği zorunludur')
      return
    }
    setSaving(true)
    const { error } = editing
      ? await supabase.from('testimonials').update(form).eq('id', editing.id)
      : await supabase.from('testimonials').insert(form)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'Yorum güncellendi' : 'Yorum eklendi')
    setModal(false)
    load()
  }

  async function remove(id: string) {
    if (!confirm('Bu yorumu silmek istediğinize emin misiniz?')) return
    await supabase.from('testimonials').delete().eq('id', id)
    toast.success('Yorum silindi')
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Müşteri Yorumları</h1>
          <p className="text-sm text-gray-500 mt-1">Ana sayfada Swiper slider olarak gösterilir</p>
        </div>
        <Button onClick={openCreate} size="sm"><Plus size={16} /> Yorum Ekle</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">YAZAR</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">YORUM</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">PUAN</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">SIRA</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">DURUM</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-gray-400">Yükleniyor...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-gray-400">Yorum bulunamadı</td></tr>
            ) : items.map(item => (
              <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-3">
                  <div className="font-medium text-gray-900">{item.author_name}</div>
                  {item.author_role && <div className="text-xs text-gray-400">{item.author_role}</div>}
                </td>
                <td className="px-5 py-3 max-w-xs">
                  <p className="text-gray-600 line-clamp-2 text-xs">{item.content}</p>
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} className={i < item.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'} />
                    ))}
                  </div>
                </td>
                <td className="px-5 py-3 text-gray-600">{item.sort_order}</td>
                <td className="px-5 py-3">
                  <Badge variant={item.is_active ? 'green' : 'red'}>{item.is_active ? 'Aktif' : 'Pasif'}</Badge>
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => openEdit(item)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(item.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Yorumu Düzenle' : 'Yeni Yorum'} size="lg">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Yazar Adı *"
              value={form.author_name}
              onChange={e => setForm(f => ({ ...f, author_name: e.target.value }))}
              placeholder="Michael Johnson"
              required
            />
            <Input
              label="Ülke / Unvan"
              value={form.author_role ?? ''}
              onChange={e => setForm(f => ({ ...f, author_role: e.target.value || null }))}
              placeholder="United Kingdom"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Yorum İçeriği *</label>
            <textarea
              value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              rows={4}
              placeholder="Müşteri yorumu buraya..."
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
            />
          </div>

          <Input
            label="Avatar URL (opsiyonel)"
            value={form.avatar_url ?? ''}
            onChange={e => setForm(f => ({ ...f, avatar_url: e.target.value || null }))}
            placeholder="https://..."
          />

          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Puan"
              value={String(form.rating)}
              onChange={e => setForm(f => ({ ...f, rating: +e.target.value }))}
            >
              {[5, 4, 3, 2, 1].map(r => (
                <option key={r} value={r}>{'★'.repeat(r)} ({r})</option>
              ))}
            </Select>
            <Input
              label="Sıra No"
              type="number"
              min={0}
              value={form.sort_order}
              onChange={e => setForm(f => ({ ...f, sort_order: +e.target.value }))}
            />
            <Select
              label="Durum"
              value={form.is_active ? 'true' : 'false'}
              onChange={e => setForm(f => ({ ...f, is_active: e.target.value === 'true' }))}
            >
              <option value="true">Aktif</option>
              <option value="false">Pasif</option>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>İptal</Button>
            <Button onClick={save} loading={saving}>{editing ? 'Güncelle' : 'Ekle'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
