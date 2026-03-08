'use client'

import { useState } from 'react'
import { RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { fetchRebalance } from '@/lib/api/risk-engine'
import { useCurrency } from '@/contexts/CurrencyContext'
import { cn } from '@/lib/utils/cn'
import type { HoldingInput, RebalanceResult } from '@/types'

interface RebalancePanelProps {
  holdings: HoldingInput[]
  portfolioValue: number
}

export function RebalancePanel({ holdings, portfolioValue }: RebalancePanelProps) {
  const { fmt } = useCurrency()
  const tickers = holdings.map((h) => h.ticker)
  const equalPct = holdings.length > 0 ? 100 / holdings.length : 0
  const [weights, setWeights] = useState<Record<string, string>>(
    Object.fromEntries(tickers.map((t) => [t, equalPct.toFixed(1)]))
  )
  const [result, setResult] = useState<RebalanceResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const totalWeight = Object.values(weights).reduce((s, v) => s + (parseFloat(v) || 0), 0)
  const isValid = Math.abs(totalWeight - 100) < 0.5

  async function handleCompute() {
    setError('')
    setLoading(true)
    try {
      const targetWeights = Object.fromEntries(
        Object.entries(weights).map(([t, v]) => [t, parseFloat(v) || 0])
      )
      const data = await fetchRebalance(holdings, targetWeights, portfolioValue)
      setResult(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to compute rebalancing')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-gray-100">Portfolio Rebalancer</h2>
          <p className="text-xs text-gray-500 mt-0.5">Set target weights and get buy/sell suggestions</p>
        </div>
        <span className={cn('text-xs font-mono font-medium px-2 py-1 rounded',
          isValid ? 'text-emerald-400 bg-emerald-900/20' : 'text-amber-400 bg-amber-900/20'
        )}>
          {totalWeight.toFixed(1)}%
        </span>
      </div>

      {/* Weight inputs */}
      <div className="space-y-2 mb-4">
        {tickers.map((ticker) => (
          <div key={ticker} className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-400 w-12 shrink-0">{ticker}</span>
            <div className="flex-1 bg-gray-800 rounded-lg h-1.5 overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all"
                style={{ width: `${Math.min(parseFloat(weights[ticker] || '0'), 100)}%` }}
              />
            </div>
            <div className="relative w-16 shrink-0">
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={weights[ticker] ?? ''}
                onChange={(e) => setWeights((w) => ({ ...w, [ticker]: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-xs text-right text-gray-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 pr-5"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-500">%</span>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-900/20 border border-red-900/30 rounded px-3 py-2 mb-3">
          {error}
        </p>
      )}

      <Button
        size="sm"
        className="w-full mb-4"
        onClick={handleCompute}
        loading={loading}
        disabled={!isValid || holdings.length === 0}
      >
        <RefreshCw className="w-3.5 h-3.5" />
        Compute Trades
      </Button>

      {/* Results table */}
      {result && (
        <div className="border border-gray-800 rounded-lg overflow-hidden">
          <div className="px-3 py-2 bg-gray-800/50 border-b border-gray-800">
            <p className="text-xs text-gray-400">
              Portfolio value: <span className="text-gray-200 font-medium">{fmt(result.total_value)}</span>
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-500">
                  <th className="px-3 py-2 text-left">Ticker</th>
                  {/* Current + Target hidden on mobile to give Action more room */}
                  <th className="hidden sm:table-cell px-3 py-2 text-right">Current</th>
                  <th className="hidden sm:table-cell px-3 py-2 text-right">Target</th>
                  <th className="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {result.suggestions.map((s) => {
                  const isBuy  = s.shares_delta >  0.001
                  const isSell = s.shares_delta < -0.001
                  return (
                    <tr key={s.ticker}>
                      <td className="px-3 py-2 font-medium text-gray-200">{s.ticker}</td>
                      <td className="hidden sm:table-cell px-3 py-2 text-right text-gray-400">{s.current_weight_pct.toFixed(1)}%</td>
                      <td className="hidden sm:table-cell px-3 py-2 text-right text-gray-400">{s.target_weight_pct.toFixed(1)}%</td>
                      <td className="px-3 py-2 text-right">
                        {isBuy ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                            <TrendingUp className="w-3 h-3 shrink-0" />
                            <span>Buy {Math.abs(s.shares_delta).toFixed(2)}</span>
                            <span className="hidden sm:inline">({fmt(s.trade_value)})</span>
                          </span>
                        ) : isSell ? (
                          <span className="inline-flex items-center gap-1 text-red-400 font-medium">
                            <TrendingDown className="w-3 h-3 shrink-0" />
                            <span>Sell {Math.abs(s.shares_delta).toFixed(2)}</span>
                            <span className="hidden sm:inline">({fmt(s.trade_value)})</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-gray-500">
                            <Minus className="w-3 h-3" /> Hold
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  )
}
