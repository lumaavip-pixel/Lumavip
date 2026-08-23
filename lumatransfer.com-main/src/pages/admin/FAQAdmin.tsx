import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, HelpCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { FAQ, FAQInsert } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import toast from 'react-hot-toast'

const emptyFAQ: FAQInsert = {
  question_tr: '', question_en: null,
  answer_tr: '', answer_en: null,
  category: 'Genel', sort_order: 0, is_active: true,
}

export default function FAQAdmin() {
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<FAQ | null>(null)
  const [form, setForm] = useState<FAQInsert>(emptyFAQ)
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('faqs').select('*').order('sort_order')
    setFaqs(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openCreate() {
    setEditing(null)
    setForm(emptyFAQ)
    setModal(true)
  }

  function openEdit(faq: FAQ) {
    setEditing(faq)
    setForm({
      question_tr: faq.question_tr, question_en: faq.question_en,
      answer_tr: faq.answer_tr, answer_en: faq.answer_en,
      category: faq.category, sort_order: faq.sort_order, is_active: faq.is_active,
    })
    setModal(true)
  }

  async function save() {
    if (!form.question_tr.trim() || !form.answer_tr.trim()) {
      toast.error('Türkçe soru ve cevap zorunludur')
      return
    }
    setSaving(true)
    const { error } = editing
      ? await supabase.from('faqs').update(form).eq('id', editing.id)
      : await supabase.from('faqs').insert(form)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'SSS güncellendi' : 'SSS eklendi')
    setModal(false)
    load()
  }

  async function remove(id: string) {
    if (!confirm('Bu SSS\'yi silmek istediğinize emin misiniz?')) return
    await supabase.from('faqs').delete().eq('id', id)
    toast.success('SSS silindi')
    load()
  }

  async function toggleActive(faq: FAQ) {
    await supabase.from('faqs').update({ is_active: !faq.is_active }).eq('id', faq.id)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Sıkça Sorulan Sorular</h1>
        <Button onClick={openCreate} size="sm"><Plus size={16} /> Soru Ekle</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="text-center py-10 text-gray-400">Yükleniyor...</div>
        ) : faqs.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <HelpCircle size={32} className="mx-auto mb-3 opacity-30" />
            Henüz SSS eklenmemiş
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Sıra</th>
                <th className="px-4 py-3 text-left">Soru (TR)</th>
                <th className="px-4 py-3 text-left">Kategori</th>
                <th className="px-4 py-3 text-left">EN</th>
                <th className="px-4 py-3 text-left">Durum</th>
                <th className="px-4 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {faqs.map(faq => (
                <tr key={faq.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-400">{faq.sort_order}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 max-w-xs">
                    <div className="line-clamp-2">{faq.question_tr}</div>
                    <div className="text-xs text-gray-400 line-clamp-1 mt-0.5">{faq.answer_tr}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{faq.category}</td>
                  <td className="px-4 py-3">
                    <Badge variant={faq.question_en ? 'green' : 'yellow'}>{faq.question_en ? 'Var' : 'Yok'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(faq)}>
                      <Badge variant={faq.is_active ? 'green' : 'red'}>{faq.is_active ? 'Aktif' : 'Pasif'}</Badge>
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(faq)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => remove(faq.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'SSS Düzenle' : 'Yeni SSS'} size="lg">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Soru (Türkçe) *</label>
            <textarea
              value={form.question_tr}
              onChange={e => setForm(f => ({ ...f, question_tr: e.target.value }))}
              rows={2}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Cevap (Türkçe) *</label>
            <textarea
              value={form.answer_tr}
              onChange={e => setForm(f => ({ ...f, answer_tr: e.target.value }))}
              rows={4}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Soru (İngilizce)</label>
            <textarea
              value={form.question_en ?? ''}
              onChange={e => setForm(f => ({ ...f, question_en: e.target.value || null }))}
              rows={2}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Cevap (İngilizce)</label>
            <textarea
              value={form.answer_en ?? ''}
              onChange={e => setForm(f => ({ ...f, answer_en: e.target.value || null }))}
              rows={4}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Kategori" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Genel" />
            <Input label="Sıra No" type="number" min={0} value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: +e.target.value }))} />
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
