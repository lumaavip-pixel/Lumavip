import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowRight, Users, Clock, MapPin, ArrowLeft, RefreshCw, Car, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Route, Vehicle, RoutePrice, CurrencyCode } from '../../types/database'
import { Button } from '../../components/ui/Button'
// useCurrency not needed — using SYMBOLS map for price matrix
import { useLanguage } from '../../context/LanguageContext'
import TopBar from '../../components/landing/TopBar'

interface ResultItem {
  route: Route
  vehicle: Vehicle
  price: RoutePrice
}

const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'TRY']
const SYMBOLS: Record<CurrencyCode, string> = { USD: '$', EUR: '€', TRY: '₺' }

export default function SearchResults() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { t } = useLanguage()

  const origin      = params.get('origin') ?? ''
  const destination = params.get('destination') ?? ''
  const passengers  = parseInt(params.get('passengers') ?? '1')
  const roundtrip   = params.get('roundtrip') === 'true'
  const currency    = (params.get('currency') ?? 'USD') as CurrencyCode

  const [results, setResults]       = useState<ResultItem[]>([])
  const [loading, setLoading]       = useState(true)
  const [route, setRoute]           = useState<Route | null>(null)
  // Per-card selected currency for price matrix
  const [cardCurrencies, setCardCurrencies] = useState<Record<string, CurrencyCode>>({})

  function getPriceKey(cur: CurrencyCode) {
    return `price_${cur.toLowerCase()}` as 'price_usd' | 'price_eur' | 'price_try'
  }

  function getDisplayPrice(price: RoutePrice, cur: CurrencyCode): number {
    const base = price[getPriceKey(cur)]
    if (roundtrip) {
      const disc = price.roundtrip_discount_pct / 100
      return base * 2 * (1 - disc)
    }
    return base
  }

  useEffect(() => {
    async function search() {
      setLoading(true)

      const { data: routes } = await supabase
        .from('routes')
        .select('*')
        .ilike('origin', `%${origin}%`)
        .ilike('destination', `%${destination}%`)
        .eq('is_active', true)
        .limit(1)

      if (!routes || routes.length === 0) { setLoading(false); return }
      const r = routes[0]
      setRoute(r)

      const { data: prices } = await supabase
        .from('route_prices')
        .select('*')
        .eq('route_id', r.id)
        .eq('is_active', true)

      if (!prices) { setLoading(false); return }

      const vehicleIds = prices.map(p => p.vehicle_id)
      const { data: vehicles } = await supabase
        .from('vehicles')
        .select('*')
        .in('id', vehicleIds)
        .eq('is_active', true)
        .gte('capacity', passengers)   // filter: capacity >= passengers

      if (!vehicles) { setLoading(false); return }

      const items: ResultItem[] = prices
        .map(p => ({ route: r, vehicle: vehicles.find(v => v.id === p.vehicle_id)!, price: p }))
        .filter(item => item.vehicle)
        .sort((a, b) => a.price[getPriceKey(currency)] - b.price[getPriceKey(currency)])

      setResults(items)

      // Default each card's active currency to the search currency
      const defaults: Record<string, CurrencyCode> = {}
      items.forEach(i => { defaults[i.price.id] = currency })
      setCardCurrencies(defaults)

      setLoading(false)
    }
    search()
  }, [origin, destination, passengers, currency])

  function book(item: ResultItem) {
    const selectedCur = cardCurrencies[item.price.id] ?? currency
    const displayPrice = getDisplayPrice(item.price, selectedCur)
    navigate('/book', {
      state: {
        type: 'transfer',
        routeId: item.route.id,
        vehicleId: item.vehicle.id,
        priceId: item.price.id,
        origin,
        destination,
        passengers,
        roundtrip,
        currency: selectedCur,
        price: displayPrice,
        vehicleName: item.vehicle.name,
        routeLabel: `${item.route.origin} → ${item.route.destination}`,
      }
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <div className="bg-slate-900 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-white/70 hover:text-white text-sm transition-colors">
            <ArrowLeft size={16} /> {t('home')}
          </button>
          <span className="text-white font-bold">LumaTransfer</span>
        </div>
      </div>

      {/* Search summary */}
      <div className="bg-white border-b border-gray-100 px-4 py-4">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <MapPin size={15} className="text-amber-500" />
            <span className="font-medium">{origin}</span>
            <ArrowRight size={14} className="text-gray-400" />
            <span className="font-medium">{destination}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users size={14} className="text-gray-400" />
            {passengers} kişi
          </div>
          {roundtrip && (
            <div className="flex items-center gap-1 text-amber-600">
              <RefreshCw size={14} />
              {t('roundtrip')}
            </div>
          )}
          <span className="ml-auto text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium">
            Kur seçerek rezerve edin
          </span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-4" />
            Araçlar aranıyor...
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-20">
            <Car size={48} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Sonuç bulunamadı</h2>
            <p className="text-gray-400 mb-6">Bu rota için araç bulunamadı veya {passengers} kişilik araç mevcut değil.</p>
            <Button variant="outline" onClick={() => navigate('/')}>
              <ArrowLeft size={16} /> Yeni Arama
            </Button>
          </div>
        ) : (
          <>
            {route && (
              <div className="mb-6 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 flex flex-wrap gap-4 text-sm text-amber-800">
                <span className="font-semibold">{route.origin} → {route.destination}</span>
                {route.distance_km && (
                  <span className="flex items-center gap-1"><MapPin size={13} /> {route.distance_km} km</span>
                )}
                {route.duration_min && (
                  <span className="flex items-center gap-1">
                    <Clock size={13} /> ~{Math.floor(route.duration_min / 60)}s {route.duration_min % 60}d
                  </span>
                )}
              </div>
            )}

            <h1 className="text-xl font-bold text-gray-900 mb-5">{results.length} araç bulundu</h1>

            <div className="space-y-5">
              {results.map(item => {
                const activeCur = cardCurrencies[item.price.id] ?? currency
                const displayPrice = getDisplayPrice(item.price, activeCur)
                const activeSym = SYMBOLS[activeCur]
                const oneWayBase = item.price[getPriceKey(activeCur)]
                const saving = roundtrip ? (oneWayBase * 2) - displayPrice : 0

                return (
                  <div key={item.price.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                      {/* Vehicle info */}
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0">
                          <Car size={28} className="text-slate-500" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 text-lg">{item.vehicle.name}</h3>
                          <div className="flex flex-wrap gap-3 text-sm text-gray-500 mt-1">
                            <span className="flex items-center gap-1"><Users size={13} /> max {item.vehicle.capacity} kişi</span>
                            <span className="capitalize">{item.vehicle.category}</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {item.vehicle.features.map(f => (
                              <span key={f} className="flex items-center gap-1 text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
                                <CheckCircle size={11} /> {f}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Price matrix */}
                      <div className="flex flex-col gap-3 lg:min-w-52">
                        <div className="grid grid-cols-3 gap-1.5">
                          {CURRENCIES.map(cur => {
                            const p = getDisplayPrice(item.price, cur)
                            const sym = SYMBOLS[cur]
                            const isActive = activeCur === cur
                            return (
                              <button
                                key={cur}
                                onClick={() => setCardCurrencies(prev => ({ ...prev, [item.price.id]: cur }))}
                                className={`rounded-xl border-2 py-2 px-1 text-center transition-all ${
                                  isActive ? 'border-amber-500 bg-amber-50' : 'border-gray-100 hover:border-amber-200 bg-gray-50'
                                }`}
                              >
                                <div className={`text-xs font-semibold mb-0.5 ${isActive ? 'text-amber-600' : 'text-gray-400'}`}>{cur}</div>
                                <div className={`text-sm font-bold ${isActive ? 'text-amber-700' : 'text-gray-600'}`}>{sym}{p.toFixed(0)}</div>
                              </button>
                            )
                          })}
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-900">{activeSym}{displayPrice.toFixed(2)}</div>
                          {roundtrip && saving > 0 && (
                            <div className="text-xs text-green-600 font-medium">
                              %{item.price.roundtrip_discount_pct} indirim — {activeSym}{saving.toFixed(2)} tasarruf
                            </div>
                          )}
                          <div className="text-xs text-gray-400">{roundtrip ? 'gidiş-dönüş' : 'tek yön'} · {activeCur}</div>
                        </div>

                        <Button onClick={() => book(item)} size="lg" className="w-full">
                          Seç & Rezerve Et
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
