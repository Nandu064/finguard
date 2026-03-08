'use client'

import dynamic from 'next/dynamic'
import { Card } from '@/components/ui/Card'
import type { FrontierResult } from '@/types'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface EfficientFrontierChartProps {
  result: FrontierResult
}

export function EfficientFrontierChart({ result }: EfficientFrontierChartProps) {
  const { points, min_variance_idx, max_sharpe_idx, current_point } = result

  const vols = points.map((p) => p.volatility)
  const rets = points.map((p) => p.expected_return)

  const mvPoint = points[min_variance_idx]
  const msPoint = points[max_sharpe_idx]

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-800">
        <h2 className="text-base font-semibold text-gray-100">Efficient Frontier</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Markowitz optimal risk-return tradeoffs for your holdings
        </p>
      </div>
      <Plot
        data={[
          // Frontier curve
          {
            x: vols,
            y: rets,
            type: 'scatter',
            mode: 'lines',
            name: 'Efficient Frontier',
            line: { color: '#6366f1', width: 2 },
          },
          // Min variance
          {
            x: [mvPoint?.volatility],
            y: [mvPoint?.expected_return],
            type: 'scatter',
            mode: 'markers',
            name: 'Min Variance',
            marker: { color: '#10b981', size: 12, symbol: 'diamond' },
          },
          // Max Sharpe
          {
            x: [msPoint?.volatility],
            y: [msPoint?.expected_return],
            type: 'scatter',
            mode: 'markers',
            name: 'Max Sharpe',
            marker: { color: '#f59e0b', size: 12, symbol: 'star' },
          },
          // Current portfolio
          {
            x: [current_point.volatility],
            y: [current_point.expected_return],
            type: 'scatter',
            mode: 'markers',
            name: 'Your Portfolio',
            marker: { color: '#ef4444', size: 14, symbol: 'circle', line: { color: '#fff', width: 2 } },
          },
        ]}
        layout={{
          paper_bgcolor: 'transparent',
          plot_bgcolor: 'transparent',
          font: { color: '#9ca3af', size: 11 },
          margin: { t: 16, r: 24, b: 48, l: 56 },
          xaxis: {
            title: { text: 'Annualised Volatility (%)' },
            gridcolor: '#1f2937',
            tickcolor: '#374151',
            zerolinecolor: '#374151',
          },
          yaxis: {
            title: { text: 'Annualised Return (%)' },
            gridcolor: '#1f2937',
            tickcolor: '#374151',
            zerolinecolor: '#374151',
          },
          legend: {
            bgcolor: 'rgba(17,24,39,0.8)',
            bordercolor: '#374151',
            borderwidth: 1,
            font: { size: 11 },
          },
          hoverlabel: { bgcolor: '#1f2937', bordercolor: '#374151', font: { color: '#f3f4f6' } },
        }}
        config={{ displayModeBar: false, responsive: true }}
        style={{ width: '100%', height: 360 }}
      />
    </Card>
  )
}
