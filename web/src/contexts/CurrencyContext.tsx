'use client'

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
import { SUPPORTED_CURRENCIES, DEFAULT_CURRENCY, getCurrencyInfo } from '@/lib/constants/currencies'

const STORAGE_KEY = 'finguard_currency'

interface CurrencyContextValue {
  currency: string
  setCurrency: (code: string) => void
  fmt: (usdValue: number) => string
  rates: Record<string, number>
  isLoading: boolean
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: DEFAULT_CURRENCY,
  setCurrency: () => {},
  fmt: (v) => `$${v.toFixed(2)}`,
  rates: { USD: 1 },
  isLoading: false,
})

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<string>(DEFAULT_CURRENCY)
  const [rates, setRates] = useState<Record<string, number>>({ USD: 1 })
  const [isLoading, setIsLoading] = useState(true)

  // Load saved currency from localStorage
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    const valid = saved && SUPPORTED_CURRENCIES.some((c) => c.code === saved)
    if (valid) setCurrencyState(saved!)
  }, [])

  // Fetch exchange rates on mount
  useEffect(() => {
    async function fetchRates() {
      try {
        const res = await fetch('/api/exchange-rates')
        if (res.ok) {
          const data = await res.json()
          setRates(data.rates ?? { USD: 1 })
        }
      } catch {
        // keep default USD rate
      } finally {
        setIsLoading(false)
      }
    }
    fetchRates()
    // Refresh every hour
    const interval = setInterval(fetchRates, 60 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const setCurrency = useCallback((code: string) => {
    setCurrencyState(code)
    localStorage.setItem(STORAGE_KEY, code)
  }, [])

  const fmt = useCallback(
    (usdValue: number): string => {
      const rate = rates[currency] ?? 1
      const converted = usdValue * rate
      const info = getCurrencyInfo(currency)
      try {
        return new Intl.NumberFormat(info.locale, {
          style: 'currency',
          currency: info.code,
          minimumFractionDigits: currency === 'JPY' ? 0 : 2,
          maximumFractionDigits: currency === 'JPY' ? 0 : 2,
        }).format(converted)
      } catch {
        return `${info.symbol}${converted.toFixed(2)}`
      }
    },
    [currency, rates]
  )

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, fmt, rates, isLoading }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  return useContext(CurrencyContext)
}
