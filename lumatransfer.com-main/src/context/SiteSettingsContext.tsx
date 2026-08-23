import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'

export interface SiteSettings {
  company_name: string
  top_bar_phone: string
  top_bar_whatsapp: string
  top_bar_email: string
  social_facebook: string
  social_instagram: string
  social_twitter: string
  social_youtube: string
  footer_address: string
  footer_copyright: string
  roundtrip_discount: string
  hero_badge_text: string
  logo_url: string
  about_title_tr: string
  about_title_en: string
  about_content_tr: string
  about_content_en: string
  tursab_number: string
  tursab_logo_url: string
  contact_gallery_1: string
  contact_gallery_2: string
  contact_gallery_3: string
  contact_gallery_4: string
  contact_map_embed: string
  moments_title_tr: string
  moments_title_en: string
  moments_subtitle_tr: string
  moments_subtitle_en: string
  moments_gallery_1: string
  moments_gallery_2: string
  moments_gallery_3: string
  moments_gallery_4: string
  moments_gallery_5: string
}

const defaults: SiteSettings = {
  company_name: 'LumaTransfer',
  top_bar_phone: '+90 500 123 45 67',
  top_bar_whatsapp: '+90 500 123 45 67',
  top_bar_email: 'info@lumatransfer.com',
  social_facebook: '',
  social_instagram: '',
  social_twitter: '',
  social_youtube: '',
  footer_address: 'Antalya, Türkiye',
  footer_copyright: 'Copyright © 2025 Sofcorp markasıdır. | Creative yalpyy',
  roundtrip_discount: '10',
  hero_badge_text: "Antalya'nın #1 VIP Transfer Hizmeti",
  logo_url: '',
  about_title_tr: 'Hakkımızda',
  about_title_en: 'About Us',
  about_content_tr: '',
  about_content_en: '',
  tursab_number: '',
  tursab_logo_url: '',
  contact_gallery_1: '',
  contact_gallery_2: '',
  contact_gallery_3: '',
  contact_gallery_4: '',
  contact_map_embed: '',
  moments_title_tr: 'Özel anlar, güzel birliktelikler.',
  moments_title_en: 'Special moments, beautiful memories.',
  moments_subtitle_tr: 'Her yolculukta unutulmaz deneyimler yaratıyoruz. VIP transferden özel turlara, sizi her zaman en iyi şekilde ağırlıyoruz.',
  moments_subtitle_en: 'We create unforgettable experiences on every journey. From VIP transfers to private tours, we always take the best care of you.',
  moments_gallery_1: '',
  moments_gallery_2: '',
  moments_gallery_3: '',
  moments_gallery_4: '',
  moments_gallery_5: '',
}

interface SiteSettingsContextType {
  settings: SiteSettings
  reload: () => void
}

const SiteSettingsContext = createContext<SiteSettingsContextType | null>(null)

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(defaults)

  async function load() {
    const { data } = await supabase.from('site_settings').select('key, value')
    if (!data) return
    const map: Partial<SiteSettings> = {}
    data.forEach((row: { key: string; value: string | null }) => {
      if (row.key in defaults) {
        (map as Record<string, string>)[row.key] = row.value ?? ''
      }
    })
    setSettings({ ...defaults, ...map })
  }

  useEffect(() => { load() }, [])

  return (
    <SiteSettingsContext.Provider value={{ settings, reload: load }}>
      {children}
    </SiteSettingsContext.Provider>
  )
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext)
  if (!ctx) throw new Error('useSiteSettings must be used inside SiteSettingsProvider')
  return ctx
}
