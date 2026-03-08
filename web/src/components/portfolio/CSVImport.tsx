'use client'

import { useRef, useState } from 'react'
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAddHolding } from '@/lib/hooks/usePortfolio'

interface Row {
  ticker: string
  shares: number
  averageCostBasis?: number
}

interface RowResult extends Row {
  status: 'ok' | 'error'
  message?: string
}

function parseCSV(text: string): { rows: Row[]; error?: string } {
  const lines = text.trim().split(/\r?\n/).filter(Boolean)
  if (lines.length < 2) return { rows: [], error: 'CSV must have a header row and at least one data row.' }

  const header = lines[0].toLowerCase().split(',').map((h) => h.trim())
  const tickerIdx = header.indexOf('ticker')
  const sharesIdx = header.indexOf('shares')
  const costIdx = header.findIndex((h) => h.includes('cost') || h.includes('basis') || h.includes('price'))

  if (tickerIdx === -1 || sharesIdx === -1) {
    return { rows: [], error: 'CSV must have "ticker" and "shares" columns.' }
  }

  const rows: Row[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''))
    const ticker = cols[tickerIdx]?.toUpperCase()
    const shares = parseFloat(cols[sharesIdx])
    if (!ticker || isNaN(shares) || shares <= 0) continue
    const row: Row = { ticker, shares }
    if (costIdx !== -1) {
      const cost = parseFloat(cols[costIdx])
      if (!isNaN(cost) && cost > 0) row.averageCostBasis = cost
    }
    rows.push(row)
  }

  if (rows.length === 0) return { rows: [], error: 'No valid rows found in CSV.' }
  return { rows }
}

export function CSVImport({ portfolioId }: { portfolioId: string }) {
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState<RowResult[]>([])
  const [importing, setImporting] = useState(false)
  const [parseError, setParseError] = useState('')
  const [preview, setPreview] = useState<Row[]>([])
  const fileRef = useRef<HTMLInputElement>(null)
  const { mutateAsync } = useAddHolding(portfolioId)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      const { rows, error } = parseCSV(text)
      if (error) { setParseError(error); setPreview([]) }
      else { setParseError(''); setPreview(rows) }
    }
    reader.readAsText(file)
  }

  async function handleImport() {
    if (!preview.length) return
    setImporting(true)
    const out: RowResult[] = []
    for (const row of preview) {
      try {
        await mutateAsync(row)
        out.push({ ...row, status: 'ok' })
      } catch (e) {
        out.push({ ...row, status: 'error', message: e instanceof Error ? e.message : 'Failed' })
      }
    }
    setResults(out)
    setPreview([])
    setImporting(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  function handleClose() {
    setOpen(false)
    setPreview([])
    setResults([])
    setParseError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  const successCount = results.filter((r) => r.status === 'ok').length
  const errorCount = results.filter((r) => r.status === 'error').length

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <Upload className="w-3.5 h-3.5" />
        Import CSV
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <Card className="w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-gray-100">Import Holdings from CSV</h2>
                <p className="text-xs text-gray-500 mt-0.5">Required columns: <code className="text-indigo-400">ticker</code>, <code className="text-indigo-400">shares</code>. Optional: <code className="text-indigo-400">cost_basis</code></p>
              </div>
              <button onClick={handleClose} className="text-gray-500 hover:text-gray-300 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* File input */}
            {!results.length && (
              <label className="block w-full cursor-pointer border-2 border-dashed border-gray-700 hover:border-indigo-500 rounded-xl p-8 text-center transition-colors mb-4">
                <Upload className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-400">Click to select a CSV file</p>
                <p className="text-xs text-gray-600 mt-1">ticker,shares,cost_basis</p>
                <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
              </label>
            )}

            {parseError && (
              <div className="flex items-start gap-2 text-red-400 bg-red-900/20 border border-red-900/40 rounded-lg px-3 py-2 text-sm mb-4">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                {parseError}
              </div>
            )}

            {/* Preview table */}
            {preview.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">{preview.length} row{preview.length !== 1 ? 's' : ''} ready to import</p>
                <div className="max-h-48 overflow-y-auto rounded-lg border border-gray-800">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-800 text-gray-500">
                        <th className="px-3 py-2 text-left">Ticker</th>
                        <th className="px-3 py-2 text-right">Shares</th>
                        <th className="px-3 py-2 text-right">Cost Basis</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/50">
                      {preview.map((r, i) => (
                        <tr key={i} className="text-gray-300">
                          <td className="px-3 py-2 font-medium">{r.ticker}</td>
                          <td className="px-3 py-2 text-right">{r.shares}</td>
                          <td className="px-3 py-2 text-right">{r.averageCostBasis ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Results */}
            {results.length > 0 && (
              <div className="mb-4 space-y-2">
                <div className="flex items-center gap-3 text-sm">
                  {successCount > 0 && (
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle className="w-4 h-4" /> {successCount} imported
                    </span>
                  )}
                  {errorCount > 0 && (
                    <span className="flex items-center gap-1.5 text-red-400">
                      <AlertCircle className="w-4 h-4" /> {errorCount} failed
                    </span>
                  )}
                </div>
                {results.filter((r) => r.status === 'error').map((r, i) => (
                  <p key={i} className="text-xs text-red-400">{r.ticker}: {r.message}</p>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={handleClose}>
                {results.length ? 'Close' : 'Cancel'}
              </Button>
              {preview.length > 0 && (
                <Button size="sm" onClick={handleImport} loading={importing}>
                  Import {preview.length} holdings
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}
    </>
  )
}
