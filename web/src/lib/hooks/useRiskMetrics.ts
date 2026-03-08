import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchRiskMetrics, fetchSimulation, fetchBenchmark,
  fetchFrontier, fetchRebalance, fetchCurrentPrices, fetchTickerDetail,
} from '@/lib/api/risk-engine'
import type { HoldingInput } from '@/types'

// Only retry on genuine network blips, never on 4xx validation errors
function smartRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof Error && error.message.includes('Invalid request')) return false
  return failureCount < 1
}

export function useRiskMetrics(holdings: HoldingInput[], period = '1y') {
  return useQuery({
    queryKey: ['risk-metrics', holdings, period],
    queryFn: () => fetchRiskMetrics(holdings, period),
    enabled: holdings.length > 0,
    staleTime: 1000 * 60 * 15,
    retry: smartRetry,
  })
}

export function useSimulation(holdings: HoldingInput[], period = '2y') {
  return useQuery({
    queryKey: ['simulation', holdings, period],
    queryFn: () => fetchSimulation(holdings, period),
    enabled: holdings.length > 0,
    staleTime: 1000 * 60 * 15,
    retry: smartRetry,
  })
}

export function useBenchmark(holdings: HoldingInput[], period = '1y', benchmarkTicker = 'SPY') {
  return useQuery({
    queryKey: ['benchmark', holdings, period, benchmarkTicker],
    queryFn: () => fetchBenchmark(holdings, period, benchmarkTicker),
    enabled: holdings.length > 0,
    staleTime: 1000 * 60 * 15,
    retry: smartRetry,
  })
}

export function useFrontier(holdings: HoldingInput[], period = '1y') {
  return useQuery({
    queryKey: ['frontier', holdings, period],
    queryFn: () => fetchFrontier(holdings, period),
    enabled: holdings.length >= 2,  // need at least 2 assets
    staleTime: 1000 * 60 * 15,
    retry: smartRetry,
  })
}

export function useRebalance(
  holdings: HoldingInput[],
  targetWeights: Record<string, number>,
  portfolioValue: number,
  enabled: boolean,
) {
  return useMutation({
    mutationFn: () => fetchRebalance(holdings, targetWeights, portfolioValue),
    retry: false,
  })
}

export function useCurrentPrices(tickers: string[]) {
  return useQuery({
    queryKey: ['current-prices', tickers],
    queryFn: () => fetchCurrentPrices(tickers),
    enabled: tickers.length > 0,
    staleTime: 1000 * 30,        // 30s — refresh frequently
    refetchInterval: 1000 * 30,  // auto-refresh every 30s (live prices)
    retry: false,
  })
}

// Watchlist hooks
async function fetchWatchlist() {
  const res = await fetch('/api/watchlist', { cache: 'no-store' })
  if (!res.ok) throw new Error('Failed to fetch watchlist')
  return res.json()
}

async function addToWatchlist(ticker: string) {
  const res = await fetch('/api/watchlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticker }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to add to watchlist')
  }
  return res.json()
}

async function removeFromWatchlist(ticker: string) {
  const res = await fetch(`/api/watchlist/${ticker}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to remove from watchlist')
}

export function useWatchlist() {
  return useQuery({ queryKey: ['watchlist'], queryFn: fetchWatchlist })
}

export function useAddToWatchlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: addToWatchlist,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['watchlist'] }),
  })
}

export function useRemoveFromWatchlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: removeFromWatchlist,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['watchlist'] }),
  })
}

export function useTickerDetail(ticker: string | null, period = '6mo') {
  return useQuery({
    queryKey: ['ticker-detail', ticker, period],
    queryFn: () => fetchTickerDetail(ticker!, period),
    enabled: !!ticker,
    staleTime: 1000 * 60 * 2,
    retry: false,
  })
}
