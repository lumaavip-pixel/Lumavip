import TopBar from '../../components/landing/TopBar'
import Navbar from '../../components/landing/Navbar'
import { useLanguage } from '../../context/LanguageContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { Link } from 'react-router-dom'
import { Shield, Star, Clock, Globe, Award } from 'lucide-react'

export default function AboutPage() {
  const { lang } = useLanguage()
  const { settings } = useSiteSettings()

  const title   = lang === 'en' && settings.about_title_en ? settings.about_title_en : settings.about_title_tr
  const content = lang === 'en' && settings.about_content_en ? settings.about_content_en : settings.about_content_tr

  const values = [
    { icon: Shield, title: lang === 'en' ? 'Safety First' : 'Güvenlik Önce', desc: lang === 'en' ? 'All drivers are licensed, insured and professionally trained.' : 'Tüm sürücülerimiz lisanslı, sigortalı ve profesyonel eğitimli.' },
    { icon: Star,   title: lang === 'en' ? 'Premium Quality' : 'Premium Kalite', desc: lang === 'en' ? 'Luxury fleet maintained to the highest standards.' : 'Lüks araç filomuz en yüksek standartlarda bakımlıdır.' },
    { icon: Clock,  title: lang === 'en' ? '24/7 Service' : '7/24 Hizmet', desc: lang === 'en' ? 'Always available, no matter when your flight lands.' : 'Uçuşunuz ne zaman inerse inensin, her zaman hazırız.' },
    { icon: Globe,  title: lang === 'en' ? 'Multilingual' : 'Çok Dilli', desc: lang === 'en' ? 'Our team speaks Turkish, English, German and Russian.' : 'Ekibimiz Türkçe, İngilizce, Almanca ve Rusça konuşur.' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 py-16 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          {(settings.tursab_number || settings.tursab_logo_url) && (
            <div className="inline-flex items-center gap-3 bg-white/10 border border-white/20 rounded-full px-4 py-2 mb-6">
              {settings.tursab_logo_url && (
                <img src={settings.tursab_logo_url} alt="TÜRSAB" className="h-6 object-contain" />
              )}
              {settings.tursab_number && (
                <span className="text-white/80 text-sm font-medium">TÜRSAB No: {settings.tursab_number}</span>
              )}
            </div>
          )}
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{title}</h1>
          <p className="text-white/50">
            {lang === 'en' ? "Antalya's premier VIP transfer and tour service since 2015" : "2015'ten beri Antalya'nın öncü VIP transfer ve tur hizmeti"}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {content ? (
          <div
            className="prose prose-gray max-w-none bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-12"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-12 text-center text-gray-400">
            {lang === 'en' ? 'Content coming soon.' : 'İçerik yakında eklenecek.'}
          </div>
        )}

        {/* Values */}
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
          {lang === 'en' ? 'Our Values' : 'Değerlerimiz'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
          {values.map(({ icon: Icon, title: t, desc }) => (
            <div key={t} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                <Icon size={20} className="text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">{t}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="bg-slate-900 rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center mb-10">
          {[
            { value: '10+', label: lang === 'en' ? 'Years' : 'Yıl' },
            { value: '50+', label: lang === 'en' ? 'Vehicles' : 'Araç' },
            { value: '15K+', label: lang === 'en' ? 'Guests' : 'Misafir' },
            { value: '100+', label: lang === 'en' ? 'Routes' : 'Rota' },
          ].map(({ value, label }) => (
            <div key={label}>
              <div className="text-3xl font-bold text-amber-400">{value}</div>
              <div className="text-sm text-white/50 mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-100 text-amber-700 text-xs font-medium px-4 py-2 rounded-full mb-4">
            <Award size={12} /> {lang === 'en' ? 'Trusted by thousands of travelers' : 'Binlerce gezgin tarafından tercih edildi'}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/search?origin=&destination=&passengers=1&roundtrip=false&currency=USD"
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors">
              {lang === 'en' ? 'Book a Transfer' : 'Transfer Rezervasyonu'}
            </Link>
            <Link to="/contact"
              className="inline-flex items-center justify-center gap-2 border border-gray-200 text-gray-700 font-semibold px-8 py-3.5 rounded-xl hover:bg-gray-50 transition-colors">
              {lang === 'en' ? 'Contact Us' : 'İletişime Geç'}
            </Link>
          </div>
        </div>
      </div>

      <footer className="bg-slate-950 text-white/30 text-xs py-6 text-center px-4 mt-4">
        {settings.footer_copyright}
      </footer>
    </div>
  )
}
