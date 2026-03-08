'use client'

import dynamic from 'next/dynamic'
import { ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false, loading: () => <ChartSkeleton height={240} /> })

interface RiskScoreGaugeProps {
  score: number
}

function getColor(score: number) {
  if (score <= 33) return '#22c55e'
  if (score <= 66) return '#f59e0b'
  return '#ef4444'
}

function getRiskLabel(score: number) {
  if (score <= 33) return 'Low Risk'
  if (score <= 66) return 'Medium Risk'
  return 'High Risk'
}

export function RiskScoreGauge({ score }: RiskScoreGaugeProps) {
  const color = getColor(score)

  return (
    <Card padding="none">
      <div className="px-6 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-gray-200">Overall Risk Score</h3>
        <p className="text-xs mt-0.5" style={{ color }}>{getRiskLabel(score)}</p>
      </div>
      <Plot
        data={[
          {
            type: 'indicator',
            mode: 'gauge+number',
            value: score,
            gauge: {
              axis: { range: [0, 100], tickcolor: '#6b7280', tickfont: { color: '#6b7280', size: 10 } },
              bar: { color },
              bgcolor: '#111827',
              bordercolor: '#374151',
              steps: [
                { range: [0, 33], color: 'rgba(34,197,94,0.1)' },
                { range: [33, 66], color: 'rgba(245,158,11,0.1)' },
                { range: [66, 100], color: 'rgba(239,68,68,0.1)' },
              ],
              threshold: {
                line: { color, width: 3 },
                thickness: 0.75,
                value: score,
              },
            },
            number: { font: { color, size: 36 }, suffix: '' },
          },
        ]}
        layout={{
          paper_bgcolor: 'transparent',
          plot_bgcolor: 'transparent',
          height: 240,
          margin: { t: 20, r: 20, b: 20, l: 20 },
          font: { color: '#e5e7eb' },
        }}
        config={{ responsive: true, displayModeBar: false }}
        style={{ width: '100%' }}
        useResizeHandler
      />
    </Card>
  )
}
