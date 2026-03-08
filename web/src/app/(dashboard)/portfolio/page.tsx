'use client'

import { useState } from 'react'
import { AddHoldingForm } from '@/components/portfolio/AddHoldingForm'
import { HoldingsTable } from '@/components/portfolio/HoldingsTable'
import { PortfolioSelector } from '@/components/portfolio/PortfolioSelector'
import { CSVImport } from '@/components/portfolio/CSVImport'
import { CreatePortfolioModal } from '@/components/portfolio/CreatePortfolioModal'
import { RebalancePanel } from '@/components/portfolio/RebalancePanel'
import { ExportPDFButton } from '@/components/portfolio/ExportPDFButton'
import { Spinner } from '@/components/ui/Spinner'
import { usePortfolios, useHoldings } from '@/lib/hooks/usePortfolio'
import { useRiskMetrics, useCurrentPrices } from '@/lib/hooks/useRiskMetrics'

export default function PortfolioPage() {
  const { data: portfolios, isLoading } = usePortfolios()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const defaultPortfolio = portfolios?.find((p) => p.isDefault) ?? portfolios?.[0]
  const activeId = selectedId ?? defaultPortfolio?._id ?? null
  const activePortfolio = portfolios?.find((p) => p._id === activeId)

  const { data: holdings } = useHoldings(activeId)
  const holdingInputs = (holdings ?? []).map((h) => ({ ticker: h.ticker, shares: h.shares }))
  const tickers = holdingInputs.map((h) => h.ticker)

  const { data: metrics } = useRiskMetrics(holdingInputs, '1y')
  const { data: prices } = useCurrentPrices(tickers)
  const priceMap = Object.fromEntries((prices ?? []).map((p) => [p.ticker, p]))
  const portfolioValue = holdingInputs.reduce((sum, h) => {
    const price = priceMap[h.ticker]?.price ?? 0
    return sum + price * h.shares
  }, 0)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!portfolios?.length || !activeId) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-gray-400">No portfolio found.</p>
        <CreatePortfolioModal onCreated={setSelectedId} />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Portfolio</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage your holdings</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {metrics && holdings?.length ? (
            <ExportPDFButton
              metrics={metrics}
              holdings={holdings}
              portfolioName={activePortfolio?.name ?? 'My Portfolio'}
            />
          ) : null}
          <CSVImport portfolioId={activeId} />
          <CreatePortfolioModal onCreated={setSelectedId} />
          <PortfolioSelector
            portfolios={portfolios}
            selected={activeId}
            onChange={setSelectedId}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <AddHoldingForm portfolioId={activeId} />
        </div>
        <div className="lg:col-span-2">
          <HoldingsTable portfolioId={activeId} />
        </div>
      </div>

      {holdingInputs.length > 0 && portfolioValue > 0 && (
        <RebalancePanel holdings={holdingInputs} portfolioValue={portfolioValue} />
      )}
    </div>
  )
}
