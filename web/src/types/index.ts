export interface Portfolio {
  _id: string
  name: string
  description?: string
  currency: 'USD' | 'EUR' | 'GBP'
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export interface Holding {
  _id: string
  portfolioId: string
  ticker: string
  shares: number
  averageCostBasis?: number
  notes?: string
  addedAt: string
}

export interface HoldingInput {
  ticker: string
  shares: number
}

export interface WatchlistItem {
  _id: string
  ticker: string
  addedAt: string
}

// Risk Engine types
export interface RiskMetrics {
  total_return_pct: number
  annualized_return_pct: number
  annualized_volatility_pct: number
  max_drawdown_pct: number
  sharpe_ratio: number
  sortino_ratio: number
  calmar_ratio: number
  var_95_pct: number
  cvar_95_pct: number
  sector_allocation: Record<string, number>
  correlation_matrix: {
    tickers: string[]
    matrix: number[][]
  }
  risk_score: number
  portfolio_values: Array<{ date: string; value: number }>
}

export interface SimulationResult {
  initial_value: number
  simulation_paths: Array<{
    day: number
    p5: number
    p25: number
    p50: number
    p75: number
    p95: number
  }>
  final_value_stats: {
    p5: number
    p25: number
    p50: number
    p75: number
    p95: number
    mean: number
    std: number
  }
  probability_of_loss: number
  expected_annual_return: number
}

export interface BenchmarkResult {
  portfolio_series: Array<{ date: string; value: number }>
  benchmark_series: Array<{ date: string; value: number }>
  portfolio_total_return_pct: number
  benchmark_total_return_pct: number
  alpha: number
  beta: number
  tracking_error: number
  information_ratio: number
}

export interface FrontierPoint {
  volatility: number
  expected_return: number
  sharpe: number
  weights: Record<string, number>
}

export interface FrontierResult {
  points: FrontierPoint[]
  min_variance_idx: number
  max_sharpe_idx: number
  current_point: FrontierPoint
}

export interface RebalanceSuggestion {
  ticker: string
  current_price: number
  current_shares: number
  current_value: number
  current_weight_pct: number
  target_weight_pct: number
  target_value: number
  target_shares: number
  shares_delta: number
  trade_value: number
}

export interface RebalanceResult {
  total_value: number
  suggestions: RebalanceSuggestion[]
}

export interface CurrentPrice {
  ticker: string
  price: number | null
  change_pct: number | null
  high_52w: number | null
  low_52w: number | null
}

export interface TickerDetail {
  ticker: string
  dates: string[]
  closes: number[]
  opens: number[]
  highs: number[]
  lows: number[]
  volumes: number[]
  last_price: number | null
  change_pct: number | null
  day_high: number | null
  day_low: number | null
  year_high: number | null
  year_low: number | null
  year_change_pct: number | null
  market_cap: number | null
  avg_volume_3m: number | null
  ma_50: number | null
  ma_200: number | null
}
