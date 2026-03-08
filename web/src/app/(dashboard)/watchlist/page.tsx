'use client'

import { useState } from 'react'
import { Plus, Trash2, TrendingUp, TrendingDown, Eye } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { Badge } from '@/components/ui/Badge'
import { TickerDetailModal } from '@/components/watchlist/TickerDetailModal'
import {
  useWatchlist, useAddToWatchlist, useRemoveFromWatchlist, useCurrentPrices,
} from '@/lib/hooks/useRiskMetrics'
import { useCurrency } from '@/contexts/CurrencyContext'
import { cn } from '@/lib/utils/cn'

function PriceBar({ high, low, current }: { high: number; low: number; current: number }) {
  const range = high - low
  const pct = range > 0 ? ((current - low) / range) * 100 : 50
  return (
    <div className="flex items-center gap-2 w-24 sm:w-36">
      <span className="text-[10px] text-gray-600 w-8 sm:w-10 text-right font-mono">{low.toFixed(0)}</span>
      <div className="flex-1 h-1.5 bg-gray-800 rounded-full relative">
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-indigo-400 shadow-sm shadow-indigo-400/50"
          style={{ left: `calc(${Math.min(Math.max(pct, 0), 100)}% - 4px)` }}
        />
      </div>
      <span className="text-[10px] text-gray-600 w-8 sm:w-10 font-mono">{high.toFixed(0)}</span>
    </div>
  )
}

export default function WatchlistPage() {
  const { data: watchlist, isLoading } = useWatchlist()
  const { mutate: add, isPending: adding } = useAddToWatchlist()
  const { mutate: remove, isPending: removing } = useRemoveFromWatchlist()
  const { fmt } = useCurrency()
  const [input, setInput] = useState('')
  const [addError, setAddError] = useState('')

  const [selectedTicker, setSelectedTicker] = useState<string | null>(null)
  const [modalPeriod, setModalPeriod] = useState('6mo')

  const tickers = (watchlist ?? []).map((w: { ticker: string }) => w.ticker)
  const { data: prices, isLoading: loadingPrices, isError: pricesError } = useCurrentPrices(tickers)
  const priceMap = Object.fromEntries((prices ?? []).map((p) => [p.ticker, p]))

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const ticker = input.trim().toUpperCase()
    if (!ticker) return
    setAddError('')
    add(ticker, {
      onSuccess: () => setInput(''),
      onError: (e) => setAddError(e instanceof Error ? e.message : 'Failed to add'),
    })
  }

  function openModal(ticker: string) {
    setSelectedTicker(ticker)
    setModalPeriod('6mo')
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Watchlist</h1>
        <p className="text-sm text-gray-400 mt-0.5">Track tickers with live price &amp; 52-week range · Click any row for details</p>
      </div>

      {/* Add form */}
      <Card padding="sm">
        <form onSubmit={handleAdd} className="flex items-center gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="Add ticker e.g. AAPL"
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase"
          />
          <Button type="submit" size="sm" loading={adding}>
            <Plus className="w-3.5 h-3.5" /> Add
          </Button>
        </form>
        {addError && <p className="text-xs text-red-400 mt-2">{addError}</p>}
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : !watchlist?.length ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <Eye className="w-12 h-12 text-gray-700 mb-3" />
          <p className="text-gray-400 font-medium">Your watchlist is empty</p>
          <p className="text-sm text-gray-600 mt-1">Add tickers above to track their prices</p>
        </Card>
      ) : (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Ticker</th>
                  <th className="px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Price</th>
                  {/* Change hidden on mobile */}
                  <th className="hidden sm:table-cell px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Change</th>
                  {/* 52W Range hidden on mobile */}
                  <th className="hidden sm:table-cell px-4 md:px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">52W Range</th>
                  <th className="px-4 md:px-6 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {watchlist.map((item: { ticker: string }) => {
                  const p = priceMap[item.ticker]
                  const isUp = p?.change_pct != null && p.change_pct >= 0
                  return (
                    <tr
                      key={item.ticker}
                      onClick={() => openModal(item.ticker)}
                      className="hover:bg-gray-800/40 transition-colors cursor-pointer group"
                    >
                      <td className="px-4 md:px-6 py-4">
                        <Badge variant="info" className="group-hover:ring-1 group-hover:ring-indigo-500/50 transition-all">
                          {item.ticker}
                        </Badge>
                      </td>
                      <td className="px-4 md:px-6 py-4 text-right font-mono text-gray-200">
                        {loadingPrices ? (
                          <span className="inline-block w-16 h-4 bg-gray-800 animate-pulse rounded" />
                        ) : p?.price != null ? fmt(p.price) : (
                          <span className="text-gray-600">—</span>
                        )}
                      </td>
                      {/* Change — hidden on mobile */}
                      <td className="hidden sm:table-cell px-4 md:px-6 py-4 text-right">
                        {loadingPrices ? (
                          <span className="inline-block w-12 h-4 bg-gray-800 animate-pulse rounded" />
                        ) : p?.change_pct != null ? (
                          <span className={cn(
                            'inline-flex items-center gap-1 text-sm font-medium',
                            isUp ? 'text-emerald-400' : 'text-red-400',
                          )}>
                            {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                            {isUp ? '+' : ''}{p.change_pct.toFixed(2)}%
                          </span>
                        ) : <span className="text-gray-600">—</span>}
                      </td>
                      {/* 52W Range — hidden on mobile */}
                      <td className="hidden sm:table-cell px-4 md:px-6 py-4">
                        <div className="flex justify-center">
                          {loadingPrices ? (
                            <span className="inline-block w-36 h-4 bg-gray-800 animate-pulse rounded" />
                          ) : p?.high_52w != null && p?.low_52w != null && p?.price != null ? (
                            <PriceBar high={p.high_52w} low={p.low_52w} current={p.price} />
                          ) : <span className="text-gray-600 text-xs">—</span>}
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); remove(item.ticker) }}
                          disabled={removing}
                          className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 md:px-6 py-3 border-t border-gray-800 flex items-center justify-between gap-2">
            <p className="text-xs text-gray-600">Prices auto-refresh every 30s · Click row for details</p>
            {pricesError && (
              <p className="text-xs text-amber-500">Unable to load live prices</p>
            )}
          </div>
        </Card>
      )}

      {selectedTicker && (
        <TickerDetailModal
          ticker={selectedTicker}
          period={modalPeriod}
          onPeriodChange={setModalPeriod}
          onClose={() => setSelectedTicker(null)}
        />
      )}
    </div>
  )
}
