import { auth } from '@/lib/auth/config'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// In-memory sliding window rate limiter
// Resets on server restart; for production scale use Upstash Redis
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

const ROUTE_LIMITS: Array<{ prefix: string; max: number; windowMs: number }> = [
  { prefix: '/api/auth/register', max: 5,  windowMs: 60_000 },
  { prefix: '/api/auth/signin',   max: 10, windowMs: 60_000 },
  { prefix: '/api/portfolios',    max: 30, windowMs: 60_000 },
  { prefix: '/api/watchlist',     max: 30, windowMs: 60_000 },
]
const DEFAULT_LIMIT = { max: 60, windowMs: 60_000 }

function getIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'
  )
}

function rateLimit(req: NextRequest): NextResponse | null {
  const { pathname } = req.nextUrl
  if (!pathname.startsWith('/api/')) return null

  const ip = getIp(req)
  const route = ROUTE_LIMITS.find((r) => pathname.startsWith(r.prefix))
  const { max, windowMs } = route ?? DEFAULT_LIMIT
  const bucketKey = `${ip}:${route?.prefix ?? pathname.split('/').slice(0, 3).join('/')}`

  const now = Date.now()
  const entry = rateLimitMap.get(bucketKey)
  let count = 1
  let resetAt = now + windowMs

  if (entry && now < entry.resetAt) {
    count = entry.count + 1
    resetAt = entry.resetAt
  }

  rateLimitMap.set(bucketKey, { count, resetAt })

  const headers = {
    'X-RateLimit-Limit': String(max),
    'X-RateLimit-Remaining': String(Math.max(0, max - count)),
    'X-RateLimit-Reset': String(Math.ceil(resetAt / 1000)),
  }

  if (count > max) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down.' },
      { status: 429, headers: { ...headers, 'Retry-After': String(Math.ceil((resetAt - now) / 1000)) } }
    )
  }

  return null
}

export default auth((req) => {
  // Rate limiting first
  const rateLimitResponse = rateLimit(req)
  if (rateLimitResponse) return rateLimitResponse

  const isLoggedIn = !!req.auth
  const { pathname } = req.nextUrl

  // Protect these routes — redirect unauthenticated users to login
  const protectedPaths = ['/dashboard', '/portfolio', '/risk', '/settings', '/watchlist']
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p))

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }

  // Redirect logged-in users away from auth pages
  if (isLoggedIn && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/dashboard', req.nextUrl))
  }

  // Always explicitly continue — prevents NextAuth from defaulting to signIn redirect
  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
}
