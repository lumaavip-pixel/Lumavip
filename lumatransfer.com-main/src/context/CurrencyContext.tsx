import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import type { Currency, CurrencyCode } from '../types/database'

interface CurrencyContextType {
  currencies: Currency[]
  activeCurrency: CurrencyCode
  setActiveCurrency: (c: CurrencyCode) => void
  getSymbol: (code: string) => string
  convertPrice: (priceUsd: number, targetCurrency: CurrencyCode) => number
}

const CurrencyContext = createContext<CurrencyContextType | null>(null)

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [activeCurrency, setActiveCurrency] = useState<CurrencyCode>('USD')

  useEffect(() => {
    supabase.from('currencies').select('*').then(({ data }) => {
      if (data) setCurrencies(data)
    })
  }, [])

  function getSymbol(code: string): string {
    return currencies.find(c => c.code === code)?.symbol ?? code
  }

  function convertPrice(priceUsd: number, targetCurrency: CurrencyCode): number {
    const rate = currencies.find(c => c.code === targetCurrency)?.rate_to_usd ?? 1
    return priceUsd * rate
  }

  return (
    <CurrencyContext.Provider value={{ currencies, activeCurrency, setActiveCurrency, getSymbol, convertPrice }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext)
  if (!ctx) throw new Error('useCurrency must be used inside CurrencyProvider')
  return ctx
}
