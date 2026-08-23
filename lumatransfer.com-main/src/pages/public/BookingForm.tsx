import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, User, Users, Calendar, CreditCard, CheckCircle2, Car, Compass, Plane, Banknote } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { CurrencyCode } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import toast from 'react-hot-toast'

const COUNTRY_CODES = [
  { code: '+90', flag: '🇹🇷' }, { code: '+1',  flag: '🇺🇸' }, { code: '+44', flag: '🇬🇧' },
  { code: '+49', flag: '🇩🇪' }, { code: '+33', flag: '🇫🇷' }, { code: '+7',  flag: '🇷🇺' },
  { code: '+39', flag: '🇮🇹' }, { code: '+31', flag: '🇳🇱' }, { code: '+34', flag: '🇪🇸' },
  { code: '+380',flag: '🇺🇦' }, { code: '+48', flag: '🇵🇱' }, { code: '+82', flag: '🇰🇷' },
  { code: '+81', flag: '🇯🇵' }, { code: '+86', flag: '🇨🇳' }, { code: '+971',flag: '🇦🇪' },
]

const SYMBOLS: Record<string, string> = { USD: '$', EUR: '€', TRY: '₺' }

interface BookingState {
  type: 'transfer' | 'tour'
  routeId?: string
  vehicleId?: string
  priceId?: string
  tourId?: string
  origin?: string
  destination?: string
  passengers: number
  roundtrip?: boolean
  currency: CurrencyCode
  price: number
  vehicleName?: string
  tourName?: string
  routeLabel?: string
}

export default function BookingForm() {
  const location = useLocation()
  const navigate = useNavigate()
  const bookingState = (location.state ?? null) as BookingState | null

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    countryCode: '+90',
    travelDate: '',
    travelTime: '',
    returnDate: '',
    returnTime: '',
    flightNumber: '',
    notes: '',
  })
  // Dynamic passenger name list (for passengers > 1)
  const [passengerNames, setPassengerNames] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [bookingRef, setBookingRef] = useState('')

  useEffect(() => {
    if (!bookingState) { navigate('/'); return }
    // Initialize passenger name slots for extra passengers (index 0 = main contact)
    if (bookingState.passengers > 1) {
      setPassengerNames(Array(bookingState.passengers - 1).fill(''))
    }
  }, [])

  if (!bookingState) return null

  const state = bookingState
  const symbol = SYMBOLS[state.currency] ?? state.currency

  function updatePassengerName(idx: number, val: string) {
    setPassengerNames(prev => { const n = [...prev]; n[idx] = val; return n })
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.customerName.trim()) e.customerName = 'Ad soyad zorunludur'
    if (!form.customerPhone.trim()) e.customerPhone = 'Telefon zorunludur'
    if (!form.travelDate) e.travelDate = 'Tarih zorunludur'
    if (!form.travelTime) e.travelTime = 'Saat zorunludur'
    if (state.type === 'transfer' && !form.flightNumber.trim()) e.flightNumber = 'Transfer için uçuş numarası zorunludur'
    if (state.roundtrip && !form.returnDate) e.returnDate = 'Dönüş tarihi zorunludur'
    if (state.roundtrip && !form.returnTime) e.returnTime = 'Dönüş saati zorunludur'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)

    // Build passenger list: main contact + extra passengers
    const passengerList = [
      { name: form.customerName.trim() },
      ...passengerNames.filter(n => n.trim()).map(n => ({ name: n.trim() })),
    ]

    const payload = {
      booking_type: state.type,
      route_id: state.routeId ?? null,
      vehicle_id: state.vehicleId ?? null,
      tour_id: state.tourId ?? null,
      is_roundtrip: state.roundtrip ?? false,
      travel_date: form.travelDate,
      travel_time: form.travelTime,
      return_date: form.returnDate || null,
      return_time: form.returnTime || null,
      passengers: state.passengers,
      currency: state.currency,
      price_total: state.price,
      selected_currency: state.currency,
      final_price: state.price,
      flight_number: form.flightNumber.trim() || null,
      customer_name: form.customerName.trim(),
      customer_email: form.customerEmail.trim() || null,
      customer_phone: form.customerPhone.trim(),
      customer_country_code: form.countryCode,
      payment_method: 'cash_on_board',
      status: 'pending' as const,
      notes: form.notes.trim() || null,
      passenger_list: passengerList,
    }

    const { data, error } = await supabase
      .from('bookings')
      .insert(payload)
      .select('booking_ref')
      .single()

    setLoading(false)

    if (error) {
      toast.error('Rezervasyon oluşturulamadı: ' + error.message)
      return
    }

    setBookingRef((data as { booking_ref: string })?.booking_ref ?? '')
    setSuccess(true)
  }

  /* ─── Success Screen ─── */
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Rezervasyon Alındı!</h1>
          <p className="text-gray-500 mb-6">Rezervasyonunuz başarıyla oluşturuldu. En kısa sürede sizinle iletişime geçeceğiz.</p>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-6">
            <p className="text-xs text-amber-600 mb-1 font-medium uppercase tracking-wider">Referans Numaranız</p>
            <p className="text-3xl font-bold font-mono text-amber-700">{bookingRef}</p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 text-sm text-gray-600 mb-6 text-left space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Hizmet</span>
              <span className="font-medium">{state.type === 'transfer' ? state.vehicleName : state.tourName}</span>
            </div>
            {state.type === 'transfer' && form.flightNumber && (
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Uçuş No</span>
                <span className="font-medium font-mono">{form.flightNumber}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Yolcu Sayısı</span>
              <span className="font-medium">{state.passengers} kişi</span>
            </div>
            <div className="flex justify-between items-center border-t border-gray-100 pt-3">
              <span className="text-gray-400 flex items-center gap-1.5"><Banknote size={14} /> Ödeme</span>
              <span className="font-semibold text-amber-700">Araçta Nakit</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Toplam Tutar</span>
              <span className="font-bold text-lg text-gray-900">{symbol}{state.price.toFixed(2)} {state.currency}</span>
            </div>
          </div>

          <p className="text-xs text-gray-400 mb-6">Lütfen bu referans numarasını saklayın. Sorunuz için müşteri hizmetlerimizi arayabilirsiniz.</p>
          <Button onClick={() => navigate('/')} size="lg" className="w-full">Ana Sayfaya Dön</Button>
        </div>
      </div>
    )
  }

  /* ─── Form ─── */
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-slate-900 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/70 hover:text-white text-sm transition-colors">
            <ArrowLeft size={16} /> Geri
          </button>
          <span className="text-white font-bold">LumaTransfer</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Summary Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Seçilen Hizmet</h2>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
              {state.type === 'transfer' ? <Car size={22} className="text-amber-600" /> : <Compass size={22} className="text-amber-600" />}
            </div>
            <div className="flex-1">
              <div className="font-semibold text-gray-900">
                {state.type === 'transfer' ? state.vehicleName : state.tourName}
              </div>
              <div className="text-sm text-gray-500">
                {state.type === 'transfer' ? state.routeLabel : 'Tur Paketi'}
                {state.roundtrip ? ' · Gidiş-Dönüş' : ''}
                {' · '}{state.passengers} kişi
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-gray-900">{symbol}{state.price.toFixed(2)}</div>
              <div className="text-xs text-gray-400">{state.currency}</div>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-5">
          {/* ── Main Passenger Info ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User size={16} className="text-amber-500" /> Birinci Yolcu / İletişim
            </h2>
            <div className="space-y-4">
              <Input
                label="Ad Soyad *"
                value={form.customerName}
                onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))}
                placeholder="John Doe"
                error={errors.customerName}
              />
              <Input
                label="E-posta (opsiyonel)"
                type="email"
                value={form.customerEmail}
                onChange={e => setForm(f => ({ ...f, customerEmail: e.target.value }))}
                placeholder="john@example.com"
              />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Telefon *</label>
                <div className="flex gap-2">
                  <select
                    value={form.countryCode}
                    onChange={e => setForm(f => ({ ...f, countryCode: e.target.value }))}
                    className="rounded-lg border border-gray-300 px-2 py-2 text-sm focus:outline-none focus:border-amber-500 bg-white shrink-0"
                  >
                    {COUNTRY_CODES.map(c => (
                      <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    value={form.customerPhone}
                    onChange={e => setForm(f => ({ ...f, customerPhone: e.target.value }))}
                    placeholder="500 000 00 00"
                    className={`flex-1 rounded-lg border px-3 py-2 text-sm outline-none transition-colors
                      ${errors.customerPhone ? 'border-red-400' : 'border-gray-300 focus:border-amber-500'}`}
                  />
                </div>
                {errors.customerPhone && <p className="text-xs text-red-500">{errors.customerPhone}</p>}
              </div>
            </div>
          </div>

          {/* ── Additional Passenger Names (if passengers > 1) ── */}
          {state.passengers > 1 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <Users size={16} className="text-amber-500" /> Diğer Yolcu İsimleri
              </h2>
              <p className="text-xs text-gray-400 mb-4">Toplamda {state.passengers} kişi — lütfen tüm yolcuların adını girin.</p>
              <div className="space-y-3">
                {passengerNames.map((name, idx) => (
                  <Input
                    key={idx}
                    label={`${idx + 2}. Yolcu`}
                    value={name}
                    onChange={e => updatePassengerName(idx, e.target.value)}
                    placeholder="Ad Soyad"
                  />
                ))}
              </div>
            </div>
          )}

          {/* ── Travel Details ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar size={16} className="text-amber-500" /> Seyahat Detayları
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Gidiş Tarihi *"
                  type="date"
                  value={form.travelDate}
                  onChange={e => setForm(f => ({ ...f, travelDate: e.target.value }))}
                  error={errors.travelDate}
                  min={new Date().toISOString().split('T')[0]}
                />
                <Input
                  label="Gidiş Saati *"
                  type="time"
                  value={form.travelTime}
                  onChange={e => setForm(f => ({ ...f, travelTime: e.target.value }))}
                  error={errors.travelTime}
                />
              </div>
              {state.roundtrip && (
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Dönüş Tarihi *"
                    type="date"
                    value={form.returnDate}
                    onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))}
                    error={errors.returnDate}
                    min={form.travelDate || new Date().toISOString().split('T')[0]}
                  />
                  <Input
                    label="Dönüş Saati *"
                    type="time"
                    value={form.returnTime}
                    onChange={e => setForm(f => ({ ...f, returnTime: e.target.value }))}
                    error={errors.returnTime}
                  />
                </div>
              )}

              {/* Flight number — required for transfers */}
              {state.type === 'transfer' ? (
                <div>
                  <Input
                    label="Uçuş Numarası *"
                    value={form.flightNumber}
                    onChange={e => setForm(f => ({ ...f, flightNumber: e.target.value }))}
                    placeholder="TK 1234"
                    error={errors.flightNumber}
                  />
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                    <Plane size={11} /> Transfer hizmetleri için uçuş numarası zorunludur.
                  </p>
                </div>
              ) : (
                <Input
                  label="Uçuş Numarası (opsiyonel)"
                  value={form.flightNumber}
                  onChange={e => setForm(f => ({ ...f, flightNumber: e.target.value }))}
                  placeholder="TK 1234"
                />
              )}

              <div>
                <label className="text-sm font-medium text-gray-700">Notlar (opsiyonel)</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  rows={3}
                  placeholder="Özel isteklerinizi belirtebilirsiniz..."
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50"
                />
              </div>
            </div>
          </div>

          {/* ── Payment ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CreditCard size={16} className="text-amber-500" /> Ödeme Yöntemi
            </h2>
            <div className="flex items-center gap-4 p-4 bg-amber-50 border-2 border-amber-400 rounded-xl">
              <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center shrink-0">
                <Banknote size={20} className="text-white" />
              </div>
              <div className="flex-1">
                <div className="font-bold text-gray-900">Araçta Nakit Ödeme</div>
                <div className="text-xs text-gray-500 mt-0.5">Cash on Board — Sürücüye teslimde ödeme</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-amber-700">{symbol}{state.price.toFixed(2)}</div>
                <div className="text-xs text-gray-400">{state.currency}</div>
              </div>
            </div>
          </div>

          {/* ── Booking Summary ── */}
          <div className="bg-slate-900 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Rezervasyon Özeti</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-white/70">
                <span>Hizmet</span>
                <span className="text-white font-medium">{state.type === 'transfer' ? 'Transfer' : 'Tur'}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Yolcu</span>
                <span className="text-white font-medium">{state.passengers} kişi</span>
              </div>
              {state.type === 'transfer' && state.roundtrip && (
                <div className="flex justify-between text-white/70">
                  <span>Tip</span>
                  <span className="text-amber-400 font-medium">Gidiş-Dönüş</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="text-white font-semibold">Toplam</span>
                <span className="text-amber-400 font-bold text-lg">{symbol}{state.price.toFixed(2)} {state.currency}</span>
              </div>
            </div>
          </div>

          <Button type="submit" loading={loading} size="lg" className="w-full text-base">
            <CheckCircle2 size={18} />
            Rezervasyonu Tamamla
          </Button>

          <p className="text-center text-xs text-gray-400">
            Rezervasyon tamamlandığında referans numaranız ekranda gösterilecektir.
          </p>
        </form>
      </div>
    </div>
  )
}
