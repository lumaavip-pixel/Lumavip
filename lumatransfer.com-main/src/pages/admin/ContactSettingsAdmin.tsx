import { useEffect, useState } from 'react'
import { Save, Eye, EyeOff, Image, MapPin, Award, FileText } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import toast from 'react-hot-toast'

type SettingsMap = Record<string, string>

export default function ContactSettingsAdmin() {
  const { reload } = useSiteSettings()
  const [values, setValues] = useState<SettingsMap>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewAbout, setPreviewAbout] = useState<'tr' | 'en' | null>(null)

  useEffect(() => {
    supabase.from('site_settings').select('key, value').then(({ data }) => {
      const map: SettingsMap = {}
      data?.forEach((r: { key: string; value: string | null }) => { map[r.key] = r.value ?? '' })
      setValues(map)
      setLoading(false)
    })
  }, [])

  function set(key: string, value: string) {
    setValues(v => ({ ...v, [key]: value }))
  }

  async function save() {
    setSaving(true)
    const upserts = Object.entries(values).map(([key, value]) => ({ key, value }))
    const { error } = await supabase.from('site_settings').upsert(upserts, { onConflict: 'key' })
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success('Ayarlar kaydedildi')
    reload()
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Yükleniyor...</div>

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">İletişim & Hakkımızda Ayarları</h1>
        <Button onClick={save} loading={saving}><Save size={15} /> Kaydet</Button>
      </div>

      {/* TURSAB */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <Award size={15} className="text-amber-600" />
          </div>
          <h2 className="font-semibold text-gray-900">TÜRSAB Bilgileri</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="TÜRSAB Yetki Belge No" value={values.tursab_number ?? ''} onChange={e => set('tursab_number', e.target.value)} placeholder="1234" />
          <Input label="TÜRSAB Logo URL" value={values.tursab_logo_url ?? ''} onChange={e => set('tursab_logo_url', e.target.value)} placeholder="https://..." />
        </div>
        {values.tursab_logo_url && (
          <div className="mt-3">
            <p className="text-xs text-gray-400 mb-1">Logo önizleme:</p>
            <img src={values.tursab_logo_url} alt="TÜRSAB" className="h-12 object-contain" />
          </div>
        )}
      </div>

      {/* Contact gallery */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <Image size={15} className="text-amber-600" />
          </div>
          <h2 className="font-semibold text-gray-900">İletişim Sayfası Galeri</h2>
          <span className="text-xs text-gray-400 ml-1">— 1 büyük + 3 küçük görsel</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map(n => (
            <Input
              key={n}
              label={`Görsel ${n} URL${n === 1 ? ' (Ana — büyük)' : ''}`}
              value={values[`contact_gallery_${n}`] ?? ''}
              onChange={e => set(`contact_gallery_${n}`, e.target.value)}
              placeholder="https://..."
            />
          ))}
        </div>
        {/* Thumbnail row */}
        {[1, 2, 3, 4].some(n => values[`contact_gallery_${n}`]) && (
          <div className="mt-4 flex gap-2 overflow-x-auto">
            {[1, 2, 3, 4].map(n => values[`contact_gallery_${n}`] && (
              <div key={n} className={`shrink-0 rounded-lg overflow-hidden ${n === 1 ? 'w-40 h-28' : 'w-24 h-24'}`}>
                <img src={values[`contact_gallery_${n}`]} alt={`Gallery ${n}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Map embed */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <MapPin size={15} className="text-amber-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Google Maps Embed</h2>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Embed URL</label>
          <textarea
            value={values.contact_map_embed ?? ''}
            onChange={e => set('contact_map_embed', e.target.value)}
            rows={2}
            placeholder="https://www.google.com/maps/embed?pb=..."
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
          />
          <p className="text-xs text-gray-400 mt-1">Google Maps → Paylaş → Haritayı Göm → iframe src adresini yapıştırın</p>
        </div>
      </div>

      {/* About content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <FileText size={15} className="text-amber-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Hakkımızda Sayfası</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Sayfa Başlığı (TR)" value={values.about_title_tr ?? ''} onChange={e => set('about_title_tr', e.target.value)} />
          <Input label="Page Title (EN)" value={values.about_title_en ?? ''} onChange={e => set('about_title_en', e.target.value)} />
        </div>

        <div className="grid gap-5 md:grid-cols-2 mt-4">
          {/* TR content */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700">İçerik (TR — HTML)</label>
              <button
                onClick={() => setPreviewAbout(previewAbout === 'tr' ? null : 'tr')}
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
              >
                {previewAbout === 'tr' ? <EyeOff size={12} /> : <Eye size={12} />}
                {previewAbout === 'tr' ? 'Düzenle' : 'Önizle'}
              </button>
            </div>
            {previewAbout === 'tr' ? (
              <div
                className="prose prose-sm prose-gray max-w-none min-h-[200px] border border-gray-200 rounded-lg p-4 overflow-auto"
                dangerouslySetInnerHTML={{ __html: values.about_content_tr ?? '<p class="text-gray-400">İçerik yok</p>' }}
              />
            ) : (
              <textarea
                value={values.about_content_tr ?? ''}
                onChange={e => set('about_content_tr', e.target.value)}
                rows={10}
                placeholder="<h2>Başlık</h2><p>Şirket hakkında açıklama...</p>"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs font-mono outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
              />
            )}
          </div>

          {/* EN content */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700">Content (EN — HTML)</label>
              <button
                onClick={() => setPreviewAbout(previewAbout === 'en' ? null : 'en')}
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
              >
                {previewAbout === 'en' ? <EyeOff size={12} /> : <Eye size={12} />}
                {previewAbout === 'en' ? 'Edit' : 'Preview'}
              </button>
            </div>
            {previewAbout === 'en' ? (
              <div
                className="prose prose-sm prose-gray max-w-none min-h-[200px] border border-gray-200 rounded-lg p-4 overflow-auto"
                dangerouslySetInnerHTML={{ __html: values.about_content_en ?? '<p class="text-gray-400">No content</p>' }}
              />
            ) : (
              <textarea
                value={values.about_content_en ?? ''}
                onChange={e => set('about_content_en', e.target.value)}
                rows={10}
                placeholder="<h2>Title</h2><p>About the company...</p>"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs font-mono outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={save} loading={saving} size="lg"><Save size={15} /> Tüm Ayarları Kaydet</Button>
      </div>
    </div>
  )
}
