'use client'

import { useSession } from 'next-auth/react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useCurrency } from '@/contexts/CurrencyContext'
import { SUPPORTED_CURRENCIES } from '@/lib/constants/currencies'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

export default function SettingsPage() {
  const { data: session } = useSession()
  const { currency, setCurrency, fmt } = useCurrency()

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Account information and preferences</p>
      </div>

      {/* Account */}
      <Card>
        <h2 className="text-base font-semibold text-gray-100 mb-4">Account</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-800">
            <span className="text-sm text-gray-400">Name</span>
            <span className="text-sm text-gray-100">{session?.user?.name}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-800">
            <span className="text-sm text-gray-400">Email</span>
            <span className="text-sm text-gray-100">{session?.user?.email}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-gray-400">Plan</span>
            <Badge variant="success">Free</Badge>
          </div>
        </div>
      </Card>

      {/* Currency Preferences */}
      <Card>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-gray-100">Display Currency</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Choose how all monetary values are displayed across the app.
            Preview: <span className="text-indigo-400 font-medium">{fmt(1234.56)}</span>
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SUPPORTED_CURRENCIES.map((c) => {
            const active = currency === c.code
            return (
              <button
                key={c.code}
                onClick={() => setCurrency(c.code)}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all text-left',
                  active
                    ? 'bg-indigo-600/15 border-indigo-600/50 text-indigo-300'
                    : 'bg-gray-800/60 border-gray-700/50 text-gray-400 hover:text-gray-200 hover:border-gray-600'
                )}
              >
                <span className="text-base leading-none">{c.flag}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold">{c.code}</div>
                  <div className="text-[10px] text-gray-500 truncate">{c.name}</div>
                </div>
                {active && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
              </button>
            )
          })}
        </div>
        <p className="text-xs text-gray-600 mt-3">
          Live exchange rates · Updates automatically
        </p>
      </Card>
    </div>
  )
}
