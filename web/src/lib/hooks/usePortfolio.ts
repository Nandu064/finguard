import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchPortfolios,
  fetchHoldings,
  addHolding,
  removeHolding,
  createPortfolio,
} from '@/lib/api/portfolio'

export function usePortfolios() {
  return useQuery({
    queryKey: ['portfolios'],
    queryFn: fetchPortfolios,
  })
}

export function useHoldings(portfolioId: string | null) {
  return useQuery({
    queryKey: ['holdings', portfolioId],
    queryFn: () => fetchHoldings(portfolioId!),
    enabled: !!portfolioId,
  })
}

export function useAddHolding(portfolioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { ticker: string; shares: number; averageCostBasis?: number }) =>
      addHolding(portfolioId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['holdings', portfolioId] })
      qc.invalidateQueries({ queryKey: ['risk-metrics'] })
      qc.invalidateQueries({ queryKey: ['simulation'] })
    },
  })
}

export function useRemoveHolding(portfolioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (ticker: string) => removeHolding(portfolioId, ticker),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['holdings', portfolioId] })
      qc.invalidateQueries({ queryKey: ['risk-metrics'] })
      qc.invalidateQueries({ queryKey: ['simulation'] })
    },
  })
}

export function useCreatePortfolio() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createPortfolio,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['portfolios'] }),
  })
}
