import { NextResponse } from 'next/server'

// Cache exchange rates for 1 hour server-side
let cache: { rates: Record<string, number>; fetchedAt: number } | null = null
const CACHE_TTL = 60 * 60 * 1000 // 1 hour

export async function GET() {
  const now = Date.now()

  // Return cached rates if fresh
  if (cache && now - cache.fetchedAt < CACHE_TTL) {
    return NextResponse.json({ rates: cache.rates, cached: true }, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    })
  }

  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=USD', {
      next: { revalidate: 3600 },
    })
    if (!res.ok) throw new Error('Upstream error')

    const data = await res.json()
    const rates: Record<string, number> = { USD: 1, ...data.rates }

    cache = { rates, fetchedAt: now }

    return NextResponse.json({ rates }, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    })
  } catch {
    // Return stale cache or fallback rates if fetch fails
    const fallback = cache?.rates ?? { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.5, JPY: 149.5, CAD: 1.36, AUD: 1.53, CHF: 0.90, SGD: 1.34, HKD: 7.82, CNY: 7.24, BRL: 4.97 }
    return NextResponse.json({ rates: fallback, cached: true }, { status: 200 })
  }
}
