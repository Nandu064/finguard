import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth/config'
import Link from 'next/link'
import {
  TrendingUp, ShieldCheck, BarChart3, Zap, GitMerge, LineChart,
  ArrowRight, RefreshCw, Globe, FileDown, Eye, ChevronRight,
  Activity, Target, PieChart,
} from 'lucide-react'
import type { Metadata } from 'next'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://finguard.app'

export const metadata: Metadata = {
  title: 'FinGuard — Free Portfolio Risk Analytics Dashboard',
  description:
    'Institutional-grade stock portfolio risk analytics: Sharpe ratio, VaR 95%, Monte Carlo simulation, efficient frontier, drawdown analysis, multi-currency support and benchmark comparison. Free forever.',
  alternates: { canonical: APP_URL },
}

export default async function Home() {
  const session = await auth()
  if (session) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 overflow-x-hidden">
      {/* ── NAV ────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-gray-800/80 bg-gray-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-900/40">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-white tracking-tight">FinGuard</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-gray-400">
            <a href="#features" className="hover:text-gray-100 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-gray-100 transition-colors">How it works</a>
            <a href="#faq" className="hover:text-gray-100 transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="text-sm text-gray-400 hover:text-gray-100 transition-colors px-4 py-2 rounded-lg hover:bg-gray-800">
              Sign in
            </Link>
            <Link href="/register" className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-lg transition-colors shadow-lg shadow-indigo-900/40">
              Get started free
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO ───────────────────────────────── */}
      <section className="relative overflow-hidden pt-24 pb-20">
        {/* ambient glow */}
        <div className="pointer-events-none absolute inset-0 flex items-start justify-center">
          <div className="w-[900px] h-[500px] rounded-full bg-indigo-600/10 blur-[120px] -translate-y-1/3" />
        </div>
        <div className="pointer-events-none absolute top-40 left-1/4 w-64 h-64 rounded-full bg-violet-600/8 blur-[80px]" />
        <div className="pointer-events-none absolute top-20 right-1/4 w-48 h-48 rounded-full bg-indigo-400/6 blur-[60px]" />

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 text-xs font-medium px-4 py-2 rounded-full mb-8">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-400" />
            </span>
            Live market data · Institutional-grade analytics · No credit card required
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight mb-6">
            Institutional-grade{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-300 bg-clip-text text-transparent">
              risk analytics
            </span>
            <br />
            for every investor
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Add your holdings and instantly get Sharpe ratio, VaR, Monte Carlo simulation,
            efficient frontier, drawdown analysis, and benchmark comparison —
            in your local currency. <strong className="text-gray-300">Free, forever.</strong>
          </p>

          {/* CTAs */}
          <div className="flex items-center justify-center gap-4 flex-wrap mb-12">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-indigo-900/40 hover:shadow-indigo-900/60"
            >
              Analyze your portfolio free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-gray-100 font-medium px-8 py-3.5 rounded-xl text-sm transition-all hover:bg-gray-800/50"
            >
              Sign in
            </Link>
          </div>

          {/* Social proof */}
          <p className="text-xs text-gray-600">
            Trusted by investors in 12+ countries · Supports 12 currencies · Open-source risk engine
          </p>
        </div>
      </section>

      {/* ── STATS BAR ──────────────────────────── */}
      <section className="py-10 border-y border-gray-800/60">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-bold text-white mb-1">{s.value}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────── */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-4">
            <div className="w-5 h-px bg-indigo-600" />
            Everything you need
            <div className="w-5 h-px bg-indigo-600" />
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            Professional analytics, zero cost
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Built with the same quantitative methods used by hedge funds —
            now available to every individual investor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="group relative bg-gray-900/60 border border-gray-800 rounded-2xl p-6 hover:border-indigo-800/60 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {/* subtle gradient on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-11 h-11 bg-indigo-600/12 border border-indigo-600/20 rounded-xl flex items-center justify-center mb-4 group-hover:border-indigo-500/40 transition-colors">
                  <f.icon className="w-5 h-5 text-indigo-400" />
                </div>
                <h3 className="font-semibold text-gray-100 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.description}</p>
                {f.badge && (
                  <span className="inline-flex items-center gap-1 mt-3 text-[10px] font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-600/10 border border-indigo-600/20 px-2 py-0.5 rounded-full">
                    {f.badge}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────────── */}
      <section id="how-it-works" className="py-24 bg-gray-900/40 border-y border-gray-800/60">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-4">
              <div className="w-5 h-px bg-indigo-600" />
              How it works
              <div className="w-5 h-px bg-indigo-600" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-4">Up and running in 60 seconds</h2>
            <p className="text-gray-400">No configuration, no API keys, no complexity.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* connector lines */}
            <div className="hidden md:block absolute top-8 left-1/3 right-1/3 h-px bg-gradient-to-r from-transparent via-indigo-600/30 to-transparent" />

            {STEPS.map((step, i) => (
              <div key={step.title} className="relative text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl border border-indigo-600/30 bg-indigo-600/10 mb-5">
                  <step.icon className="w-7 h-7 text-indigo-400" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-100 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CURRENCY HIGHLIGHT ─────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="rounded-3xl border border-gray-800 bg-gradient-to-br from-gray-900 to-gray-900/50 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Left */}
            <div className="p-10 lg:p-14">
              <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-widest mb-6">
                <Globe className="w-3.5 h-3.5" />
                Multi-Currency Support
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">
                Analyze in your<br />
                <span className="text-emerald-400">local currency</span>
              </h2>
              <p className="text-gray-400 leading-relaxed mb-8">
                All values auto-convert using live exchange rates, updated hourly.
                Switch between currencies instantly — no recalculation needed.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-600/30 text-emerald-400 font-medium px-5 py-2.5 rounded-xl text-sm transition-all"
              >
                Get started <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            {/* Right — currency grid */}
            <div className="p-10 lg:p-14 flex items-center">
              <div className="w-full grid grid-cols-3 gap-3">
                {CURRENCY_PREVIEW.map((c) => (
                  <div
                    key={c.code}
                    className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-3 text-center hover:border-emerald-600/30 transition-colors"
                  >
                    <div className="text-xl mb-1">{c.flag}</div>
                    <div className="text-xs font-bold text-gray-200">{c.code}</div>
                    <div className="text-xs text-emerald-400 font-mono">{c.example}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────── */}
      <section id="faq" className="py-24 bg-gray-900/40 border-y border-gray-800/60">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-white mb-4">Frequently asked questions</h2>
            <p className="text-gray-400">Everything you need to know about FinGuard.</p>
          </div>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group bg-gray-900 border border-gray-800 rounded-xl overflow-hidden"
              >
                <summary className="flex items-center justify-between px-6 py-4 cursor-pointer list-none text-gray-200 font-medium hover:text-white transition-colors">
                  {faq.q}
                  <ChevronRight className="w-4 h-4 text-gray-500 group-open:rotate-90 transition-transform shrink-0" />
                </summary>
                <div className="px-6 pb-5 pt-1 text-sm text-gray-400 leading-relaxed border-t border-gray-800">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────── */}
      <section className="py-28 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-[600px] h-[300px] rounded-full bg-indigo-600/10 blur-[80px]" />
        </div>
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6 leading-tight">
            Start analyzing your portfolio
            <br />
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              in under 60 seconds
            </span>
          </h2>
          <p className="text-gray-400 mb-10 text-lg">
            Free forever. No credit card. No limits on portfolios or holdings.
          </p>
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-10 py-4 rounded-2xl text-base transition-all shadow-xl shadow-indigo-900/40 hover:shadow-indigo-900/60"
          >
            Create free account
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <p className="text-xs text-gray-600 mt-5">
            Open-source risk engine · Data privacy guaranteed · No ads, ever
          </p>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────── */}
      <footer className="border-t border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            <div className="md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex items-center justify-center w-7 h-7 bg-indigo-600 rounded-lg">
                  <TrendingUp className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-white">FinGuard</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed max-w-48">
                Institutional-grade portfolio risk analytics for individual investors.
              </p>
            </div>
            {FOOTER_LINKS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-wider mb-4">{col.heading}</h3>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-600">
              © {new Date().getFullYear()} FinGuard. For educational purposes only.
            </p>
            <p className="text-xs text-gray-700">
              Not financial advice. Past performance is not indicative of future results.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ── DATA ─────────────────────────────────────────── */

const STATS = [
  { value: '10+', label: 'Risk Metrics' },
  { value: '1K',  label: 'Monte Carlo Paths' },
  { value: '12',  label: 'Currencies' },
  { value: '100%', label: 'Free Forever' },
]

const FEATURES = [
  {
    icon: BarChart3,
    title: 'Risk Metrics Suite',
    description: 'Sharpe, Sortino, and Calmar ratios. Annualized return and volatility. Max drawdown. VaR 95% and CVaR 95%.',
    badge: null,
  },
  {
    icon: Activity,
    title: 'Monte Carlo Simulation',
    description: '1,000-path simulation of your portfolio over the next year, visualized as percentile bands (p5–p95).',
    badge: null,
  },
  {
    icon: GitMerge,
    title: 'Correlation Heatmap',
    description: 'See how your holdings move together. Identify over-concentration and diversification gaps instantly.',
    badge: null,
  },
  {
    icon: Target,
    title: 'Efficient Frontier',
    description: 'Markowitz mean-variance optimization. Visualize the risk-return tradeoff and find your optimal allocation.',
    badge: 'New',
  },
  {
    icon: ShieldCheck,
    title: 'Risk Score',
    description: 'A single 0–100 composite risk score built from volatility, drawdown, and Sharpe ratio for a quick read.',
    badge: null,
  },
  {
    icon: LineChart,
    title: 'Benchmark Comparison',
    description: 'Compare your portfolio against SPY, QQQ, IWM, DIA or VTI. Alpha, Beta, tracking error computed.',
    badge: null,
  },
  {
    icon: RefreshCw,
    title: 'Portfolio Rebalancer',
    description: 'Set target weights and get exact buy/sell suggestions in shares and dollar amounts.',
    badge: 'New',
  },
  {
    icon: Eye,
    title: 'Watchlist',
    description: 'Track any stock with live price, daily change, and 52-week range bar. Auto-refreshes every 30 seconds.',
    badge: null,
  },
  {
    icon: Globe,
    title: 'Multi-Currency',
    description: 'Display all values in USD, EUR, GBP, INR, JPY, or 8 other currencies using live exchange rates.',
    badge: 'New',
  },
  {
    icon: PieChart,
    title: 'Sector Allocation',
    description: 'Visualize your portfolio exposure by sector using live market values. Spot concentration risk at a glance.',
    badge: null,
  },
  {
    icon: FileDown,
    title: 'PDF Reports',
    description: 'Export a full risk report — metrics, holdings, and sector allocation — as a print-ready PDF.',
    badge: null,
  },
  {
    icon: Zap,
    title: 'CSV Import',
    description: 'Bulk import your holdings from a CSV file with ticker, shares, and optional cost basis columns.',
    badge: null,
  },
]

const STEPS = [
  {
    icon: Zap,
    title: 'Create an account',
    description: 'Sign up for free in seconds. No credit card, no email verification needed.',
  },
  {
    icon: PieChart,
    title: 'Add your holdings',
    description: 'Enter tickers and share counts manually, or bulk-import from a CSV file.',
  },
  {
    icon: BarChart3,
    title: 'Get instant analytics',
    description: 'Your full risk profile — metrics, charts, and Monte Carlo — appears immediately.',
  },
]

const CURRENCY_PREVIEW = [
  { code: 'USD', flag: '🇺🇸', example: '$1,234.56' },
  { code: 'EUR', flag: '🇪🇺', example: '€1.138,75' },
  { code: 'GBP', flag: '🇬🇧', example: '£976.30' },
  { code: 'INR', flag: '🇮🇳', example: '₹1,02,815' },
  { code: 'JPY', flag: '🇯🇵', example: '¥184,218' },
  { code: 'SGD', flag: '🇸🇬', example: 'S$1,651' },
  { code: 'CAD', flag: '🇨🇦', example: 'C$1,678' },
  { code: 'AUD', flag: '🇦🇺', example: 'A$1,889' },
  { code: 'CHF', flag: '🇨🇭', example: 'Fr 1,112' },
]

const FAQS = [
  {
    q: 'Is FinGuard really free?',
    a: 'Yes, 100% free with no hidden limits. You can create unlimited portfolios, track unlimited holdings, and access all features — Efficient Frontier, Monte Carlo, PDF export — at no cost.',
  },
  {
    q: 'Where does the market data come from?',
    a: 'Historical price data is sourced from Yahoo Finance. Live current prices are refreshed every 30 seconds. Exchange rates are fetched hourly from a public data provider.',
  },
  {
    q: 'Is my portfolio data private?',
    a: 'Your holding data is stored securely in our database, encrypted and accessible only to your account. We never sell or share your data. You can delete your portfolio at any time.',
  },
  {
    q: 'What risk metrics does FinGuard calculate?',
    a: 'Sharpe ratio, Sortino ratio, Calmar ratio, annualized return & volatility, max drawdown, VaR 95%, CVaR 95%, Beta, Alpha, correlation matrix, risk score (0–100), and efficient frontier points.',
  },
  {
    q: 'Can I import my holdings from my broker?',
    a: 'Yes — use the CSV import feature to upload a file with columns for ticker, shares, and optional average cost basis. Most brokers support exporting to CSV.',
  },
  {
    q: 'What currencies are supported?',
    a: 'USD, EUR, GBP, INR, JPY, CAD, AUD, CHF, SGD, HKD, CNY, and BRL. Exchange rates refresh hourly. All calculations use USD internally.',
  },
]

const FOOTER_LINKS = [
  {
    heading: 'Product',
    links: [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Portfolio', href: '/portfolio' },
      { label: 'Risk Analysis', href: '/risk' },
      { label: 'Watchlist', href: '/watchlist' },
    ],
  },
  {
    heading: 'Account',
    links: [
      { label: 'Sign up free', href: '/register' },
      { label: 'Sign in', href: '/login' },
      { label: 'Settings', href: '/settings' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Not financial advice', href: '#' },
      { label: 'Educational use only', href: '#' },
    ],
  },
]
