import type { Portfolio, Holding } from '@/types'

export async function fetchPortfolios(): Promise<Portfolio[]> {
  const res = await fetch('/api/portfolios', { cache: 'no-store' })
  if (!res.ok) throw new Error('Failed to fetch portfolios')
  return res.json()
}

export async function createPortfolio(data: {
  name: string
  description?: string
  currency?: string
}): Promise<Portfolio> {
  const res = await fetch('/api/portfolios', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to create portfolio')
  }
  return res.json()
}

export async function fetchHoldings(portfolioId: string): Promise<Holding[]> {
  const res = await fetch(`/api/portfolios/${portfolioId}/holdings`, { cache: 'no-store' })
  if (!res.ok) throw new Error('Failed to fetch holdings')
  return res.json()
}

export async function addHolding(
  portfolioId: string,
  data: { ticker: string; shares: number; averageCostBasis?: number; notes?: string }
): Promise<Holding> {
  const res = await fetch(`/api/portfolios/${portfolioId}/holdings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to add holding')
  }
  return res.json()
}

export async function removeHolding(portfolioId: string, ticker: string): Promise<void> {
  const res = await fetch(`/api/portfolios/${portfolioId}/holdings/${ticker}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to remove holding')
}
