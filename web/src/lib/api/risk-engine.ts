import type {
  RiskMetrics, SimulationResult, BenchmarkResult,
  FrontierResult, RebalanceResult, CurrentPrice, HoldingInput, TickerDetail,
} from '@/types'

const BASE_URL = process.env.NEXT_PUBLIC_RISK_ENGINE_URL || 'http://localhost:8000'

async function handleResponse<T>(res: Response, label: string): Promise<T> {
  if (res.ok) return res.json()

  let detail = ''
  try {
    const body = await res.json()
    if (typeof body?.detail === 'string') {
      detail = body.detail
    } else if (Array.isArray(body?.detail)) {
      detail = body.detail.map((e: { msg?: string }) => e.msg).filter(Boolean).join(', ')
    }
  } catch { /* non-JSON body */ }

  if (res.status === 422) throw new Error(detail || `Invalid request to ${label}`)
  if (res.status >= 500) throw new Error('Analytics service error — please try again shortly')
  throw new Error(detail || `Failed to load ${label}`)
}

function post<T>(path: string, body: unknown, label: string): Promise<T> {
  return fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then((r) => handleResponse<T>(r, label))
}

export const fetchRiskMetrics = (holdings: HoldingInput[], period = '1y') =>
  post<RiskMetrics>('/api/v1/metrics', { holdings, period }, 'risk metrics')

export const fetchSimulation = (holdings: HoldingInput[], period = '2y') =>
  post<SimulationResult>('/api/v1/simulate',
    { holdings, period, n_simulations: 1000, simulation_days: 252 }, 'simulation')

export const fetchBenchmark = (holdings: HoldingInput[], period = '1y', benchmarkTicker = 'SPY') =>
  post<BenchmarkResult>('/api/v1/benchmark',
    { holdings, period, benchmark_ticker: benchmarkTicker }, 'benchmark')

export const fetchFrontier = (holdings: HoldingInput[], period = '1y') =>
  post<FrontierResult>('/api/v1/frontier', { holdings, period, n_points: 40 }, 'efficient frontier')

export const fetchRebalance = (
  holdings: HoldingInput[],
  targetWeights: Record<string, number>,
  portfolioValue: number,
) =>
  post<RebalanceResult>('/api/v1/rebalance',
    { holdings, target_weights: targetWeights, portfolio_value: portfolioValue }, 'rebalance')

export const fetchCurrentPrices = (tickers: string[]) =>
  post<CurrentPrice[]>('/api/v1/current-prices', { tickers }, 'current prices')

function get<T>(path: string, label: string): Promise<T> {
  return fetch(`${BASE_URL}${path}`)
    .then((r) => handleResponse<T>(r, label))
}

export const fetchTickerDetail = (ticker: string, period = '6mo') =>
  get<TickerDetail>(`/api/v1/ticker/${ticker}?period=${period}`, `${ticker} detail`)
