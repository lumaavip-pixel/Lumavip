import { useEffect, useState } from 'react'
import { Users, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Vehicle } from '../../types/database'
import TopBar from '../../components/landing/TopBar'
import Navbar from '../../components/landing/Navbar'
import { useLanguage } from '../../context/LanguageContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { Link } from 'react-router-dom'
import { useCurrency } from '../../context/CurrencyContext'

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { lang } = useLanguage()
  const [imgIdx, setImgIdx] = useState(0)

  const images = vehicle.gallery_images?.length
    ? vehicle.gallery_images
    : vehicle.image_url
      ? [vehicle.image_url]
      : []

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300">
      {/* Image gallery */}
      <div className="relative overflow-hidden h-56">
        {images.length > 0 ? (
          <>
            <img
              src={images[imgIdx]}
              alt={vehicle.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {images.length > 1 && (
              <>
                <button
                  onClick={e => { e.stopPropagation(); setImgIdx(i => (i - 1 + images.length) % images.length) }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  onClick={e => { e.stopPropagation(); setImgIdx(i => (i + 1) % images.length) }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                  {images.map((_, i) => (
                    <button key={i} onClick={() => setImgIdx(i)}
                      className={`h-1.5 rounded-full transition-all ${i === imgIdx ? 'bg-white w-4' : 'bg-white/50 w-1.5'}`} />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
            <Users size={48} className="text-slate-300" />
          </div>
        )}
        {/* Category badge */}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs font-semibold text-gray-700 px-2.5 py-1 rounded-full">
          {vehicle.category}
        </div>
        {/* Capacity */}
        <div className="absolute top-3 right-3 bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
          <Users size={10} /> {vehicle.capacity}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-1">{vehicle.name}</h3>
        {vehicle.short_desc && (
          <p className="text-sm text-gray-500 mb-4">{vehicle.short_desc}</p>
        )}

        {/* Specs */}
        {vehicle.specs && Object.keys(vehicle.specs).length > 0 && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            {Object.entries(vehicle.specs).slice(0, 4).map(([k, v]) => (
              <div key={k} className="bg-gray-50 rounded-lg px-3 py-2">
                <div className="text-xs text-gray-400">{k}</div>
                <div className="text-xs font-semibold text-gray-700">{v}</div>
              </div>
            ))}
          </div>
        )}

        {/* Features */}
        {vehicle.features?.length > 0 && (
          <div className="space-y-1.5 mb-4">
            {vehicle.features.slice(0, 4).map(f => (
              <div key={f} className="flex items-center gap-2 text-xs text-gray-600">
                <CheckCircle size={12} className="text-green-500 shrink-0" /> {f}
              </div>
            ))}
            {vehicle.features.length > 4 && (
              <div className="text-xs text-gray-400">+{vehicle.features.length - 4} {lang === 'en' ? 'more' : 'daha'}</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function VehiclesShowcase() {
  const { lang } = useLanguage()
  const { settings } = useSiteSettings()
  const { activeCurrency } = useCurrency()

  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<string>('all')

  useEffect(() => {
    supabase.from('vehicles').select('*').eq('is_active', true).order('sort_order')
      .then(({ data }) => { setVehicles(data ?? []); setLoading(false) })
  }, [])

  const categories = ['all', ...new Set(vehicles.map(v => v.category))]
  const filtered = activeCategory === 'all' ? vehicles : vehicles.filter(v => v.category === activeCategory)

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 py-16 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {lang === 'en' ? 'Our Fleet' : 'Araç Filomuz'}
          </h1>
          <p className="text-white/50">
            {lang === 'en'
              ? 'Luxury, comfort and style — choose your perfect ride'
              : 'Lüks, konfor ve şıklık — mükemmel aracınızı seçin'}
          </p>
        </div>
      </div>

      {/* Category filter */}
      {categories.length > 2 && (
        <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? (lang === 'en' ? 'All Vehicles' : 'Tüm Araçlar') : cat}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-400">{lang === 'en' ? 'Loading...' : 'Yükleniyor...'}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            {lang === 'en' ? 'No vehicles found.' : 'Araç bulunamadı.'}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map(v => <VehicleCard key={v.id} vehicle={v} />)}
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 bg-slate-900 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-3">
            {lang === 'en' ? 'Ready to Book?' : 'Rezervasyon Yapmaya Hazır Mısınız?'}
          </h2>
          <p className="text-white/50 mb-6 text-sm">
            {lang === 'en'
              ? 'Select your route and we\'ll match you with the perfect vehicle.'
              : 'Rotanızı seçin, size en uygun aracı eşleştirelim.'}
          </p>
          <Link
            to={`/search?origin=&destination=&passengers=1&roundtrip=false&currency=${activeCurrency}`}
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-8 py-3.5 rounded-xl transition-colors"
          >
            {lang === 'en' ? 'Search & Book' : 'Ara & Rezervasyon Yap'}
          </Link>
        </div>
      </div>

      <footer className="bg-slate-950 text-white/30 text-xs py-6 text-center px-4 mt-4">
        {settings.footer_copyright}
      </footer>
    </div>
  )
}
