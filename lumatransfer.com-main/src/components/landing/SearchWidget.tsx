import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Users, ArrowRight, RefreshCw, Car, Compass, X } from 'lucide-react'
import { Button } from '../ui/Button'
import { useCurrency } from '../../context/CurrencyContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { useLanguage } from '../../context/LanguageContext'
import { supabase } from '../../lib/supabase'
import type { CurrencyCode } from '../../types/database'

type Tab = 'transfer' | 'tour'

interface RouteOption { origin: string; destination: string }

function AutocompleteInput({
  value, onChange, placeholder, options, icon: Icon,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  options: string[]
  icon: React.ElementType
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Sync external value
  useEffect(() => { setQuery(value) }, [value])

  const filtered = options.filter(o => o.toLowerCase().includes(query.toLowerCase()) && o !== query)

  return (
    <div ref={ref} className="relative">
      <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 pointer-events-none z-10" />
      <input
        value={query}
        onChange={e => { setQuery(e.target.value); onChange(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50 bg-white"
      />
      {query && (
        <button onClick={() => { setQuery(''); onChange(''); setOpen(false) }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
          <X size={13} />
        </button>
      )}
      {open && filtered.length > 0 && (
        <ul className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden max-h-48 overflow-y-auto">
          {filtered.map(opt => (
            <li key={opt}>
              <button
                onMouseDown={e => e.preventDefault()}
                onClick={() => { onChange(opt); setQuery(opt); setOpen(false) }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-amber-50 hover:text-amber-700 flex items-center gap-2 transition-colors"
              >
                <MapPin size={12} className="text-gray-300 shrink-0" />
                {opt}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function SearchWidget() {
  const navigate = useNavigate()
  const { activeCurrency, setActiveCurrency, currencies } = useCurrency()
  const { settings } = useSiteSettings()
  const { t } = useLanguage()

  const [tab, setTab] = useState<Tab>('transfer')
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [passengers, setPassengers] = useState(2)
  const [roundtrip, setRoundtrip] = useState(false)
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([])

  const discount = parseInt(settings.roundtrip_discount ?? '10')

  useEffect(() => {
    supabase.from('routes').select('origin, destination').eq('is_active', true)
      .then(({ data }) => setRouteOptions(data ?? []))
  }, [])

  const originOptions = [...new Set(routeOptions.map(r => r.origin))]
  const destinationOptions = [...new Set(
    routeOptions.filter(r => !origin || r.origin.toLowerCase().includes(origin.toLowerCase())).map(r => r.destination)
  )]

  function search() {
    if (tab === 'transfer') {
      if (!origin || !destination) return
      navigate(`/search?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&passengers=${passengers}&roundtrip=${roundtrip}&currency=${activeCurrency}`)
    } else {
      navigate(`/tours?passengers=${passengers}&currency=${activeCurrency}`)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-2xl overflow-visible w-full max-w-3xl mx-auto">
      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {(['transfer', 'tour'] as Tab[]).map(type => (
          <button key={type} onClick={() => setTab(type)}
            className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-colors ${
              tab === type ? 'text-amber-600 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {type === 'transfer' ? <Car size={16} /> : <Compass size={16} />}
            {t(type as 'transfer' | 'tour')}
          </button>
        ))}
      </div>

      <div className="p-5 space-y-4">
        {tab === 'transfer' ? (
          <>
            {/* RT toggle */}
            <div className="flex items-center gap-3">
              <button onClick={() => setRoundtrip(false)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors border ${
                  !roundtrip ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}>
                {t('one_way')}
              </button>
              <button onClick={() => setRoundtrip(true)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors border ${
                  roundtrip ? 'bg-amber-500 text-white border-amber-500' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}>
                <RefreshCw size={13} className="inline mr-1" />
                {t('roundtrip')}
                {roundtrip && discount > 0 && (
                  <span className="ml-1 text-xs opacity-80">%{discount} {t('roundtrip_discount')}</span>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <AutocompleteInput
                value={origin} onChange={setOrigin}
                placeholder={t('from_placeholder')}
                options={originOptions}
                icon={MapPin}
              />
              <AutocompleteInput
                value={destination} onChange={setDestination}
                placeholder={t('to_placeholder')}
                options={destinationOptions}
                icon={MapPin}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="number" min={1} max={50} value={passengers}
                  onChange={e => setPassengers(Math.max(1, +e.target.value))}
                  className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-500" />
              </div>
              <select value={activeCurrency} onChange={e => setActiveCurrency(e.target.value as CurrencyCode)}
                className="rounded-xl border border-gray-200 px-3 py-3 text-sm focus:outline-none focus:border-amber-500 bg-white">
                {currencies.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
              </select>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input type="number" min={1} max={50} value={passengers}
                onChange={e => setPassengers(Math.max(1, +e.target.value))}
                className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-500" />
            </div>
            <select value={activeCurrency} onChange={e => setActiveCurrency(e.target.value as CurrencyCode)}
              className="rounded-xl border border-gray-200 px-3 py-3 text-sm focus:outline-none focus:border-amber-500 bg-white">
              {currencies.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
            </select>
          </div>
        )}

        <Button onClick={search} size="lg" className="w-full text-base"
          disabled={tab === 'transfer' && (!origin || !destination)}>
          <ArrowRight size={18} />
          {tab === 'transfer' ? t('search_vehicles') : t('show_tours')}
        </Button>
      </div>
    </div>
  )
}
