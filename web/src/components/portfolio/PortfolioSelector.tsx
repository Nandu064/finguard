'use client'

import { ChevronDown } from 'lucide-react'
import { Portfolio } from '@/types'

interface PortfolioSelectorProps {
  portfolios: Portfolio[]
  selected: string
  onChange: (id: string) => void
}

export function PortfolioSelector({ portfolios, selected, onChange }: PortfolioSelectorProps) {
  return (
    <div className="relative inline-flex items-center">
      <select
        value={selected}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-gray-800 border border-gray-700 text-gray-100 text-sm rounded-lg px-3 py-1.5 pr-8 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
      >
        {portfolios.map((p) => (
          <option key={p._id} value={p._id}>
            {p.name} {p.isDefault ? '(default)' : ''}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  )
}
