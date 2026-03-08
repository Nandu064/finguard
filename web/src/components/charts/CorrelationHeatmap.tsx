'use client'

import dynamic from 'next/dynamic'
import { ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false, loading: () => <ChartSkeleton height={360} /> })

interface CorrelationHeatmapProps {
  tickers: string[]
  matrix: number[][]
}

export function CorrelationHeatmap({ tickers, matrix }: CorrelationHeatmapProps) {
  const annotations = matrix.flatMap((row, i) =>
    row.map((val, j) => ({
      x: tickers[j],
      y: tickers[i],
      text: val.toFixed(2),
      font: { color: Math.abs(val) > 0.5 ? '#fff' : '#9ca3af', size: 11 },
      showarrow: false,
    }))
  )

  return (
    <Card padding="none">
      <div className="px-6 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-gray-200">Correlation Matrix</h3>
        <p className="text-xs text-gray-500 mt-0.5">Pairwise correlation of daily returns</p>
      </div>
      <Plot
        data={[
          {
            z: matrix,
            x: tickers,
            y: tickers,
            type: 'heatmap',
            colorscale: [
              [0, '#ef4444'],
              [0.5, '#1f2937'],
              [1, '#22c55e'],
            ],
            zmin: -1,
            zmax: 1,
            colorbar: {
              tickfont: { color: '#9ca3af' },
              len: 0.8,
            },
            hovertemplate: '%{y} vs %{x}<br>Correlation: %{z:.3f}<extra></extra>',
          },
        ]}
        layout={{
          paper_bgcolor: 'transparent',
          plot_bgcolor: 'transparent',
          font: { color: '#e5e7eb', size: 12 },
          margin: { t: 10, r: 10, b: 40, l: 60 },
          height: 360,
          annotations,
          xaxis: { tickfont: { color: '#9ca3af' } },
          yaxis: { tickfont: { color: '#9ca3af' }, autorange: 'reversed' },
        }}
        config={{ responsive: true, displayModeBar: false }}
        style={{ width: '100%' }}
        useResizeHandler
      />
    </Card>
  )
}
