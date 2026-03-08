'use client'

import { ChevronDown } from 'lucide-react'

export const BENCHMARKS = ['SPY', 'QQQ', 'IWM', 'DIA', 'VTI'] as const
export type Benchmark = (typeof BENCHMARKS)[number]

const LABELS: Record<Benchmark, string> = {
  SPY: 'SPY — S&P 500',
  QQQ: 'QQQ — Nasdaq 100',
  IWM: 'IWM — Russell 2000',
  DIA: 'DIA — Dow Jones',
  VTI: 'VTI — Total Market',
}

interface BenchmarkSelectorProps {
  value: Benchmark
  onChange: (b: Benchmark) => void
}

export function BenchmarkSelector({ value, onChange }: BenchmarkSelectorProps) {
  return (
    <div className="relative inline-flex items-center">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Benchmark)}
        className="appearance-none bg-gray-800 border border-gray-700 text-gray-100 text-xs font-medium rounded-lg pl-3 pr-8 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
      >
        {BENCHMARKS.map((b) => (
          <option key={b} value={b}>
            {LABELS[b]}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
    </div>
  )
}
