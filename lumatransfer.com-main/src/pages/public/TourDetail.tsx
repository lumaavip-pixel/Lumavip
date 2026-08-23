import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Clock3, Users, CheckCircle, ChevronLeft, Compass } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tour, CurrencyCode } from '../../types/database'
import TopBar from '../../components/landing/TopBar'
import Navbar from '../../components/landing/Navbar'
import QuickBookingWidget from '../../components/landing/QuickBookingWidget'
import { useLanguage } from '../../context/LanguageContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { useCurrency } from '../../context/CurrencyContext'

export default function TourDetail() {
  const { id } = useParams<{ id: string }>()
  const { lang } = useLanguage()
  const { settings } = useSiteSettings()
  const { activeCurrency, getSymbol } = useCurrency()
  const navigate = useNavigate()

  const [tour, setTour] = useState<Tour | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)

  useEffect(() => {
    if (!id) return
    supabase.from('tours').select('*').eq('id', id).single()
      .then(({ data }) => { setTour(data); setLoading(false) })
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopBar />
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full" />
        </div>
      </div>
    )
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopBar />
        <Navbar />
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <Compass size={48} className="text-gray-300" />
          <p className="text-gray-500">{lang === 'en' ? 'Tour not found.' : 'Tur bulunamadı.'}</p>
          <button onClick={() => navigate('/tours')} className="text-amber-600 hover:text-amber-700 text-sm font-medium flex items-center gap-1">
            <ChevronLeft size={14} /> {lang === 'en' ? 'All Tours' : 'Tüm Turlar'}
          </button>
        </div>
      </div>
    )
  }

  const name    = lang === 'en' && tour.name_en    ? tour.name_en    : tour.name
  const desc    = lang === 'en' && tour.description_en ? tour.description_en : tour.description
  const priceKey = `price_${activeCurrency.toLowerCase()}` as 'price_usd' | 'price_eur' | 'price_try'
  const symbol  = getSymbol(activeCurrency)
  const price   = tour[priceKey]

  const galleryImages = tour.image_url ? [tour.image_url] : []

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <Navbar />

      {/* Hero */}
      <div className="bg-slate-900 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-white/50 hover:text-white/80 text-sm mb-6 transition-colors"
          >
            <ChevronLeft size={16} /> {lang === 'en' ? 'Back' : 'Geri'}
          </button>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{name}</h1>
          <div className="flex flex-wrap gap-4 text-white/60 text-sm">
            {tour.duration_hours && (
              <span className="flex items-center gap-1.5">
                <Clock3 size={14} /> {tour.duration_hours} {lang === 'en' ? 'hours' : 'saat'}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Users size={14} /> {lang === 'en' ? `Max ${tour.max_capacity} people` : `Maks. ${tour.max_capacity} kişi`}
            </span>
            <span className="text-amber-400 font-semibold text-base">{symbol}{price.toFixed(0)} / {lang === 'en' ? 'person' : 'kişi'}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Gallery */}
            {galleryImages.length > 0 && (
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={galleryImages[activeImg]}
                    alt={name}
                    className="w-full h-full object-cover"
                  />
                </div>
                {galleryImages.length > 1 && (
                  <div className="flex gap-2 p-3 overflow-x-auto">
                    {galleryImages.map((img, i) => (
                      <button key={i} onClick={() => setActiveImg(i)}
                        className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-colors ${i === activeImg ? 'border-amber-500' : 'border-transparent'}`}>
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            {desc && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  {lang === 'en' ? 'About This Tour' : 'Bu Tur Hakkında'}
                </h2>
                <p className="text-gray-600 leading-relaxed">{desc}</p>
              </div>
            )}

            {/* Highlights */}
            {tour.highlights.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  {lang === 'en' ? 'Tour Highlights' : 'Tur Özellikleri'}
                </h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {tour.highlights.map(h => (
                    <div key={h} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-green-50 flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle size={12} className="text-green-500" />
                      </div>
                      <span className="text-gray-700 text-sm">{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Book CTA mobile */}
            <div className="lg:hidden">
              <div className="bg-amber-500 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-white/80 text-sm">{lang === 'en' ? 'Price per person' : 'Kişi başı fiyat'}</div>
                  <div className="text-white text-2xl font-bold">{symbol}{price.toFixed(0)}</div>
                </div>
                <button
                  onClick={() => navigate('/book', {
                    state: { type: 'tour', tourId: tour.id, passengers: 1, currency: activeCurrency as CurrencyCode, price, tourName: name }
                  })}
                  className="bg-white text-amber-600 font-bold px-6 py-3 rounded-xl text-sm hover:bg-amber-50 transition-colors"
                >
                  {lang === 'en' ? 'Book Now' : 'Rezervasyon'}
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-80 shrink-0">
            <div className="sticky top-24 space-y-4">
              {/* Price + Book */}
              <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="text-center mb-5">
                  <div className="text-gray-500 text-sm mb-1">{lang === 'en' ? 'Price per person' : 'Kişi başı fiyat'}</div>
                  <div className="text-4xl font-bold text-gray-900">{symbol}{price.toFixed(0)}</div>
                  <div className="text-gray-400 text-xs mt-1">{lang === 'en' ? 'USD / EUR / TRY accepted' : 'USD / EUR / TRY kabul edilir'}</div>
                </div>
                <button
                  onClick={() => navigate('/book', {
                    state: { type: 'tour', tourId: tour.id, passengers: 1, currency: activeCurrency as CurrencyCode, price, tourName: name }
                  })}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl transition-colors"
                >
                  {lang === 'en' ? 'Book This Tour' : 'Bu Turu Rezerve Et'}
                </button>
                {tour.duration_hours && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-gray-500 text-sm">
                    <Clock3 size={14} /> {tour.duration_hours} {lang === 'en' ? 'hours' : 'saat'}
                  </div>
                )}
              </div>

              <QuickBookingWidget title={lang === 'en' ? 'Need a Transfer?' : 'Transfer Gerekiyor mu?'} />
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-slate-950 text-white/30 text-xs py-6 text-center px-4 mt-4">
        {settings.footer_copyright}
      </footer>
    </div>
  )
}
