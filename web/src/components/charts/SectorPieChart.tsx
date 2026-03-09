'use client'

import dynamic from 'next/dynamic'
import { SECTOR_COLORS } from '@/lib/utils/colors'
import { ChartSkeleton } from '@/components/ui/Spinner'
import { Card } from '@/components/ui/Card'

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false, loading: () => <ChartSkeleton height={320} /> })

interface SectorPieChartProps {
  allocation: Record<string, number>
}

export function SectorPieChart({ allocation }: SectorPieChartProps) {
  const labels = Object.keys(allocation)
  const values = Object.values(allocation)

  return (
    <Card padding="none">
      <div className="px-6 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-gray-200">Sector Allocation</h3>
      </div>
      <Plot
        data={[
          {
            labels,
            values,
            type: 'pie',
            hole: 0.5,
            marker: { colors: SECTOR_COLORS },
            textinfo: 'label+percent',
            textposition: 'outside',
            automargin: true,
            textfont: { color: '#e5e7eb', size: 11 },
            hovertemplate: '<b>%{label}</b><br>%{value:.1f}%<extra></extra>',
          },
        ]}
        layout={{
          paper_bgcolor: 'transparent',
          plot_bgcolor: 'transparent',
          font: { color: '#e5e7eb' },
          margin: { t: 40, r: 40, b: 40, l: 40 },
          height: 340,
          showlegend: false,
        }}
        config={{ responsive: true, displayModeBar: false }}
        style={{ width: '100%' }}
        useResizeHandler
      />
    </Card>
  )
}
