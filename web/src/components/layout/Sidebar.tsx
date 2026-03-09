'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Briefcase,
  ShieldAlert,
  Settings,
  TrendingUp,
  Eye,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const navItems = [
  { href: '/dashboard', label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/portfolio', label: 'Portfolio',      icon: Briefcase       },
  { href: '/risk',      label: 'Risk Analysis',  icon: ShieldAlert     },
  { href: '/watchlist', label: 'Watchlist',      icon: Eye             },
  { href: '/settings',  label: 'Settings',       icon: Settings        },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 h-full w-60 bg-gray-950 border-r border-gray-800 flex flex-col z-40',
          'transition-transform duration-300 ease-in-out',
          // Desktop: always visible · Mobile: slide in/out
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        {/* Logo — h-16 matches the Topbar height so borders align cleanly */}
        <div className="flex items-center justify-between px-6 h-16 border-b border-gray-800">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 bg-indigo-600 rounded-lg">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold text-lg tracking-tight">FinGuard</span>
          </div>
          {/* Close button — mobile only */}
          <button
            onClick={onClose}
            className="md:hidden text-gray-400 hover:text-white p-1 rounded"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  active
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
                    : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800',
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Version tag */}
        <div className="px-6 py-4 border-t border-gray-800">
          <p className="text-xs text-gray-600">FinGuard v1.0</p>
        </div>
      </aside>
    </>
  )
}
