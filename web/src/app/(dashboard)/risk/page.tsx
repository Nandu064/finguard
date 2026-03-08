'use client'

import { useState } from 'react'
import { usePortfolios, useHoldings } from '@/lib/hooks/usePortfolio'
import { useRiskMetrics, useSimulation, useBenchmark, useFrontier } from '@/lib/hooks/useRiskMetrics'
import { MetricsGrid } from '@/components/risk/MetricsGrid'
import { RiskScoreGauge } from '@/components/charts/RiskScoreGauge'
import { MonteCarloChart } from '@/components/charts/MonteCarloChart'
import { CorrelationHeatmap } from '@/components/charts/CorrelationHeatmap'
import { BenchmarkChart } from '@/components/charts/BenchmarkChart'
import { DrawdownChart } from '@/components/charts/DrawdownChart'
import { EfficientFrontierChart } from '@/components/charts/EfficientFrontierChart'
import { PortfolioSelector } from '@/components/portfolio/PortfolioSelector'
import { PeriodPicker } from '@/components/ui/PeriodPicker'
import type { Period } from '@/components/ui/PeriodPicker'
import { BenchmarkSelector } from '@/components/ui/BenchmarkSelector'
import type { Benchmark } from '@/components/ui/BenchmarkSelector'
import { Spinner, ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'
import { ShieldAlert, AlertTriangle } from 'lucide-react'

export default function RiskPage() {
  const { data: portfolios, isLoading: loadingPortfolios } = usePortfolios()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [period, setPeriod] = useState<Period>('1y')
  const [benchmarkTicker, setBenchmarkTicker] = useState<Benchmark>('SPY')

  const defaultPortfolio = portfolios?.find((p) => p.isDefault) ?? portfolios?.[0]
  const activeId = selectedId ?? defaultPortfolio?._id ?? null

  const { data: holdings } = useHoldings(activeId)
  const holdingInputs = holdings?.map((h) => ({ ticker: h.ticker, shares: h.shares })) ?? []
  const hasHoldings = holdingInputs.length > 0

  const { data: metrics, isLoading: loadingMetrics, isError, error: metricsError } = useRiskMetrics(holdingInputs, period)
  const { data: simulation, isLoading: loadingSimulation } = useSimulation(holdingInputs)
  const { data: benchmarkData, isLoading: loadingBenchmark } = useBenchmark(holdingInputs, period, benchmarkTicker)
  const { data: frontier, isLoading: loadingFrontier } = useFrontier(holdingInputs, period)

  if (loadingPortfolios) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Risk Analysis</h1>
          <p className="text-sm text-gray-400 mt-0.5">Deep-dive into portfolio risk metrics and simulations</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <PeriodPicker value={period} onChange={setPeriod} />
          {portfolios && activeId && (
            <PortfolioSelector
              portfolios={portfolios}
              selected={activeId}
              onChange={setSelectedId}
            />
          )}
        </div>
      </div>

      {!hasHoldings ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <ShieldAlert className="w-12 h-12 text-gray-600 mb-3" />
          <p className="text-gray-300 font-medium">No holdings to analyze</p>
          <p className="text-sm text-gray-500 mt-1">Add stocks to your portfolio first</p>
        </Card>
      ) : isError ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mb-3" />
          <p className="text-gray-300 font-medium">Analytics temporarily unavailable</p>
          <p className="text-sm text-gray-500 mt-1">
            {metricsError instanceof Error ? metricsError.message : 'Unable to load risk data. Please try again.'}
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Metrics + Gauge */}
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            <div className="xl:col-span-3">
              {loadingMetrics ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-20 bg-gray-900 rounded-xl border border-gray-800 animate-pulse" />
                  ))}
                </div>
              ) : metrics ? (
                <MetricsGrid metrics={metrics} />
              ) : null}
            </div>
            <div>
              {loadingMetrics ? <ChartSkeleton height={240} /> : metrics ? (
                <RiskScoreGauge score={metrics.risk_score} />
              ) : null}
            </div>
          </div>

          {/* Monte Carlo + Correlation */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {loadingSimulation ? <ChartSkeleton height={360} /> : simulation ? (
              <MonteCarloChart result={simulation} />
            ) : null}

            {loadingMetrics ? <ChartSkeleton height={360} /> : metrics && metrics.correlation_matrix.tickers.length > 1 ? (
              <CorrelationHeatmap
                tickers={metrics.correlation_matrix.tickers}
                matrix={metrics.correlation_matrix.matrix}
              />
            ) : metrics ? (
              <Card className="flex items-center justify-center text-center py-8">
                <p className="text-sm text-gray-500">Add 2+ holdings to see correlation analysis</p>
              </Card>
            ) : null}
          </div>

          {/* Benchmark + Drawdown */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Benchmark</p>
                <BenchmarkSelector value={benchmarkTicker} onChange={setBenchmarkTicker} />
              </div>
              {loadingBenchmark ? <ChartSkeleton height={320} /> : benchmarkData ? (
                <BenchmarkChart result={benchmarkData} />
              ) : null}
            </div>

            {loadingMetrics ? <ChartSkeleton height={280} /> : metrics ? (
              <DrawdownChart
                portfolioValues={metrics.portfolio_values}
                maxDrawdown={metrics.max_drawdown_pct}
              />
            ) : null}
          </div>

          {/* Efficient Frontier */}
          {holdingInputs.length >= 2 && (
            <div>
              {loadingFrontier ? (
                <ChartSkeleton height={420} />
              ) : frontier ? (
                <EfficientFrontierChart result={frontier} />
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
