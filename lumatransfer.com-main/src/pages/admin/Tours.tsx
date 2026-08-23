import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Compass } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tour, TourInsert } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import toast from 'react-hot-toast'

const emptyTour: TourInsert = {
  name: '', name_en: null, slug: null,
  description: null, description_en: null,
  duration_hours: null, max_capacity: 8, image_url: null, highlights: [],
  price_usd: 0, price_eur: 0, price_try: 0, is_active: true, is_featured: false,
}

export default function Tours() {
  const [tours, setTours] = useState<Tour[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Tour | null>(null)
  const [form, setForm] = useState<TourInsert>(emptyTour)
  const [highlightsText, setHighlightsText] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('tours').select('*').order('created_at')
    setTours(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openCreate() {
    setEditing(null)
    setForm(emptyTour)
    setHighlightsText('')
    setModal(true)
  }

  function openEdit(t: Tour) {
    setEditing(t)
    setForm({
      name: t.name, name_en: t.name_en, slug: t.slug,
      description: t.description, description_en: t.description_en,
      duration_hours: t.duration_hours, max_capacity: t.max_capacity, image_url: t.image_url,
      highlights: t.highlights, price_usd: t.price_usd, price_eur: t.price_eur, price_try: t.price_try,
      is_active: t.is_active, is_featured: t.is_featured,
    })
    setHighlightsText(t.highlights.join('\n'))
    setModal(true)
  }

  async function save() {
    if (!form.name.trim()) { toast.error('Tur adı zorunludur'); return }
    setSaving(true)
    const payload = { ...form, highlights: highlightsText.split('\n').map(s => s.trim()).filter(Boolean) }
    const { error } = editing
      ? await supabase.from('tours').update(payload).eq('id', editing.id)
      : await supabase.from('tours').insert(payload)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'Tur güncellendi' : 'Tur eklendi')
    setModal(false)
    load()
  }

  async function remove(id: string) {
    if (!confirm('Bu turu silmek istediğinize emin misiniz?')) return
    await supabase.from('tours').delete().eq('id', id)
    toast.success('Tur silindi')
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Turlar</h1>
        <Button onClick={openCreate} size="sm"><Plus size={16} /> Tur Ekle</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full text-center py-10 text-gray-400">Yükleniyor...</div>
        ) : tours.length === 0 ? (
          <div className="col-span-full text-center py-10 text-gray-400">
            <Compass size={32} className="mx-auto mb-3 opacity-30" />
            Tur bulunamadı
          </div>
        ) : tours.map(t => (
          <div key={t.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {t.image_url ? (
              <img src={t.image_url} alt={t.name} className="w-full h-40 object-cover" />
            ) : (
              <div className="w-full h-40 bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
                <Compass size={40} className="text-amber-400" />
              </div>
            )}
            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold text-gray-900">{t.name}</h3>
                <Badge variant={t.is_active ? 'green' : 'red'}>{t.is_active ? 'Aktif' : 'Pasif'}</Badge>
              </div>
              {t.description && <p className="text-xs text-gray-500 mb-3 line-clamp-2">{t.description}</p>}
              <div className="grid grid-cols-3 gap-2 text-center mb-3">
                <div className="bg-gray-50 rounded-lg p-2">
                  <div className="text-xs text-gray-400">USD</div>
                  <div className="text-sm font-bold text-gray-900">${t.price_usd}</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-2">
                  <div className="text-xs text-gray-400">EUR</div>
                  <div className="text-sm font-bold text-gray-900">€{t.price_eur}</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-2">
                  <div className="text-xs text-gray-400">TRY</div>
                  <div className="text-sm font-bold text-gray-900">₺{t.price_try}</div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{t.duration_hours ? `${t.duration_hours} saat` : '–'} • max {t.max_capacity} kişi</span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(t)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => remove(t.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Turu Düzenle' : 'Yeni Tur'} size="lg">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tur Adı" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Antalya Şehir Turu" required />
            <Input label="Slug (URL)" value={form.slug ?? ''} onChange={e => setForm(f => ({ ...f, slug: e.target.value || null }))} placeholder="antalya-sehir-turu" hint="Boş bırakılırsa otomatik oluşturulur" />
          </div>
          <Input label="Tour Name (EN)" value={form.name_en ?? ''} onChange={e => setForm(f => ({ ...f, name_en: e.target.value || null }))} placeholder="Antalya City Tour" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Açıklama (TR)</label>
              <textarea
                value={form.description ?? ''}
                onChange={e => setForm(f => ({ ...f, description: e.target.value || null }))}
                rows={3}
                placeholder="Tur hakkında kısa bir açıklama..."
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Description (EN)</label>
              <textarea
                value={form.description_en ?? ''}
                onChange={e => setForm(f => ({ ...f, description_en: e.target.value || null }))}
                rows={3}
                placeholder="Short description about the tour..."
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Süre (saat)" type="number" min={0} step="0.5" value={form.duration_hours ?? ''}
              onChange={e => setForm(f => ({ ...f, duration_hours: e.target.value ? +e.target.value : null }))} placeholder="8" />
            <Input label="Maks. Kapasite" type="number" min={1} value={form.max_capacity}
              onChange={e => setForm(f => ({ ...f, max_capacity: +e.target.value }))} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Fiyat (USD)" type="number" min={0} step="0.01" value={form.price_usd}
              onChange={e => setForm(f => ({ ...f, price_usd: +e.target.value }))} />
            <Input label="Fiyat (EUR)" type="number" min={0} step="0.01" value={form.price_eur}
              onChange={e => setForm(f => ({ ...f, price_eur: +e.target.value }))} />
            <Input label="Fiyat (TRY)" type="number" min={0} step="0.01" value={form.price_try}
              onChange={e => setForm(f => ({ ...f, price_try: +e.target.value }))} />
          </div>
          <Input label="Resim URL (opsiyonel)" value={form.image_url ?? ''} onChange={e => setForm(f => ({ ...f, image_url: e.target.value || null }))} placeholder="https://..." />
          <div>
            <label className="text-sm font-medium text-gray-700">Öne Çıkanlar (her satıra bir madde)</label>
            <textarea
              value={highlightsText}
              onChange={e => setHighlightsText(e.target.value)}
              rows={4}
              placeholder="Sümela Manastırı ziyareti&#10;Öğle yemeği dahil&#10;Rehberli tur"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Durum" value={form.is_active ? 'true' : 'false'} onChange={e => setForm(f => ({ ...f, is_active: e.target.value === 'true' }))}>
              <option value="true">Aktif</option>
              <option value="false">Pasif</option>
            </Select>
            <Select label="Ana Sayfada Göster" value={form.is_featured ? 'true' : 'false'}
              onChange={e => setForm(f => ({ ...f, is_featured: e.target.value === 'true' }))}>
              <option value="false">Hayır</option>
              <option value="true">Evet — Öne Çıkar</option>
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
