import { useEffect, useState } from 'react'
import { Search, Eye } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Booking } from '../../types/database'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const statusConfig: Record<string, { label: string; variant: 'green' | 'red' | 'yellow' | 'blue' | 'gray' }> = {
  pending:   { label: 'Bekliyor',   variant: 'yellow' },
  confirmed: { label: 'Onaylandı', variant: 'green' },
  cancelled: { label: 'İptal',     variant: 'red' },
  completed: { label: 'Tamamlandı',variant: 'blue' },
}

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [detail, setDetail] = useState<Booking | null>(null)

  async function load() {
    let q = supabase.from('bookings').select('*').order('created_at', { ascending: false })
    if (filter !== 'all') q = q.eq('status', filter)
    const { data } = await q
    setBookings(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [filter])

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
    if (error) { toast.error(error.message); return }
    toast.success('Durum güncellendi')
    load()
    if (detail?.id === id) setDetail(d => d ? { ...d, status: status as Booking['status'] } : null)
  }

  const filtered = bookings.filter(b =>
    b.booking_ref.toLowerCase().includes(search.toLowerCase()) ||
    b.customer_name.toLowerCase().includes(search.toLowerCase()) ||
    (b.customer_phone ?? '').includes(search)
  )

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Rezervasyonlar</h1>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Ref no, müşteri adı veya telefon..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-amber-500"
          />
        </div>
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-amber-500 bg-white"
        >
          <option value="all">Tüm Durumlar</option>
          <option value="pending">Bekleyen</option>
          <option value="confirmed">Onaylanan</option>
          <option value="cancelled">İptal</option>
          <option value="completed">Tamamlanan</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">REF</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">MÜŞTERİ</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">TİP</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">TARİH/SAAT</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">TUTAR</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">DURUM</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">Yükleniyor...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">Rezervasyon bulunamadı</td></tr>
              ) : filtered.map(b => {
                const s = statusConfig[b.status]
                return (
                  <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-5 py-3 font-mono text-xs text-amber-600 font-medium">{b.booking_ref}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-gray-900">{b.customer_name}</div>
                      <div className="text-xs text-gray-400">{b.customer_country_code}{b.customer_phone}</div>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={b.booking_type === 'transfer' ? 'blue' : 'purple' as 'blue'}>
                        {b.booking_type === 'transfer' ? 'Transfer' : 'Tur'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      <div>{format(new Date(b.travel_date), 'dd/MM/yyyy')}</div>
                      <div className="text-xs text-gray-400">{b.travel_time?.slice(0, 5)}</div>
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-900">
                      {b.price_total.toFixed(2)} {b.currency}
                    </td>
                    <td className="px-5 py-3"><Badge variant={s.variant}>{s.label}</Badge></td>
                    <td className="px-5 py-3">
                      <button onClick={() => setDetail(b)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Rezervasyon: ${detail?.booking_ref}`} size="lg">
        {detail && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Section title="Müşteri Bilgileri">
                <Row label="Ad Soyad" value={detail.customer_name} />
                <Row label="Telefon" value={`${detail.customer_country_code}${detail.customer_phone}`} />
                {detail.customer_email && <Row label="E-posta" value={detail.customer_email} />}
              </Section>
              <Section title="Rezervasyon Detayı">
                <Row label="Tip" value={detail.booking_type === 'transfer' ? 'Transfer' : 'Tur'} />
                <Row label="Tarih" value={format(new Date(detail.travel_date), 'dd/MM/yyyy')} />
                <Row label="Saat" value={detail.travel_time?.slice(0, 5)} />
                <Row label="Yolcu" value={`${detail.passengers} kişi`} />
                {detail.flight_number && <Row label="✈ Uçuş No" value={detail.flight_number} />}
                {detail.is_roundtrip && <Row label="Gidiş-Dönüş" value="Evet" />}
                {detail.selected_currency && <Row label="Seçilen Kur" value={detail.selected_currency} />}
              </Section>
            </div>

            <Section title="Ödeme">
              <Row label="Toplam" value={`${detail.price_total.toFixed(2)} ${detail.currency}`} />
              {detail.final_price && detail.selected_currency && detail.selected_currency !== detail.currency && (
                <Row label="Seçilen Kur Tutarı" value={`${detail.final_price.toFixed(2)} ${detail.selected_currency}`} />
              )}
              <Row label="Ödeme Yöntemi" value="Araçta Nakit (Cash on Board)" />
            </Section>

            {/* Passenger List */}
            {detail.passenger_list && detail.passenger_list.length > 0 && (
              <Section title={`Yolcu Listesi (${detail.passenger_list.length} kişi)`}>
                <div className="space-y-1">
                  {detail.passenger_list.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-xs flex items-center justify-center font-bold shrink-0">{i + 1}</span>
                      <span className="font-medium text-gray-900">{p.name}</span>
                      {i === 0 && <span className="text-xs text-gray-400">(İletişim)</span>}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {detail.notes && (
              <Section title="Notlar">
                <p className="text-sm text-gray-600">{detail.notes}</p>
              </Section>
            )}

            <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
              <span className="text-sm text-gray-500 mr-2 self-center">Durum:</span>
              {['pending', 'confirmed', 'completed', 'cancelled'].map(s => {
                const cfg = statusConfig[s]
                const active = detail.status === s
                return (
                  <button
                    key={s}
                    onClick={() => updateStatus(detail.id, s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      active ? 'bg-slate-900 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {cfg.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{title}</h3>
      <div className="bg-gray-50 rounded-lg p-3 space-y-1.5">{children}</div>
    </div>
  )
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between text-sm gap-2">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900 text-right">{value ?? '–'}</span>
    </div>
  )
}
