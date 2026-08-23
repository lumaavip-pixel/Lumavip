import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, Users, CheckCircle, Compass } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tour, CurrencyCode } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { useCurrency } from '../../context/CurrencyContext'
import { useLanguage } from '../../context/LanguageContext'
import TopBar from '../../components/landing/TopBar'

export default function ToursPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { getSymbol } = useCurrency()
  const { t, lang } = useLanguage()

  const passengers = parseInt(params.get('passengers') ?? '1')
  const currency   = (params.get('currency') ?? 'USD') as CurrencyCode
  const symbol     = getSymbol(currency)
  const priceKey   = `price_${currency.toLowerCase()}` as 'price_usd' | 'price_eur' | 'price_try'

  const [tours, setTours]   = useState<Tour[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('tours').select('*').eq('is_active', true).order('created_at').then(({ data }) => {
      setTours(data ?? [])
      setLoading(false)
    })
  }, [])

  function book(tour: Tour) {
    const tourName = lang === 'en' && tour.name_en ? tour.name_en : tour.name
    navigate('/book', {
      state: {
        type: 'tour',
        tourId: tour.id,
        passengers,
        currency,
        price: tour[priceKey],
        tourName,
      }
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <div className="bg-slate-900 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-white/70 hover:text-white text-sm transition-colors">
            <ArrowLeft size={16} /> {t('home')}
          </button>
          <span className="text-white font-bold">LumaTransfer</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('tours_title')}</h1>
        <p className="text-gray-500 mb-8">{t('tours_subtitle')}</p>

        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-4" />
            {t('loading')}
          </div>
        ) : tours.length === 0 ? (
          <div className="text-center py-20">
            <Compass size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">{lang === 'en' ? 'No active tours available.' : 'Henüz aktif tur bulunmamaktadır.'}</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tours.map(tour => {
              const name = lang === 'en' && tour.name_en ? tour.name_en : tour.name
              const desc = lang === 'en' && tour.description_en ? tour.description_en : tour.description
              return (
              <div key={tour.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                {tour.image_url ? (
                  <img src={tour.image_url} alt={name} className="w-full h-48 object-cover" />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center">
                    <Compass size={48} className="text-amber-400" />
                  </div>
                )}
                <div className="p-5 flex flex-col flex-1">
                  <h2 className="font-bold text-gray-900 text-lg mb-2">{name}</h2>
                  {desc && (
                    <p className="text-sm text-gray-500 mb-4 line-clamp-3">{desc}</p>
                  )}
                  <div className="flex gap-4 text-xs text-gray-500 mb-4">
                    {tour.duration_hours && (
                      <span className="flex items-center gap-1">
                        <Clock size={12} /> {tour.duration_hours} {t('hours')}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Users size={12} /> max {tour.max_capacity} {lang === 'en' ? 'people' : 'kişi'}
                    </span>
                  </div>
                  {tour.highlights.length > 0 && (
                    <ul className="space-y-1.5 mb-4">
                      {tour.highlights.map(h => (
                        <li key={h} className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle size={13} className="text-green-500 shrink-0" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50">
                    <div>
                      <div className="text-xl font-bold text-gray-900">{symbol}{tour[priceKey].toFixed(2)}</div>
                      <div className="text-xs text-gray-400">{t('per_person')}</div>
                    </div>
                    <Button onClick={() => book(tour)}>{t('book_now')}</Button>
                  </div>
                </div>
              </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
