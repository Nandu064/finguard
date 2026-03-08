'use client'

import dynamic from 'next/dynamic'
import { DARK_PLOTLY_LAYOUT, CHART_COLORS } from '@/lib/utils/colors'
import { ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'
import type { BenchmarkResult } from '@/types'
import { formatPercent, formatRatio } from '@/lib/utils/format'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false, loading: () => <ChartSkeleton height={320} /> })

interface BenchmarkChartProps {
  result: BenchmarkResult
}

export function BenchmarkChart({ result }: BenchmarkChartProps) {
  const { portfolio_series, benchmark_series, portfolio_total_return_pct, benchmark_total_return_pct, alpha, beta } = result

  return (
    <Card padding="none">
      <div className="px-6 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-gray-200">Portfolio vs S&amp;P 500 (SPY)</h3>
        <div className="flex gap-4 mt-1">
          <span className="text-xs text-gray-400">
            Portfolio: <span className={portfolio_total_return_pct >= 0 ? 'text-green-400' : 'text-red-400'}>
              {formatPercent(portfolio_total_return_pct)}
            </span>
          </span>
          <span className="text-xs text-gray-400">
            SPY: <span className={benchmark_total_return_pct >= 0 ? 'text-green-400' : 'text-red-400'}>
              {formatPercent(benchmark_total_return_pct)}
            </span>
          </span>
          <span className="text-xs text-gray-400">
            Alpha: <span className="text-indigo-400">{formatRatio(alpha * 100)}%</span>
          </span>
          <span className="text-xs text-gray-400">
            Beta: <span className="text-gray-300">{formatRatio(beta)}</span>
          </span>
        </div>
      </div>
      <Plot
        data={[
          {
            x: portfolio_series.map((d) => d.date),
            y: portfolio_series.map((d) => d.value),
            type: 'scatter',
            mode: 'lines',
            line: { color: CHART_COLORS.primary, width: 2 },
            name: 'Portfolio',
            hovertemplate: '<b>Portfolio</b><br>%{x|%b %d, %Y}<br>$%{y:,.0f}<extra></extra>',
          },
          {
            x: benchmark_series.map((d) => d.date),
            y: benchmark_series.map((d) => d.value),
            type: 'scatter',
            mode: 'lines',
            line: { color: CHART_COLORS.muted, width: 2, dash: 'dot' },
            name: 'SPY',
            hovertemplate: '<b>SPY</b><br>%{x|%b %d, %Y}<br>$%{y:,.0f}<extra></extra>',
          },
        ]}
        layout={{
          ...DARK_PLOTLY_LAYOUT,
          height: 320,
          yaxis: { ...DARK_PLOTLY_LAYOUT.yaxis, tickprefix: '$', tickformat: ',.0f' },
          legend: { x: 0, y: 1, orientation: 'h', bgcolor: 'transparent' },
        }}
        config={{ responsive: true, displayModeBar: false }}
        style={{ width: '100%' }}
        useResizeHandler
      />
    </Card>
  )
}
