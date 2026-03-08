'use client'

import dynamic from 'next/dynamic'
import { DARK_PLOTLY_LAYOUT } from '@/lib/utils/colors'
import { ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false, loading: () => <ChartSkeleton height={280} /> })

interface DrawdownChartProps {
  portfolioValues: Array<{ date: string; value: number }>
  maxDrawdown: number
}

export function DrawdownChart({ portfolioValues, maxDrawdown }: DrawdownChartProps) {
  // Compute drawdown series
  let peak = portfolioValues[0]?.value ?? 0
  const drawdowns = portfolioValues.map((d) => {
    if (d.value > peak) peak = d.value
    return { date: d.date, dd: peak > 0 ? ((d.value - peak) / peak) * 100 : 0 }
  })

  return (
    <Card padding="none">
      <div className="px-6 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-gray-200">Drawdown</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Max drawdown: <span className="text-red-400">{maxDrawdown.toFixed(2)}%</span>
        </p>
      </div>
      <Plot
        data={[
          {
            x: drawdowns.map((d) => d.date),
            y: drawdowns.map((d) => d.dd),
            type: 'scatter',
            mode: 'lines',
            line: { color: '#ef4444', width: 1.5 },
            fill: 'tozeroy',
            fillcolor: 'rgba(239,68,68,0.1)',
            hovertemplate: '%{x|%b %d}<br>Drawdown: %{y:.2f}%<extra></extra>',
          },
        ]}
        layout={{
          ...DARK_PLOTLY_LAYOUT,
          height: 280,
          yaxis: { ...DARK_PLOTLY_LAYOUT.yaxis, ticksuffix: '%' },
        }}
        config={{ responsive: true, displayModeBar: false }}
        style={{ width: '100%' }}
        useResizeHandler
      />
    </Card>
  )
}
