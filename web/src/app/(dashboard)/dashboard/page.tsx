'use client'

import { useState } from 'react'
import { usePortfolios, useHoldings } from '@/lib/hooks/usePortfolio'
import { useRiskMetrics } from '@/lib/hooks/useRiskMetrics'
import { MetricsGrid } from '@/components/risk/MetricsGrid'
import { PortfolioValueChart } from '@/components/charts/PortfolioValueChart'
import { SectorPieChart } from '@/components/charts/SectorPieChart'
import { PortfolioSelector } from '@/components/portfolio/PortfolioSelector'
import { PeriodPicker } from '@/components/ui/PeriodPicker'
import type { Period } from '@/components/ui/PeriodPicker'
import { Spinner, ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'
import { TrendingUp, Briefcase, AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
  const { data: portfolios, isLoading: loadingPortfolios } = usePortfolios()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [period, setPeriod] = useState<Period>('1y')

  const defaultPortfolio = portfolios?.find((p) => p.isDefault) ?? portfolios?.[0]
  const activeId = selectedId ?? defaultPortfolio?._id ?? null

  const { data: holdings } = useHoldings(activeId)
  const holdingInputs = holdings?.map((h) => ({ ticker: h.ticker, shares: h.shares })) ?? []

  const { data: metrics, isLoading: loadingMetrics, isError, error: metricsError } = useRiskMetrics(holdingInputs, period)

  if (loadingPortfolios) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!portfolios?.length || !activeId) {
    return (
      <div className="flex items-center justify-center h-64 text-center">
        <div>
          <Briefcase className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No portfolio yet. Go to Portfolio to add holdings.</p>
        </div>
      </div>
    )
  }

  const isEmpty = !holdingInputs.length

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">Portfolio overview &amp; key risk metrics</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <PeriodPicker value={period} onChange={setPeriod} />
          <PortfolioSelector
            portfolios={portfolios}
            selected={activeId}
            onChange={setSelectedId}
          />
        </div>
      </div>

      {isEmpty ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <TrendingUp className="w-12 h-12 text-gray-600 mb-3" />
          <p className="text-gray-300 font-medium">Your portfolio is empty</p>
          <p className="text-sm text-gray-500 mt-1">Add holdings in the Portfolio tab to see analytics</p>
        </Card>
      ) : isError ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mb-3" />
          <p className="text-gray-300 font-medium">Analytics temporarily unavailable</p>
          <p className="text-sm text-gray-500 mt-1">
            {metricsError instanceof Error ? metricsError.message : 'Unable to load risk metrics. Please try again.'}
          </p>
        </Card>
      ) : loadingMetrics ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-20 bg-gray-900 rounded-xl border border-gray-800 animate-pulse" />
            ))}
          </div>
          <ChartSkeleton height={320} />
        </div>
      ) : metrics ? (
        <div className="space-y-6">
          <MetricsGrid metrics={metrics} />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <PortfolioValueChart data={metrics.portfolio_values} />
            </div>
            <div>
              <SectorPieChart allocation={metrics.sector_allocation} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
