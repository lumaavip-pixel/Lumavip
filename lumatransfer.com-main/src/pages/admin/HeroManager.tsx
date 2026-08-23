import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, GripVertical, Image } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import toast from 'react-hot-toast'

interface HeroSlide {
  id: string
  title_tr: string
  title_en: string | null
  subtitle_tr: string | null
  subtitle_en: string | null
  image_url: string
  sort_order: number
  is_active: boolean
  created_at: string
}

type SlideForm = Omit<HeroSlide, 'id' | 'created_at'>

const emptySlide: SlideForm = {
  title_tr: '', title_en: '',
  subtitle_tr: '', subtitle_en: '',
  image_url: '', sort_order: 0, is_active: true,
}

export default function HeroManager() {
  const [slides, setSlides] = useState<HeroSlide[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<HeroSlide | null>(null)
  const [form, setForm] = useState<SlideForm>(emptySlide)
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('hero_slides').select('*').order('sort_order')
    setSlides(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openCreate() { setEditing(null); setForm({ ...emptySlide, sort_order: slides.length }); setModal(true) }
  function openEdit(s: HeroSlide) {
    setEditing(s)
    setForm({ title_tr: s.title_tr, title_en: s.title_en ?? '', subtitle_tr: s.subtitle_tr ?? '', subtitle_en: s.subtitle_en ?? '', image_url: s.image_url, sort_order: s.sort_order, is_active: s.is_active })
    setModal(true)
  }

  async function save() {
    if (!form.title_tr.trim() || !form.image_url.trim()) { toast.error('Başlık ve görsel URL zorunludur'); return }
    setSaving(true)
    const { error } = editing
      ? await supabase.from('hero_slides').update(form).eq('id', editing.id)
      : await supabase.from('hero_slides').insert(form)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'Slide güncellendi' : 'Slide eklendi')
    setModal(false)
    load()
  }

  async function remove(id: string) {
    if (!confirm('Bu slide\'ı silmek istediğinize emin misiniz?')) return
    await supabase.from('hero_slides').delete().eq('id', id)
    toast.success('Slide silindi')
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Hero Yönetimi</h1>
        <Button onClick={openCreate} size="sm"><Plus size={16} /> Slide Ekle</Button>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-700">
        <strong>Görsel URL:</strong> Unsplash, Cloudinary veya Supabase Storage URL'si girebilirsiniz.
        Önerilen boyut: 1600 × 900px (16:9).
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400">Yükleniyor...</div>
      ) : slides.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <Image size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-400">Henüz slide eklenmemiş</p>
        </div>
      ) : (
        <div className="space-y-3">
          {slides.map(s => (
            <div key={s.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex gap-4 p-4">
              <div className="w-40 h-24 rounded-lg overflow-hidden shrink-0 bg-gray-100">
                {s.image_url ? (
                  <img src={s.image_url} alt={s.title_tr} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <Image size={24} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <GripVertical size={14} className="text-gray-300" />
                  <span className="text-xs text-gray-400">Sıra: {s.sort_order}</span>
                  <Badge variant={s.is_active ? 'green' : 'red'}>{s.is_active ? 'Aktif' : 'Pasif'}</Badge>
                </div>
                <h3 className="font-semibold text-gray-900 truncate">{s.title_tr}</h3>
                {s.title_en && <p className="text-xs text-gray-400 truncate">{s.title_en}</p>}
                {s.subtitle_tr && <p className="text-sm text-gray-500 mt-1 line-clamp-1">{s.subtitle_tr}</p>}
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <button onClick={() => openEdit(s)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                  <Pencil size={14} />
                </button>
                <button onClick={() => remove(s.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Slide Düzenle' : 'Yeni Slide'} size="lg">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Başlık (TR) *" value={form.title_tr} onChange={e => setForm(f => ({ ...f, title_tr: e.target.value }))} placeholder="VIP Transfer Hizmetleri" />
            <Input label="Başlık (EN)" value={form.title_en ?? ''} onChange={e => setForm(f => ({ ...f, title_en: e.target.value }))} placeholder="VIP Transfer Services" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Alt Başlık (TR)" value={form.subtitle_tr ?? ''} onChange={e => setForm(f => ({ ...f, subtitle_tr: e.target.value }))} placeholder="Antalya'dan otel transferleri..." />
            <Input label="Alt Başlık (EN)" value={form.subtitle_en ?? ''} onChange={e => setForm(f => ({ ...f, subtitle_en: e.target.value }))} placeholder="Hotel transfers from Antalya..." />
          </div>
          <Input
            label="Görsel URL *"
            value={form.image_url}
            onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
            placeholder="https://images.unsplash.com/..."
            hint="1600x900px boyutunda bir görsel URL'si girin"
          />
          {form.image_url && (
            <div className="rounded-lg overflow-hidden h-36 bg-gray-100">
              <img src={form.image_url} alt="preview" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Input label="Sıra" type="number" min={0} value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: +e.target.value }))} />
            <Select label="Durum" value={form.is_active ? 'true' : 'false'} onChange={e => setForm(f => ({ ...f, is_active: e.target.value === 'true' }))}>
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
