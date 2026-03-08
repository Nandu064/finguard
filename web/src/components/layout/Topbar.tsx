'use client'

import { signOut, useSession } from 'next-auth/react'
import { LogOut, User, Menu } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface TopbarProps {
  onMenuClick: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const { data: session } = useSession()

  return (
    <header className="fixed top-0 left-0 md:left-60 right-0 h-16 bg-gray-950/80 backdrop-blur border-b border-gray-800 flex items-center justify-between px-4 md:px-6 z-20">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="md:hidden text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Spacer on desktop (hamburger takes its place on mobile) */}
      <div className="hidden md:block" />

      {/* User info + sign out */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-7 h-7 rounded-full bg-indigo-600/30 border border-indigo-600/50 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <span className="text-gray-300 font-medium hidden sm:block">
            {session?.user?.name}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="text-gray-500"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  )
}
