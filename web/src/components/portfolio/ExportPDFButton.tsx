'use client'

import { FileDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { RiskMetrics, Holding } from '@/types'
import { useCurrency } from '@/contexts/CurrencyContext'

interface ExportPDFButtonProps {
  metrics: RiskMetrics
  holdings: Holding[]
  portfolioName: string
}

function fmtNum(n: number, decimals = 2) {
  return n.toFixed(decimals)
}

function signedPct(n: number) {
  return `${n >= 0 ? '+' : ''}${fmtNum(n)}%`
}

export function ExportPDFButton({ metrics, holdings, portfolioName }: ExportPDFButtonProps) {
  const { fmt: currencyFmt } = useCurrency()
  function handleExport() {
    const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

    const sectorRows = Object.entries(metrics.sector_allocation)
      .map(([s, w]) => `<tr><td>${s}</td><td style="text-align:right">${fmtNum(w)}%</td></tr>`)
      .join('')

    const holdingRows = holdings
      .map((h) => `<tr>
        <td>${h.ticker}</td>
        <td style="text-align:right">${h.shares.toLocaleString()}</td>
        <td style="text-align:right">${h.averageCostBasis ? currencyFmt(h.averageCostBasis) : '—'}</td>
      </tr>`)
      .join('')

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>FinGuard Risk Report — ${portfolioName}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 12px; color: #111; background: #fff; padding: 40px; }
  header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #4f46e5; padding-bottom: 16px; margin-bottom: 24px; }
  header h1 { font-size: 22px; color: #4f46e5; font-weight: 700; }
  header p { color: #6b7280; margin-top: 4px; }
  .meta { text-align: right; color: #6b7280; font-size: 11px; line-height: 1.6; }
  h2 { font-size: 13px; font-weight: 600; color: #1f2937; margin-bottom: 12px; padding-bottom: 4px; border-bottom: 1px solid #e5e7eb; }
  section { margin-bottom: 28px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 28px; }
  .metric { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; }
  .metric .label { font-size: 10px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
  .metric .value { font-size: 18px; font-weight: 700; color: #111; }
  .metric .value.positive { color: #059669; }
  .metric .value.negative { color: #dc2626; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { background: #f3f4f6; text-align: left; padding: 6px 10px; font-weight: 600; color: #374151; border-bottom: 1px solid #d1d5db; }
  td { padding: 6px 10px; border-bottom: 1px solid #f3f4f6; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  footer { margin-top: 40px; padding-top: 12px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 10px; display: flex; justify-content: space-between; }
  @media print { body { padding: 24px; } }
</style>
</head>
<body>
<header>
  <div>
    <h1>FinGuard Risk Report</h1>
    <p>${portfolioName}</p>
  </div>
  <div class="meta">
    <div>Generated: ${date}</div>
    <div>Holdings: ${holdings.length} positions</div>
  </div>
</header>

<div class="grid">
  <div class="metric">
    <div class="label">Total Return</div>
    <div class="value ${metrics.total_return_pct >= 0 ? 'positive' : 'negative'}">${signedPct(metrics.total_return_pct)}</div>
  </div>
  <div class="metric">
    <div class="label">Ann. Return</div>
    <div class="value ${metrics.annualized_return_pct >= 0 ? 'positive' : 'negative'}">${signedPct(metrics.annualized_return_pct)}</div>
  </div>
  <div class="metric">
    <div class="label">Ann. Volatility</div>
    <div class="value">${fmtNum(metrics.annualized_volatility_pct)}%</div>
  </div>
  <div class="metric">
    <div class="label">Sharpe Ratio</div>
    <div class="value">${fmtNum(metrics.sharpe_ratio)}</div>
  </div>
  <div class="metric">
    <div class="label">Max Drawdown</div>
    <div class="value negative">${fmtNum(metrics.max_drawdown_pct)}%</div>
  </div>
  <div class="metric">
    <div class="label">Sortino Ratio</div>
    <div class="value">${fmtNum(metrics.sortino_ratio)}</div>
  </div>
  <div class="metric">
    <div class="label">VaR 95%</div>
    <div class="value negative">${fmtNum(metrics.var_95_pct)}%</div>
  </div>
  <div class="metric">
    <div class="label">Risk Score</div>
    <div class="value">${metrics.risk_score} / 100</div>
  </div>
</div>

<div class="two-col">
  <section>
    <h2>Holdings</h2>
    <table>
      <thead><tr><th>Ticker</th><th style="text-align:right">Shares</th><th style="text-align:right">Avg Cost</th></tr></thead>
      <tbody>${holdingRows}</tbody>
    </table>
  </section>
  <section>
    <h2>Sector Allocation</h2>
    <table>
      <thead><tr><th>Sector</th><th style="text-align:right">Weight</th></tr></thead>
      <tbody>${sectorRows}</tbody>
    </table>
  </section>
</div>

<footer>
  <span>FinGuard — Portfolio Risk Dashboard</span>
  <span>For informational purposes only. Not financial advice.</span>
</footer>

<script>window.onload = () => { window.print(); }</script>
</body>
</html>`

    const win = window.open('', '_blank', 'width=900,height=700')
    if (!win) return
    win.document.write(html)
    win.document.close()
  }

  return (
    <Button variant="secondary" size="sm" onClick={handleExport}>
      <FileDown className="w-3.5 h-3.5" />
      Export PDF
    </Button>
  )
}
