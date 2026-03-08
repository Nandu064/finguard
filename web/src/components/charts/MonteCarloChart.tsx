'use client'

import dynamic from 'next/dynamic'
import { DARK_PLOTLY_LAYOUT } from '@/lib/utils/colors'
import { ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'
import type { SimulationResult } from '@/types'
import { formatCurrency, formatPercent } from '@/lib/utils/format'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false, loading: () => <ChartSkeleton height={360} /> })

interface MonteCarloChartProps {
  result: SimulationResult
}

export function MonteCarloChart({ result }: MonteCarloChartProps) {
  const { simulation_paths, initial_value, final_value_stats, probability_of_loss } = result
  const days = simulation_paths.map((d) => d.day)

  return (
    <Card padding="none">
      <div className="px-6 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-gray-200">Monte Carlo Simulation (1Y Forward)</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          1,000 simulated paths · Probability of loss:{' '}
          <span className="text-red-400">{formatPercent(probability_of_loss * 100)}</span>
        </p>
      </div>
      <Plot
        data={[
          // p5-p95 outer band
          {
            x: [...days, ...days.slice().reverse()],
            y: [
              ...simulation_paths.map((d) => d.p95),
              ...simulation_paths.slice().reverse().map((d) => d.p5),
            ],
            fill: 'toself',
            fillcolor: 'rgba(99,102,241,0.07)',
            line: { color: 'transparent' },
            hoverinfo: 'skip',
            name: 'p5–p95',
            showlegend: true,
          },
          // p25-p75 inner band
          {
            x: [...days, ...days.slice().reverse()],
            y: [
              ...simulation_paths.map((d) => d.p75),
              ...simulation_paths.slice().reverse().map((d) => d.p25),
            ],
            fill: 'toself',
            fillcolor: 'rgba(99,102,241,0.14)',
            line: { color: 'transparent' },
            hoverinfo: 'skip',
            name: 'p25–p75',
            showlegend: true,
          },
          // Median
          {
            x: days,
            y: simulation_paths.map((d) => d.p50),
            type: 'scatter',
            mode: 'lines',
            line: { color: '#6366f1', width: 2 },
            name: 'Median (p50)',
            hovertemplate: 'Day %{x}<br>Median: $%{y:,.0f}<extra></extra>',
          },
          // Initial value reference
          {
            x: [0, days[days.length - 1]],
            y: [initial_value, initial_value],
            type: 'scatter',
            mode: 'lines',
            line: { color: '#6b7280', width: 1, dash: 'dot' },
            name: 'Initial Value',
            hoverinfo: 'skip',
          },
        ]}
        layout={{
          ...DARK_PLOTLY_LAYOUT,
          height: 360,
          xaxis: { ...DARK_PLOTLY_LAYOUT.xaxis, title: { text: 'Trading Days', font: { color: '#6b7280' } } },
          yaxis: {
            ...DARK_PLOTLY_LAYOUT.yaxis,
            tickprefix: '$',
            tickformat: ',.0f',
          },
          annotations: [
            {
              x: days[days.length - 1],
              y: final_value_stats.p50,
              text: `Median: ${formatCurrency(final_value_stats.p50)}`,
              showarrow: true,
              arrowhead: 2,
              font: { color: '#a78bfa', size: 11 },
              bgcolor: 'rgba(30,30,45,0.8)',
              bordercolor: '#6366f1',
            },
          ],
        }}
        config={{ responsive: true, displayModeBar: false }}
        style={{ width: '100%' }}
        useResizeHandler
      />
    </Card>
  )
}
