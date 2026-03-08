'use client'

import { cn } from '@/lib/utils/cn'

export const PERIODS = ['1mo', '3mo', '6mo', '1y', '2y', '5y'] as const
export type Period = (typeof PERIODS)[number]

const LABELS: Record<Period, string> = {
  '1mo': '1M',
  '3mo': '3M',
  '6mo': '6M',
  '1y': '1Y',
  '2y': '2Y',
  '5y': '5Y',
}

interface PeriodPickerProps {
  value: Period
  onChange: (p: Period) => void
}

export function PeriodPicker({ value, onChange }: PeriodPickerProps) {
  return (
    <div className="flex items-center gap-0.5 bg-gray-800/60 border border-gray-700 rounded-lg p-1">
      {PERIODS.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={cn(
            'px-2.5 py-1 text-xs font-medium rounded-md transition-all',
            value === p
              ? 'bg-indigo-600 text-white'
              : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/60'
          )}
        >
          {LABELS[p]}
        </button>
      ))}
    </div>
  )
}
