'use client'

import { Trash2, TrendingUp, TrendingDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Spinner } from '@/components/ui/Spinner'
import { Badge } from '@/components/ui/Badge'
import { useHoldings, useRemoveHolding } from '@/lib/hooks/usePortfolio'
import { useCurrentPrices } from '@/lib/hooks/useRiskMetrics'
import { useCurrency } from '@/contexts/CurrencyContext'
import { cn } from '@/lib/utils/cn'

export function HoldingsTable({ portfolioId }: { portfolioId: string }) {
  const { data: holdings, isLoading } = useHoldings(portfolioId)
  const { mutate: remove, isPending: isRemoving } = useRemoveHolding(portfolioId)
  const { fmt } = useCurrency()

  const tickers = (holdings ?? []).map((h) => h.ticker)
  const { data: prices, isLoading: loadingPrices } = useCurrentPrices(tickers)
  const priceMap = Object.fromEntries((prices ?? []).map((p) => [p.ticker, p]))

  if (isLoading) {
    return (
      <Card className="flex items-center justify-center h-48">
        <Spinner />
      </Card>
    )
  }

  if (!holdings?.length) {
    return (
      <Card className="flex flex-col items-center justify-center h-48 text-center">
        <p className="text-gray-400 text-sm">No holdings yet</p>
        <p className="text-gray-600 text-xs mt-1">Add a stock using the form</p>
      </Card>
    )
  }

  return (
    <Card padding="none">
      <div className="px-4 md:px-6 py-4 border-b border-gray-800 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-100">Holdings</h2>
          <p className="text-xs text-gray-500 mt-0.5">{holdings.length} position{holdings.length !== 1 ? 's' : ''}</p>
        </div>
        <span className="text-xs text-gray-600 hidden sm:block">Prices refresh every 30s</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Ticker</th>
              <th className="px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Shares</th>
              <th className="px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Price</th>
              <th className="hidden sm:table-cell px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Change</th>
              <th className="px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Value</th>
              <th className="hidden md:table-cell px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Cost Basis</th>
              <th className="px-4 md:px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {holdings.map((h) => {
              const p = priceMap[h.ticker]
              const isUp = p?.change_pct != null && p.change_pct >= 0
              const marketValue = p?.price != null ? p.price * h.shares : null

              return (
                <tr key={h._id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 md:px-6 py-3">
                    <Badge variant="info">{h.ticker}</Badge>
                  </td>
                  <td className="px-4 md:px-6 py-3 text-right text-gray-300 font-mono">
                    {h.shares.toLocaleString()}
                  </td>
                  <td className="px-4 md:px-6 py-3 text-right font-mono text-gray-200">
                    {loadingPrices ? (
                      <span className="text-gray-600">—</span>
                    ) : p?.price ? fmt(p.price) : '—'}
                  </td>
                  <td className="hidden sm:table-cell px-4 md:px-6 py-3 text-right">
                    {p?.change_pct != null ? (
                      <span className={cn('inline-flex items-center gap-1 text-xs font-medium',
                        isUp ? 'text-emerald-400' : 'text-red-400'
                      )}>
                        {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {isUp ? '+' : ''}{p.change_pct.toFixed(2)}%
                      </span>
                    ) : <span className="text-gray-600">—</span>}
                  </td>
                  <td className="px-4 md:px-6 py-3 text-right font-mono text-gray-300">
                    {marketValue != null ? fmt(marketValue) : '—'}
                  </td>
                  <td className="hidden md:table-cell px-6 py-3 text-right text-gray-400">
                    {h.averageCostBasis ? fmt(h.averageCostBasis) : '—'}
                  </td>
                  <td className="px-4 md:px-6 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(h.ticker)}
                      disabled={isRemoving}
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
    </Card>
  )
}
