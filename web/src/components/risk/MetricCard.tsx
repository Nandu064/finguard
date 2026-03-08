import { cn } from '@/lib/utils/cn'
import { Card } from '@/components/ui/Card'
import { Info } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: string | number
  description?: string
  trend?: 'up' | 'down' | 'neutral'
  className?: string
}

export function MetricCard({ label, value, description, trend, className }: MetricCardProps) {
  return (
    <Card className={cn('flex flex-col gap-1', className)} padding="sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        {description && (
          <div className="group relative">
            <Info className="w-3.5 h-3.5 text-gray-600 cursor-help" />
            <div className="absolute right-0 top-5 z-10 hidden group-hover:block w-48 bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-xs text-gray-300 shadow-xl">
              {description}
            </div>
          </div>
        )}
      </div>
      <p
        className={cn('text-2xl font-bold tracking-tight', {
          'text-green-400': trend === 'up',
          'text-red-400': trend === 'down',
          'text-gray-100': trend === 'neutral' || !trend,
        })}
      >
        {value}
      </p>
    </Card>
  )
}
