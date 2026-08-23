import { useEffect, useState } from 'react'
import { Save, Globe, Phone, Share2, Info } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import toast from 'react-hot-toast'

type SettingsMap = Record<string, string>

const SECTIONS = [
  {
    title: 'Genel Bilgiler',
    icon: Info,
    keys: [
      { key: 'company_name',       label: 'Şirket Adı' },
      { key: 'logo_url',           label: 'Logo URL', hint: 'Şirket logosunun tam URL adresi (PNG/SVG önerilir)' },
      { key: 'hero_badge_text',    label: 'Hero Badge Metni' },
      { key: 'roundtrip_discount', label: 'Gidiş-Dönüş İndirimi (%)', hint: 'Gidiş-dönüş için uygulanacak indirim yüzdesi' },
    ],
  },
  {
    title: 'İletişim (Top Bar)',
    icon: Phone,
    keys: [
      { key: 'top_bar_phone',    label: 'Telefon Numarası' },
      { key: 'top_bar_whatsapp', label: 'WhatsApp Numarası' },
      { key: 'top_bar_email',    label: 'E-posta Adresi' },
    ],
  },
  {
    title: 'Sosyal Medya',
    icon: Share2,
    keys: [
      { key: 'social_facebook',  label: 'Facebook URL' },
      { key: 'social_instagram', label: 'Instagram URL' },
      { key: 'social_twitter',   label: 'Twitter/X URL' },
      { key: 'social_youtube',   label: 'YouTube URL' },
    ],
  },
  {
    title: 'Footer',
    icon: Globe,
    keys: [
      { key: 'footer_address',   label: 'Adres' },
      { key: 'footer_copyright', label: 'Telif Hakkı Metni' },
    ],
  },
  {
    title: 'TÜRSAB',
    icon: Info,
    keys: [
      { key: 'tursab_number',    label: 'TÜRSAB Yetki Belge No' },
      { key: 'tursab_logo_url',  label: 'TÜRSAB Logo URL' },
    ],
  },
]

export default function SiteSettings() {
  const { reload } = useSiteSettings()
  const [values, setValues] = useState<SettingsMap>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('site_settings').select('key, value').then(({ data }) => {
      const map: SettingsMap = {}
      data?.forEach((r: { key: string; value: string | null }) => { map[r.key] = r.value ?? '' })
      setValues(map)
      setLoading(false)
    })
  }, [])

  async function save() {
    setSaving(true)
    const upserts = Object.entries(values).map(([key, value]) => ({ key, value }))
    const { error } = await supabase.from('site_settings').upsert(upserts, { onConflict: 'key' })
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success('Site ayarları kaydedildi')
    reload()
  }

  function set(key: string, value: string) {
    setValues(v => ({ ...v, [key]: value }))
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Yükleniyor...</div>

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Site Ayarları</h1>
        <Button onClick={save} loading={saving}>
          <Save size={15} /> Tüm Ayarları Kaydet
        </Button>
      </div>

      {SECTIONS.map(({ title, icon: Icon, keys }) => (
        <div key={title} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <Icon size={15} className="text-amber-600" />
            </div>
            <h2 className="font-semibold text-gray-900">{title}</h2>
          </div>
          <div className="grid gap-4">
            {keys.map(({ key, label, hint }: { key: string; label: string; hint?: string }) => (
              <Input
                key={key}
                label={label}
                value={values[key] ?? ''}
                onChange={e => set(key, e.target.value)}
                hint={hint}
              />
            ))}
          </div>
        </div>
      ))}

      <div className="flex justify-end">
        <Button onClick={save} loading={saving} size="lg">
          <Save size={15} /> Tüm Ayarları Kaydet
        </Button>
      </div>
    </div>
  )
}
