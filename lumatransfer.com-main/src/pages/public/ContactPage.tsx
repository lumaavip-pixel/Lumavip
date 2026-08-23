import { useState } from 'react'
import { Phone, Mail, MapPin, CheckCircle2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { ContactMessageInsert } from '../../types/database'
import TopBar from '../../components/landing/TopBar'
import Navbar from '../../components/landing/Navbar'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useLanguage } from '../../context/LanguageContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import toast from 'react-hot-toast'

export default function ContactPage() {
  const { lang } = useLanguage()
  const { settings } = useSiteSettings()

  const [form, setForm] = useState<ContactMessageInsert>({ full_name: '', email: null, phone: null, message: '' })
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.full_name.trim() || !form.message.trim()) {
      toast.error(lang === 'en' ? 'Name and message are required' : 'Ad ve mesaj zorunludur')
      return
    }
    setLoading(true)
    const { error } = await supabase.from('contact_messages').insert(form)
    setLoading(false)
    if (error) { toast.error(error.message); return }
    setSent(true)
  }

  const gallery = [
    settings.contact_gallery_1,
    settings.contact_gallery_2,
    settings.contact_gallery_3,
    settings.contact_gallery_4,
  ].filter(Boolean)

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <Navbar />

      {/* Hero */}
      <div className="bg-slate-900 py-14 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {lang === 'en' ? 'Contact Us' : 'İletişim'}
          </h1>
          <p className="text-white/50">
            {lang === 'en' ? "We're here 24/7. Let us know how we can help." : '7/24 hizmetinizdeyiz. Size nasıl yardımcı olabileceğimizi bildirin.'}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Contact Form — left */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                {lang === 'en' ? 'Send a Message' : 'Mesaj Gönderin'}
              </h2>

              {sent ? (
                <div className="text-center py-10">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 size={32} className="text-green-500" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">
                    {lang === 'en' ? 'Message Received!' : 'Mesajınız Alındı!'}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {lang === 'en' ? 'We will get back to you as soon as possible.' : 'En kısa sürede size geri dönüş yapacağız.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <Input
                    label={lang === 'en' ? 'Full Name *' : 'Ad Soyad *'}
                    value={form.full_name}
                    onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                    placeholder="John Doe"
                    required
                  />
                  <Input
                    label={lang === 'en' ? 'Phone' : 'Telefon'}
                    type="tel"
                    value={form.phone ?? ''}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value || null }))}
                    placeholder="+90 500 000 00 00"
                  />
                  <Input
                    label={lang === 'en' ? 'Email' : 'E-posta'}
                    type="email"
                    value={form.email ?? ''}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value || null }))}
                    placeholder="john@example.com"
                  />
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {lang === 'en' ? 'Message *' : 'Mesaj *'}
                    </label>
                    <textarea
                      value={form.message}
                      onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                      rows={5}
                      required
                      placeholder={lang === 'en' ? 'How can we help you?' : 'Size nasıl yardımcı olabiliriz?'}
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
                    />
                  </div>
                  <Button type="submit" loading={loading} size="lg" className="w-full">
                    {lang === 'en' ? 'Send Message' : 'Mesaj Gönder'}
                  </Button>
                </form>
              )}
            </div>

            {/* Contact Info */}
            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                {lang === 'en' ? 'Contact Information' : 'İletişim Bilgileri'}
              </h3>
              <div className="space-y-3">
                {settings.top_bar_phone && (
                  <a href={`tel:${settings.top_bar_phone.replace(/\s/g, '')}`}
                     className="flex items-center gap-3 text-sm text-gray-600 hover:text-amber-600 transition-colors">
                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center shrink-0">
                      <Phone size={15} className="text-amber-600" />
                    </div>
                    {settings.top_bar_phone}
                  </a>
                )}
                {settings.top_bar_email && (
                  <a href={`mailto:${settings.top_bar_email}`}
                     className="flex items-center gap-3 text-sm text-gray-600 hover:text-amber-600 transition-colors">
                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center shrink-0">
                      <Mail size={15} className="text-amber-600" />
                    </div>
                    {settings.top_bar_email}
                  </a>
                )}
                {settings.footer_address && (
                  <div className="flex items-start gap-3 text-sm text-gray-600">
                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin size={15} className="text-amber-600" />
                    </div>
                    {settings.footer_address}
                  </div>
                )}
              </div>

              {/* TURSAB badge */}
              {(settings.tursab_number || settings.tursab_logo_url) && (
                <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-4">
                  {settings.tursab_logo_url && (
                    <img src={settings.tursab_logo_url} alt="TÜRSAB" className="h-12 object-contain" />
                  )}
                  {settings.tursab_number && (
                    <div>
                      <div className="text-xs text-gray-400">TÜRSAB Yetki Belge No</div>
                      <div className="font-bold text-gray-900 text-lg font-mono">{settings.tursab_number}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Gallery — right */}
          <div className="lg:w-[420px] shrink-0">
            {gallery.length > 0 && (
              <div className="mb-6">
                {/* Big image */}
                {gallery[0] && (
                  <div className="rounded-2xl overflow-hidden mb-3 aspect-video">
                    <img src={gallery[0]} alt="Gallery 1" className="w-full h-full object-cover" />
                  </div>
                )}
                {/* 3 small images */}
                {gallery.length > 1 && (
                  <div className="grid grid-cols-3 gap-3">
                    {gallery.slice(1, 4).map((img, i) => (
                      <div key={i} className="rounded-xl overflow-hidden aspect-square">
                        <img src={img} alt={`Gallery ${i + 2}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Map embed */}
            {settings.contact_map_embed && (
              <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                <iframe
                  src={settings.contact_map_embed}
                  width="100%"
                  height="280"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Google Maps"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="bg-slate-950 text-white/30 text-xs py-6 text-center px-4 mt-4">
        {settings.footer_copyright}
      </footer>
    </div>
  )
}
