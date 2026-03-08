import { MetricCard } from './MetricCard'
import type { RiskMetrics } from '@/types'
import { formatPercent, formatRatio } from '@/lib/utils/format'

interface MetricsGridProps {
  metrics: RiskMetrics
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
      <MetricCard
        label="Risk Score"
        value={`${metrics.risk_score}/100`}
        description="Composite risk score (0 = safest, 100 = riskiest). Weighted: volatility 40%, drawdown 35%, Sharpe 25%."
        trend={metrics.risk_score > 66 ? 'down' : metrics.risk_score > 33 ? 'neutral' : 'up'}
      />
      <MetricCard
        label="Total Return"
        value={formatPercent(metrics.total_return_pct)}
        description="Total portfolio return over the selected period."
        trend={metrics.total_return_pct >= 0 ? 'up' : 'down'}
      />
      <MetricCard
        label="Annualized Return"
        value={formatPercent(metrics.annualized_return_pct)}
        description="Annualized portfolio return (CAGR-equivalent)."
        trend={metrics.annualized_return_pct >= 0 ? 'up' : 'down'}
      />
      <MetricCard
        label="Volatility"
        value={formatPercent(metrics.annualized_volatility_pct)}
        description="Annualized standard deviation of daily returns."
        trend="neutral"
      />
      <MetricCard
        label="Sharpe Ratio"
        value={formatRatio(metrics.sharpe_ratio)}
        description="Risk-adjusted return (return above risk-free rate per unit of volatility). >1 is good, >2 is excellent."
        trend={metrics.sharpe_ratio >= 1 ? 'up' : metrics.sharpe_ratio >= 0 ? 'neutral' : 'down'}
      />
      <MetricCard
        label="Sortino Ratio"
        value={formatRatio(metrics.sortino_ratio)}
        description="Like Sharpe but only penalizes downside volatility."
        trend={metrics.sortino_ratio >= 1 ? 'up' : 'neutral'}
      />
      <MetricCard
        label="Max Drawdown"
        value={formatPercent(metrics.max_drawdown_pct)}
        description="Largest peak-to-trough decline in portfolio value."
        trend="down"
      />
      <MetricCard
        label="VaR (95%)"
        value={formatPercent(metrics.var_95_pct)}
        description="Value at Risk: worst expected daily loss 95% of the time."
        trend="down"
      />
    </div>
  )
}
