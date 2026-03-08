'use client'

import dynamic from 'next/dynamic'
import { DARK_PLOTLY_LAYOUT, CHART_COLORS } from '@/lib/utils/colors'
import { ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false, loading: () => <ChartSkeleton height={320} /> })

interface PortfolioValueChartProps {
  data: Array<{ date: string; value: number }>
  title?: string
}

export function PortfolioValueChart({ data, title = 'Portfolio Value Over Time' }: PortfolioValueChartProps) {
  if (!data?.length) return null

  return (
    <Card padding="none">
      <div className="px-6 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-gray-200">{title}</h3>
      </div>
      <Plot
        data={[
          {
            x: data.map((d) => d.date),
            y: data.map((d) => d.value),
            type: 'scatter',
            mode: 'lines',
            line: { color: CHART_COLORS.primary, width: 2 },
            fill: 'tozeroy',
            fillcolor: 'rgba(99,102,241,0.08)',
            hovertemplate: '<b>%{x|%b %d, %Y}</b><br>$%{y:,.2f}<extra></extra>',
          },
        ]}
        layout={{
          ...DARK_PLOTLY_LAYOUT,
          height: 320,
          yaxis: {
            ...DARK_PLOTLY_LAYOUT.yaxis,
            tickprefix: '$',
            tickformat: ',.0f',
          },
        }}
        config={{ responsive: true, displayModeBar: false }}
        style={{ width: '100%' }}
        useResizeHandler
      />
    </Card>
  )
}
