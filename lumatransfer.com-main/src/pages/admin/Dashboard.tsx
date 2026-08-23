import { useEffect, useState } from 'react'
import { Car, MapPin, CalendarCheck, Compass, TrendingUp, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Booking } from '../../types/database'
import { Badge } from '../../components/ui/Badge'
import { format } from 'date-fns'

interface Stats {
  vehicles: number
  routes: number
  tours: number
  bookings: number
  pending: number
}

const statusLabels: Record<string, { label: string; variant: 'green' | 'red' | 'yellow' | 'blue' | 'gray' }> = {
  pending:   { label: 'Bekliyor',    variant: 'yellow' },
  confirmed: { label: 'Onaylandı',   variant: 'green' },
  cancelled: { label: 'İptal',       variant: 'red' },
  completed: { label: 'Tamamlandı',  variant: 'blue' },
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ vehicles: 0, routes: 0, tours: 0, bookings: 0, pending: 0 })
  const [recent, setRecent] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [v, r, t, b, p, rec] = await Promise.all([
        supabase.from('vehicles').select('id', { count: 'exact', head: true }),
        supabase.from('routes').select('id', { count: 'exact', head: true }),
        supabase.from('tours').select('id', { count: 'exact', head: true }),
        supabase.from('bookings').select('id', { count: 'exact', head: true }),
        supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(5),
      ])
      setStats({
        vehicles: v.count ?? 0,
        routes: r.count ?? 0,
        tours: t.count ?? 0,
        bookings: b.count ?? 0,
        pending: p.count ?? 0,
      })
      setRecent(rec.data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const cards = [
    { label: 'Araçlar',        value: stats.vehicles, icon: Car,          color: 'text-blue-600 bg-blue-50' },
    { label: 'Rotalar',        value: stats.routes,   icon: MapPin,        color: 'text-green-600 bg-green-50' },
    { label: 'Turlar',         value: stats.tours,    icon: Compass,       color: 'text-purple-600 bg-purple-50' },
    { label: 'Rezervasyonlar', value: stats.bookings, icon: CalendarCheck, color: 'text-amber-600 bg-amber-50' },
    { label: 'Bekleyen',       value: stats.pending,  icon: Clock,         color: 'text-red-600 bg-red-50' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-3`}>
              <Icon size={20} />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {loading ? '–' : value}
            </div>
            <div className="text-sm text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
          <TrendingUp size={16} className="text-amber-500" />
          <h2 className="font-semibold text-gray-900">Son Rezervasyonlar</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">REF</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">MÜŞTERİ</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">TİP</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">TARİH</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">TUTAR</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">DURUM</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">Yükleniyor...</td></tr>
              ) : recent.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">Henüz rezervasyon yok</td></tr>
              ) : recent.map(b => {
                const s = statusLabels[b.status] ?? { label: b.status, variant: 'gray' as const }
                return (
                  <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-5 py-3 font-mono text-xs text-amber-600">{b.booking_ref}</td>
                    <td className="px-5 py-3 font-medium text-gray-900">{b.customer_name}</td>
                    <td className="px-5 py-3 capitalize text-gray-600">{b.booking_type === 'transfer' ? 'Transfer' : 'Tur'}</td>
                    <td className="px-5 py-3 text-gray-600">{format(new Date(b.travel_date), 'dd/MM/yyyy')}</td>
                    <td className="px-5 py-3 font-medium">{b.price_total.toFixed(2)} {b.currency}</td>
                    <td className="px-5 py-3"><Badge variant={s.variant}>{s.label}</Badge></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
