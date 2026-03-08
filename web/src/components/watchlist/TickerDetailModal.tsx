'use client'

import { useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { X, TrendingUp, TrendingDown, BarChart2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Spinner, ChartSkeleton } from '@/components/ui/Spinner'
import { useTickerDetail } from '@/lib/hooks/useRiskMetrics'
import { useCurrency } from '@/contexts/CurrencyContext'
import { DARK_PLOTLY_LAYOUT, CHART_COLORS } from '@/lib/utils/colors'
import { cn } from '@/lib/utils/cn'

const Plot = dynamic(() => import('react-plotly.js'), {
  ssr: false,
  loading: () => <ChartSkeleton height={280} />,
})

// Map UI label → yfinance period string
const PERIOD_OPTIONS: { label: string; value: string }[] = [
  { label: '1W',  value: '1wk' },
  { label: '1M',  value: '1mo' },
  { label: '3M',  value: '3mo' },
  { label: '6M',  value: '6mo' },
  { label: '1Y',  value: '1y'  },
  { label: '2Y',  value: '2y'  },
]

function fmt_volume(v: number | null | undefined): string {
  if (v == null) return '—'
  if (v >= 1e9) return `${(v / 1e9).toFixed(2)}B`
  if (v >= 1e6) return `${(v / 1e6).toFixed(2)}M`
  if (v >= 1e3) return `${(v / 1e3).toFixed(1)}K`
  return v.toLocaleString()
}

function fmt_mcap(v: number | null | undefined, fmt: (n: number) => string): string {
  if (v == null) return '—'
  // Pass the scaled USD value into fmt() so the currency conversion & symbol are applied correctly
  if (v >= 1e12) return `${fmt(v / 1e12)}T`
  if (v >= 1e9)  return `${fmt(v / 1e9)}B`
  if (v >= 1e6)  return `${fmt(v / 1e6)}M`
  return fmt(v)
}

interface StatItemProps {
  label: string
  value: string
  muted?: boolean
}

function StatItem({ label, value, muted }: StatItemProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">{label}</span>
      <span className={cn('text-sm font-mono font-semibold', muted ? 'text-gray-500' : 'text-gray-200')}>{value}</span>
    </div>
  )
}

interface TickerDetailModalProps {
  ticker: string
  period: string
  onPeriodChange: (p: string) => void
  onClose: () => void
}

export function TickerDetailModal({ ticker, period, onPeriodChange, onClose }: TickerDetailModalProps) {
  const { data, isLoading, isError } = useTickerDetail(ticker, period)
  const { fmt } = useCurrency()

  // Close on ESC
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [handleKeyDown])

  const isUp = (data?.change_pct ?? 0) >= 0
  const lineColor = data ? (isUp ? CHART_COLORS.success : CHART_COLORS.danger) : CHART_COLORS.primary
  const fillColor = data ? (isUp ? 'rgba(34,197,94,0.07)' : 'rgba(239,68,68,0.07)') : 'rgba(99,102,241,0.07)'

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* Panel */}
      <div className="relative w-full max-w-3xl bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 shrink-0">
          <div className="flex items-center gap-3">
            <Badge variant="info" className="text-base px-3 py-1">{ticker}</Badge>
            {isLoading ? (
              <div className="h-7 w-28 bg-gray-800 animate-pulse rounded" />
            ) : data?.last_price != null ? (
              <>
                <span className="text-2xl font-bold text-gray-100 font-mono">
                  {fmt(data.last_price)}
                </span>
                {data.change_pct != null && (
                  <span className={cn(
                    'inline-flex items-center gap-1 text-sm font-semibold px-2 py-0.5 rounded-full',
                    isUp
                      ? 'text-emerald-400 bg-emerald-400/10'
                      : 'text-red-400 bg-red-400/10'
                  )}>
                    {isUp
                      ? <TrendingUp className="w-3.5 h-3.5" />
                      : <TrendingDown className="w-3.5 h-3.5" />
                    }
                    {isUp ? '+' : ''}{data.change_pct.toFixed(2)}%
                  </span>
                )}
              </>
            ) : isError ? (
              <span className="text-sm text-red-400">Failed to load data</span>
            ) : null}
          </div>

          <Button variant="ghost" size="sm" onClick={onClose} className="text-gray-500 hover:text-gray-300">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">

          {/* Period picker */}
          <div className="flex gap-1 p-1 bg-gray-800/60 rounded-lg w-fit">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onPeriodChange(opt.value)}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded-md transition-all',
                  period === opt.value
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Price chart */}
          {isLoading ? (
            <ChartSkeleton height={280} />
          ) : isError ? (
            <div className="flex flex-col items-center justify-center h-[280px] text-center">
              <BarChart2 className="w-10 h-10 text-gray-700 mb-2" />
              <p className="text-sm text-gray-500">Unable to load chart data</p>
              <p className="text-xs text-gray-600 mt-1">The analytics service may be unavailable</p>
            </div>
          ) : data ? (
            <Plot
              data={[
                {
                  x: data.dates,
                  y: data.closes,
                  type: 'scatter',
                  mode: 'lines',
                  line: { color: lineColor, width: 2 },
                  fill: 'tozeroy',
                  fillcolor: fillColor,
                  hovertemplate: '<b>%{x|%b %d, %Y}</b><br>%{y:,.2f}<extra></extra>',
                },
              ]}
              layout={{
                ...DARK_PLOTLY_LAYOUT,
                height: 280,
                margin: { t: 10, r: 10, b: 36, l: 60 },
                yaxis: {
                  ...DARK_PLOTLY_LAYOUT.yaxis,
                  tickformat: ',.2f',
                },
                xaxis: {
                  ...DARK_PLOTLY_LAYOUT.xaxis,
                },
              }}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%' }}
              useResizeHandler
            />
          ) : null}

          {/* Stats grid */}
          {isLoading ? (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="h-3 w-16 bg-gray-800 animate-pulse rounded" />
                  <div className="h-4 w-20 bg-gray-800 animate-pulse rounded" />
                </div>
              ))}
            </div>
          ) : data ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-4 gap-y-5 pt-1 border-t border-gray-800/60">
              <StatItem label="Last Price"  value={data.last_price != null ? fmt(data.last_price) : '—'} />
              <StatItem label="Day High"    value={data.day_high != null ? fmt(data.day_high) : '—'} />
              <StatItem label="Day Low"     value={data.day_low != null ? fmt(data.day_low) : '—'} />
              <StatItem label="52W High"    value={data.year_high != null ? fmt(data.year_high) : '—'} />
              <StatItem label="52W Low"     value={data.year_low != null ? fmt(data.year_low) : '—'} />
              <StatItem label="YTD Change"
                value={data.year_change_pct != null
                  ? `${data.year_change_pct >= 0 ? '+' : ''}${data.year_change_pct.toFixed(2)}%`
                  : '—'}
                muted={data.year_change_pct == null}
              />
              <StatItem label="Market Cap"  value={fmt_mcap(data.market_cap, fmt)} />
              <StatItem label="Avg Vol (3M)" value={fmt_volume(data.avg_volume_3m)} />
              <StatItem label="MA 50"       value={data.ma_50 != null ? fmt(data.ma_50) : '—'} />
              <StatItem label="MA 200"      value={data.ma_200 != null ? fmt(data.ma_200) : '—'} />
            </div>
          ) : null}

        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 py-2.5 border-t border-gray-800 flex items-center justify-between">
          <p className="text-[11px] text-gray-600">
            Press <kbd className="px-1 py-0.5 rounded border border-gray-700 text-gray-500 font-mono text-[10px]">ESC</kbd> to close
          </p>
          {data && (
            <p className="text-[11px] text-gray-600">
              {data.dates.length} trading days · {PERIOD_OPTIONS.find(o => o.value === period)?.label ?? period}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
