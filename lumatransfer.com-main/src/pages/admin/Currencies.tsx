import { useEffect, useState } from 'react'
import { DollarSign, Save, RefreshCw } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Currency } from '../../types/database'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function Currencies() {
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [loading, setLoading] = useState(true)
  const [rates, setRates] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('currencies').select('*').order('code')
    if (data) {
      setCurrencies(data)
      const r: Record<string, string> = {}
      data.forEach(c => { r[c.id] = String(c.rate_to_usd) })
      setRates(r)
    }
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function saveAll() {
    setSaving(true)
    const updates = currencies.map(c =>
      supabase.from('currencies').update({ rate_to_usd: parseFloat(rates[c.id] ?? '1'), updated_at: new Date().toISOString() }).eq('id', c.id)
    )
    const results = await Promise.all(updates)
    const err = results.find(r => r.error)
    setSaving(false)
    if (err?.error) { toast.error(err.error.message); return }
    toast.success('Döviz kurları güncellendi')
    load()
  }

  const baseUsd = currencies.find(c => c.is_base)

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Döviz Kurları</h1>
        <Button onClick={load} variant="outline" size="sm">
          <RefreshCw size={14} /> Yenile
        </Button>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-700">
        Tüm fiyatlar USD cinsinden saklanır. Aşağıdaki kurlar, kullanıcıya gösterilecek fiyatları hesaplamak için kullanılır.
        <br />
        <span className="font-medium">Kural:</span> 1 USD = X döviz (örneğin 1 USD = 32.5 TRY)
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400">Yükleniyor...</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">PARA BİRİMİ</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">SEMBOL</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">1 USD = X</th>
                <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">SON GÜNCELLEME</th>
              </tr>
            </thead>
            <tbody>
              {currencies.map(c => (
                <tr key={c.id} className="border-b border-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <DollarSign size={14} className="text-amber-500" />
                      <span className="font-medium text-gray-900">{c.code}</span>
                      {c.is_base && (
                        <span className="text-xs bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full">Baz</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-lg font-medium text-gray-700">{c.symbol}</td>
                  <td className="px-5 py-3 w-48">
                    {c.is_base ? (
                      <span className="text-gray-400 text-sm">1.000000 (sabit)</span>
                    ) : (
                      <Input
                        type="number"
                        min={0}
                        step="0.000001"
                        value={rates[c.id] ?? ''}
                        onChange={e => setRates(r => ({ ...r, [c.id]: e.target.value }))}
                      />
                    )}
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs">
                    {format(new Date(c.updated_at), 'dd/MM/yyyy HH:mm')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Preview */}
      {!loading && baseUsd && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Önizleme — 100 USD karşılığı</h2>
          <div className="flex flex-wrap gap-4">
            {currencies.map(c => (
              <div key={c.id} className="bg-gray-50 rounded-lg px-4 py-2 text-center">
                <div className="text-xs text-gray-400 mb-0.5">{c.code}</div>
                <div className="text-lg font-bold text-gray-900">
                  {c.symbol}{(100 * parseFloat(rates[c.id] ?? '1')).toLocaleString('tr-TR', { maximumFractionDigits: 2 })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={saveAll} loading={saving} size="lg">
          <Save size={16} /> Kurları Kaydet
        </Button>
      </div>
    </div>
  )
}
