import { cn } from '@/lib/utils/cn'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
        {
          'bg-gray-800 text-gray-300': variant === 'default',
          'bg-green-900/40 text-green-400': variant === 'success',
          'bg-red-900/40 text-red-400': variant === 'danger',
          'bg-amber-900/40 text-amber-400': variant === 'warning',
          'bg-indigo-900/40 text-indigo-400': variant === 'info',
        },
        className
      )}
    >
      {children}
    </span>
  )
}
