import { useEffect, useState } from 'react'
import { Save, Eye, EyeOff, ScrollText } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { LegalPage } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import toast from 'react-hot-toast'

const SLUGS = [
  { slug: 'terms',     label: 'Kullanım Koşulları' },
  { slug: 'privacy',   label: 'Gizlilik ve Güvenlik' },
  { slug: 'passenger', label: 'Yolcu Taşıma Sözleşmesi' },
  { slug: 'purchase',  label: 'Satın Alma Sözleşmesi' },
  { slug: 'gdpr',      label: 'Veri Koruma (KVKK)' },
]

export default function LegalAdmin() {
  const [pages, setPages] = useState<Record<string, LegalPage>>({})
  const [activeSlug, setActiveSlug] = useState('terms')
  const [form, setForm] = useState<Partial<LegalPage>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState<'tr' | 'en' | null>(null)

  async function load() {
    const { data } = await supabase.from('legal_pages').select('*')
    const map: Record<string, LegalPage> = {}
    data?.forEach(p => { map[p.slug] = p })
    setPages(map)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  useEffect(() => {
    const page = pages[activeSlug]
    if (page) {
      setForm({ ...page })
    } else {
      setForm({ slug: activeSlug, title_tr: '', title_en: null, content_tr: null, content_en: null })
    }
    setPreview(null)
  }, [activeSlug, pages])

  async function save() {
    if (!form.title_tr?.trim()) { toast.error('Türkçe başlık zorunludur'); return }
    setSaving(true)
    const payload = {
      slug: activeSlug,
      title_tr: form.title_tr ?? '',
      title_en: form.title_en ?? null,
      content_tr: form.content_tr ?? null,
      content_en: form.content_en ?? null,
    }
    const { error } = await supabase
      .from('legal_pages')
      .upsert(payload, { onConflict: 'slug' })
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success('Yasal sayfa kaydedildi')
    load()
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Yükleniyor...</div>

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Yasal Sayfalar</h1>
        <Button onClick={save} loading={saving}><Save size={15} /> Kaydet</Button>
      </div>

      {/* Tab row */}
      <div className="flex gap-2 bg-gray-100 rounded-xl p-1 w-fit">
        {SLUGS.map(({ slug, label }) => (
          <button
            key={slug}
            onClick={() => setActiveSlug(slug)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeSlug === slug ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
            {pages[slug] && <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-green-500 align-middle" />}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Turkish */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">🇹🇷</span>
            <h2 className="font-semibold text-gray-900">Türkçe</h2>
            <button
              onClick={() => setPreview(preview === 'tr' ? null : 'tr')}
              className="ml-auto flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
            >
              {preview === 'tr' ? <EyeOff size={13} /> : <Eye size={13} />}
              {preview === 'tr' ? 'Düzenle' : 'Önizle'}
            </button>
          </div>
          <Input
            label="Başlık (TR)"
            value={form.title_tr ?? ''}
            onChange={e => setForm(f => ({ ...f, title_tr: e.target.value }))}
          />
          {preview === 'tr' ? (
            <div
              className="prose prose-sm prose-gray max-w-none min-h-[300px] border border-gray-200 rounded-lg p-4 overflow-auto"
              dangerouslySetInnerHTML={{ __html: form.content_tr ?? '<p class="text-gray-400">İçerik yok</p>' }}
            />
          ) : (
            <div>
              <label className="text-sm font-medium text-gray-700">İçerik (HTML)</label>
              <textarea
                value={form.content_tr ?? ''}
                onChange={e => setForm(f => ({ ...f, content_tr: e.target.value || null }))}
                rows={18}
                placeholder="<h2>Başlık</h2><p>İçerik buraya...</p>"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-xs font-mono outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
              />
            </div>
          )}
        </div>

        {/* English */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">🇬🇧</span>
            <h2 className="font-semibold text-gray-900">English</h2>
            <button
              onClick={() => setPreview(preview === 'en' ? null : 'en')}
              className="ml-auto flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
            >
              {preview === 'en' ? <EyeOff size={13} /> : <Eye size={13} />}
              {preview === 'en' ? 'Edit' : 'Preview'}
            </button>
          </div>
          <Input
            label="Title (EN)"
            value={form.title_en ?? ''}
            onChange={e => setForm(f => ({ ...f, title_en: e.target.value || null }))}
          />
          {preview === 'en' ? (
            <div
              className="prose prose-sm prose-gray max-w-none min-h-[300px] border border-gray-200 rounded-lg p-4 overflow-auto"
              dangerouslySetInnerHTML={{ __html: form.content_en ?? '<p class="text-gray-400">No content</p>' }}
            />
          ) : (
            <div>
              <label className="text-sm font-medium text-gray-700">Content (HTML)</label>
              <textarea
                value={form.content_en ?? ''}
                onChange={e => setForm(f => ({ ...f, content_en: e.target.value || null }))}
                rows={18}
                placeholder="<h2>Title</h2><p>Content here...</p>"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-xs font-mono outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-400 bg-amber-50 border border-amber-100 rounded-lg px-4 py-3">
        <ScrollText size={14} className="text-amber-500 shrink-0" />
        Sayfalar sırasıyla <strong>/legal/terms</strong>, <strong>/legal/privacy</strong>, <strong>/legal/gdpr</strong> adreslerinde yayınlanır.
        Footer bağlantılarına otomatik eklenir.
      </div>

      <div className="flex justify-end">
        <Button onClick={save} loading={saving} size="lg"><Save size={15} /> Kaydet</Button>
      </div>
    </div>
  )
}
