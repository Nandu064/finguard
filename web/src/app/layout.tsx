import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/layout/Providers'
import { JsonLd } from '@/components/seo/JsonLd'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://finguard.app'

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'FinGuard — Free Stock Portfolio Risk Analytics Dashboard',
    template: '%s | FinGuard',
  },
  description:
    'FinGuard gives you institutional-grade portfolio risk analytics — Sharpe ratio, VaR 95%, Monte Carlo simulation, efficient frontier, drawdown analysis, and benchmark comparison. Free, no credit card required. Supports 12 currencies.',
  keywords: [
    'portfolio risk dashboard',
    'stock portfolio analyzer',
    'monte carlo simulation portfolio',
    'sharpe ratio calculator',
    'value at risk calculator',
    'portfolio analytics free',
    'investment risk management tool',
    'efficient frontier calculator',
    'portfolio rebalancing tool',
    'stock watchlist tracker',
    'multi currency portfolio tracker',
    'VaR CVaR calculator',
    'portfolio drawdown analysis',
    'benchmark comparison portfolio',
  ],
  authors: [{ name: 'FinGuard' }],
  creator: 'FinGuard',
  publisher: 'FinGuard',
  applicationName: 'FinGuard',
  referrer: 'origin-when-cross-origin',
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: APP_URL,
    siteName: 'FinGuard',
    title: 'FinGuard — Free Portfolio Risk Analytics Dashboard',
    description:
      'Institutional-grade portfolio risk analytics: Monte Carlo simulation, Sharpe ratio, VaR, efficient frontier, multi-currency and benchmark comparison. Free forever.',
    // og:image served dynamically by src/app/opengraph-image.tsx
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FinGuard — Free Portfolio Risk Analytics',
    description:
      'Sharpe ratio, VaR, Monte Carlo, efficient frontier & more. Free portfolio risk analytics in 12 currencies.',
    creator: '@finguardapp',
    // twitter:image served dynamically by src/app/opengraph-image.tsx
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // favicon/icon served from src/app/icon.svg (Next.js App Router special file)
  manifest: '/site.webmanifest',
}

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'FinGuard',
  url: APP_URL,
  logo: `${APP_URL}/icon.svg`,
  description: 'Free institutional-grade stock portfolio risk analytics platform.',
}

const webAppSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'FinGuard',
  url: APP_URL,
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web Browser',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'Sharpe ratio, Sortino ratio, Calmar ratio',
    'Value at Risk (VaR 95%) and CVaR',
    'Monte Carlo simulation (1,000 paths)',
    'Markowitz efficient frontier',
    'Correlation heatmap',
    'Max drawdown analysis',
    'Benchmark comparison (SPY, QQQ, IWM)',
    'Portfolio rebalancing suggestions',
    'Multi-currency support (12 currencies)',
    'PDF risk report export',
    'Stock watchlist with live prices',
    'CSV holdings import',
  ],
  screenshot: `${APP_URL}/opengraph-image`,
  creator: {
    '@type': 'Organization',
    name: 'FinGuard',
    url: APP_URL,
  },
}

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is FinGuard free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, FinGuard is 100% free with no hidden limits. Unlimited portfolios, unlimited holdings, all features included.',
      },
    },
    {
      '@type': 'Question',
      name: 'What risk metrics does FinGuard calculate?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Sharpe ratio, Sortino ratio, Calmar ratio, annualized return and volatility, max drawdown, VaR 95%, CVaR 95%, Beta, Alpha, correlation matrix, and a composite risk score.',
      },
    },
    {
      '@type': 'Question',
      name: 'What currencies does FinGuard support?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'USD, EUR, GBP, INR, JPY, CAD, AUD, CHF, SGD, HKD, CNY, and BRL. Exchange rates refresh hourly.',
      },
    },
    {
      '@type': 'Question',
      name: 'Where does market data come from?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Historical price data is sourced from Yahoo Finance. Exchange rates are refreshed hourly from a public financial data provider.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does Monte Carlo simulation work?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'FinGuard runs 1,000 simulation paths for your portfolio over the next year using historical covariance. Results shown as percentile bands p5 through p95.',
      },
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <JsonLd data={organizationSchema} />
        <JsonLd data={webAppSchema} />
        <JsonLd data={faqSchema} />
        <meta name="theme-color" content="#030712" />
      </head>
      <body className={`${geist.variable} antialiased bg-gray-950 text-gray-100`} suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
