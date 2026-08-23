import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Users, ArrowRight, Calendar } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCurrency } from '../../context/CurrencyContext'
import { useLanguage } from '../../context/LanguageContext'

interface RouteOption { origin: string; destination: string }

function ACInput({ value, onChange, placeholder, options }: {
  value: string; onChange: (v: string) => void; placeholder: string; options: string[]
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function h(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const filtered = options.filter(o => o.toLowerCase().includes(value.toLowerCase()) && o !== value)

  return (
    <div ref={ref} className="relative">
      <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 pointer-events-none z-10" />
      <input
        value={value}
        onChange={e => { onChange(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        className="w-full pl-8 pr-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-amber-500 bg-white"
      />
      {open && filtered.length > 0 && (
        <ul className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-100 rounded-lg shadow-xl z-50 overflow-hidden max-h-36 overflow-y-auto">
          {filtered.map(opt => (
            <li key={opt}>
              <button
                onMouseDown={e => e.preventDefault()}
                onClick={() => { onChange(opt); setOpen(false) }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-amber-50 hover:text-amber-700 transition-colors">
                {opt}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function QuickBookingWidget({ title }: { title?: string }) {
  const navigate = useNavigate()
  const { activeCurrency } = useCurrency()
  const { t, lang } = useLanguage()

  const [origin, setOrigin]           = useState('')
  const [destination, setDestination] = useState('')
  const [passengers, setPassengers]   = useState(1)
  const [date, setDate]               = useState('')
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([])

  useEffect(() => {
    supabase.from('routes').select('origin, destination').eq('is_active', true)
      .then(({ data }) => setRouteOptions(data ?? []))
  }, [])

  const originOptions      = [...new Set(routeOptions.map(r => r.origin))]
  const destinationOptions = [...new Set(
    routeOptions.filter(r => !origin || r.origin.toLowerCase().includes(origin.toLowerCase())).map(r => r.destination)
  )]

  function search() {
    if (!origin || !destination) return
    let url = `/search?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&passengers=${passengers}&roundtrip=false&currency=${activeCurrency}`
    if (date) url += `&date=${date}`
    navigate(url)
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="bg-amber-500 px-5 py-4">
        <h3 className="font-bold text-white text-base">
          {title ?? (lang === 'en' ? 'Get a Price & Book' : 'Fiyat Öğrenin & Rezervasyon Yapın')}
        </h3>
        <p className="text-white/80 text-xs mt-0.5">
          {lang === 'en' ? 'Fast quote in seconds' : 'Anında fiyat teklifi alın'}
        </p>
      </div>
      <div className="p-4 space-y-3">
        <ACInput
          value={origin}
          onChange={setOrigin}
          placeholder={t('from_placeholder')}
          options={originOptions}
        />
        <ACInput
          value={destination}
          onChange={setDestination}
          placeholder={t('to_placeholder')}
          options={destinationOptions}
        />
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Users size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="number" min={1} max={50} value={passengers}
              onChange={e => setPassengers(Math.max(1, +e.target.value))}
              className="w-full pl-8 pr-2 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
          <div className="relative">
            <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="date"
              value={date}
              min={new Date().toISOString().split('T')[0]}
              onChange={e => setDate(e.target.value)}
              className="w-full pl-8 pr-2 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
        <button
          onClick={search}
          disabled={!origin || !destination}
          className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors text-sm"
        >
          <ArrowRight size={16} />
          {lang === 'en' ? 'Search Vehicles' : 'Araç Ara'}
        </button>
      </div>
    </div>
  )
}
