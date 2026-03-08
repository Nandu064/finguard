# FinGuard — Stock Portfolio Risk Dashboard

A full-stack investment analytics platform that gives retail investors the kind of portfolio risk analysis previously reserved for institutional desks. Users can track holdings across multiple portfolios, visualize risk through Monte Carlo simulations and correlation heatmaps, optimise allocations along the Efficient Frontier, and monitor a live watchlist — all in one place.

**Live demo:** `npm run seed` seeds your account with realistic demo data in seconds.

---

## What it does

| Feature | Description |
|---|---|
| **Portfolio management** | Create multiple portfolios, add/remove holdings, import via CSV |
| **Live prices** | Real-time quotes fetched from Yahoo Finance via the risk engine |
| **Risk metrics** | Sharpe ratio, max drawdown, beta, annualised volatility, VaR (95 %) |
| **Monte Carlo simulation** | 1 000-path 1-year forecast with P10/P50/P90 confidence bands |
| **Efficient Frontier** | Mean-variance optimisation via SciPy — shows the optimal risk/return tradeoff |
| **Correlation heatmap** | Pairwise return correlations across all tickers in a portfolio |
| **Benchmark comparison** | Overlay portfolio returns against SPY, QQQ, DIA, or ARKK |
| **Rebalance panel** | Target-weight rebalancing with buy/sell quantity suggestions |
| **Ticker detail modal** | Per-ticker price chart with period picker, 52-week range, MA50/MA200, market cap |
| **Watchlist** | Add tickers, track live prices, click through to the detail modal |
| **Multi-currency** | 12 currencies with live FX rates — portfolio values displayed in your preferred currency |
| **PDF export** | One-click portfolio snapshot export |
| **SEO + social sharing** | Dynamic OG image, JSON-LD structured data, sitemap, robots.txt |

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Browser                            │
│   Next.js 15  ·  React 19  ·  TailwindCSS  ·  Plotly   │
└──────────────┬──────────────────────────┬───────────────┘
               │  REST  /  GraphQL        │  REST
               ▼                          ▼
┌──────────────────────────┐   ┌──────────────────────────┐
│   Next.js API Routes     │   │   FastAPI Risk Engine    │
│   (Vercel Edge / Node)   │   │   (Render · Python)      │
│                          │   │                          │
│  • Auth  (NextAuth v5)   │   │  • yfinance price fetch  │
│  • Portfolios & Holdings │   │  • Risk metrics (NumPy)  │
│  • Watchlist             │   │  • Monte Carlo (SciPy)   │
│  • GraphQL  (Apollo)     │   │  • Efficient Frontier    │
│  • Rate limiting         │   │  • Ticker detail / OHLC  │
└──────────┬───────────────┘   └──────────────────────────┘
           │  Mongoose ODM
           ▼
┌──────────────────────────┐
│    MongoDB Atlas         │
│  users · portfolios      │
│  holdings · watchlist    │
└──────────────────────────┘
```

### Monorepo layout

```
fintec/
├── web/                    # Next.js application (deployed → Vercel)
│   ├── src/
│   │   ├── app/            # App Router pages + API routes
│   │   │   ├── (auth)/     # Login / register  (route group, no shell)
│   │   │   ├── (dashboard)/# Protected pages   (route group, shared sidebar)
│   │   │   └── api/        # REST + GraphQL endpoints
│   │   ├── components/     # UI components (charts/, portfolio/, watchlist/, ui/)
│   │   ├── contexts/       # CurrencyContext (React Context + live FX)
│   │   ├── lib/
│   │   │   ├── api/        # Typed fetch helpers for risk engine + portfolio REST
│   │   │   ├── apollo/     # GraphQL schema, resolvers, client
│   │   │   ├── db/         # Mongoose models + connection helper
│   │   │   ├── hooks/      # React Query hooks (usePortfolios, useRiskMetrics, …)
│   │   │   └── server/     # Shared server utilities (getAuthUser, apiError, …)
│   │   └── middleware.ts   # Route protection + rate limiting
│   └── scripts/seed.ts     # Idempotent demo-data seed script
└── risk-engine/            # FastAPI microservice (deployed → Render)
    ├── app/
    │   ├── api/v1/         # Route handlers (metrics, monte_carlo, frontier, …)
    │   ├── schemas/        # Pydantic request / response models
    │   └── services/       # Business logic (risk_calculator, monte_carlo, frontier, price_fetcher)
    └── main.py             # FastAPI app + CORS config
```

---

## Engineering decisions

### 1. Python microservice for quantitative finance
All risk computation lives in a dedicated FastAPI service rather than in Next.js API routes.

**Why:** NumPy, SciPy, and pandas are the industry standard for numerical work. Efficient Frontier optimisation (`scipy.optimize.minimize` with SLSQP) and correlated Monte Carlo paths (`np.random.multivariate_normal`) are trivial in Python and would require heavyweight JS libraries with far less ecosystem support. Keeping the math isolated also means the service can be scaled, profiled, or swapped independently of the web layer.

### 2. Dual API strategy — REST for CRUD, GraphQL for analytics reads
The portfolio/holdings/watchlist endpoints use plain REST (simpler, cache-friendly, easier to secure with standard middleware). The analytics dashboard uses GraphQL via Apollo Server so the client can request exactly the fields it needs in a single round-trip — risk metrics, Monte Carlo paths, and benchmark data in one query instead of three.

**Trade-off acknowledged:** Two API paradigms add cognitive overhead. The decision was deliberate: REST is the right default for mutations and simple reads; GraphQL shines when you have a read-heavy, shape-varying payload like an analytics dashboard.

GraphQL introspection is **disabled in production** to avoid leaking the schema:
```typescript
const introspection = process.env.NODE_ENV !== 'production' ||
  process.env.GRAPHQL_INTROSPECTION === 'true'
```

### 3. NextAuth v5 with JWT strategy
Sessions are stored in signed JWTs (no database session table). The user's MongoDB `_id` is embedded in the token via a custom `jwt` callback:
```typescript
jwt({ token, user }) {
  if (user) token.id = user.id
  return token
},
session({ session, token }) {
  if (token.id) session.user.id = token.id as string
  return session
},
```
**Why JWT over database sessions:** Vercel Edge functions are stateless — there is no persistent server to look up a session table. JWTs eliminate that round-trip entirely, making every authenticated request self-contained.

### 4. Shared server-side API utility layer
All six API routes import from a single `src/lib/server/api.ts` instead of repeating auth and error boilerplate:
```typescript
export async function getAuthUser(): Promise<AuthUser | null>
export function apiError(message: string, status?: number): NextResponse
export function validationError(err: ZodError): NextResponse
export function serverError(err: unknown, context: string): NextResponse
```
`serverError` logs verbosely in development and only the error message in production — deliberate to avoid leaking stack traces or internal details to logs that might be aggregated externally.

### 5. React Query for all server state
`usePortfolios`, `useHoldings`, `useRiskMetrics`, `useMonteCarloSimulation`, `useTickerDetail` — every data fetch is a React Query hook. This gives background refetch on window focus, stale-while-revalidate, and per-hook cache keys for free, without any global state management library.

### 6. Rate limiting in Next.js middleware
A sliding-window rate limiter runs in `middleware.ts` before any route handler. It uses an in-memory store (appropriate for a single Vercel instance; can be swapped to Redis for multi-region). The middleware file is the only place this logic lives — no per-route duplication.

### 7. Multi-currency via React Context + live FX
A single `CurrencyContext` wraps the app. It fetches live exchange rates from the `/api/exchange-rates` endpoint (which calls an open FX API) and exposes a `fmt(value)` formatter. Every component that shows a monetary value calls `fmt()` — no currency logic is scattered across individual components.

### 8. Mongoose ObjectId consistency
All `userId` and `portfolioId` foreign-key fields use `Schema.Types.ObjectId` (not `String`). This ensures Mongoose's query auto-casting works correctly, prevents silent mismatches between stored strings and ObjectId comparisons, and future-proofs for `populate()` calls.

---

## Tech stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend framework | Next.js 15 (App Router) | File-based routing, RSC, edge-ready |
| UI | React 19 + TailwindCSS v4 | Utility-first, no design-system lock-in |
| Charts | Plotly.js via react-plotly.js | Best-in-class financial charting; WebGL for large datasets |
| Icons | Lucide React | Consistent, tree-shakeable SVG icon set |
| Server state | TanStack React Query | Caching, background refetch, optimistic updates |
| Forms | React Hook Form + Zod | Schema-validated, performant, uncontrolled forms |
| Auth | NextAuth v5 | JWT sessions, credentials provider, CSRF protection |
| GraphQL | Apollo Server + Client | Schema-first, typed resolvers |
| Database | MongoDB via Mongoose | Schema-flexible, Atlas-hosted, ODM type safety |
| Password hashing | bcryptjs | Pure-JS, Vercel Edge-safe |
| Risk engine | FastAPI + Uvicorn | Async Python HTTP, auto OpenAPI docs |
| Numerics | NumPy + SciPy + pandas | Standard scientific computing stack |
| Market data | yfinance | Yahoo Finance wrapper — no API key required |
| Deployment — web | Vercel | Zero-config Next.js, edge network |
| Deployment — engine | Render | Always-on Python, free tier for demos |
| Database hosting | MongoDB Atlas | Serverless-friendly, free M0 tier |

---

## Local development

### Prerequisites
- Node.js ≥ 20
- Python ≥ 3.11
- MongoDB Atlas URI (or local `mongod`)

### 1. Clone and set up environment variables

```bash
git clone https://github.com/your-username/finguard.git
cd finguard

# Web
cp web/.env.example web/.env.local
# Fill in: MONGODB_URI, NEXTAUTH_SECRET, RISK_ENGINE_URL

# Risk engine
cp risk-engine/.env.example risk-engine/.env
# Fill in: ALLOWED_ORIGINS (default: http://localhost:3000)
```

### 2. Start the risk engine

```bash
cd risk-engine
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
# Runs on http://localhost:8000
```

### 3. Start the web app

```bash
cd web
npm install
npm run dev
# Runs on http://localhost:3000
```

### 4. Seed demo data

```bash
cd web

# Register an account at http://localhost:3000/register first, then:
npm run seed                          # seeds your account automatically
npm run seed -- your@email.com        # seeds a specific account
```

This creates:
- **Tech Giants** (default): AAPL · MSFT · GOOGL · NVDA · META · AMZN
- **Dividend Income**: JNJ · KO · PG · VZ · JPM · WMT · NEE
- **Watchlist**: TSLA · SPY · QQQ · AMD · NFLX · PLTR · BRK-B

The seed is fully idempotent — safe to run multiple times.

---

## Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the full step-by-step guide.

**TL;DR — single monorepo, two services:**

| Service | Platform | Root directory |
|---|---|---|
| Next.js web app | Vercel | `web/` |
| FastAPI risk engine | Render | `risk-engine/` |
| Database | MongoDB Atlas | — |

Both Vercel and Render let you set a root directory on import, so one repo drives two independent deployments.

---

## Security notes

- Passwords hashed with bcrypt (cost factor 12)
- JWTs signed with `NEXTAUTH_SECRET` (rotate on breach)
- GraphQL introspection disabled in production
- Rate limiting on all API routes
- No sensitive data in error responses — `serverError()` logs internally, returns a generic message to the client
- All DB `userId` fields are ObjectIds — prevents accidental cross-user data leaks from string comparison mismatches

---

## Project status

This project was built as a portfolio piece demonstrating full-stack engineering across the TypeScript and Python ecosystems, with a focus on realistic financial tooling, production-grade patterns, and clean architectural separation. It is not intended as financial advice.
