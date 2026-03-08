'use client'

import { signOut } from 'next-auth/react'
import { useSession } from 'next-auth/react'
import { LogOut, User } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function Topbar() {
  const { data: session } = useSession()

  return (
    <header className="fixed top-0 left-60 right-0 h-16 bg-gray-950/80 backdrop-blur border-b border-gray-800 flex items-center justify-between px-6 z-10">
      <div />
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-7 h-7 rounded-full bg-indigo-600/30 border border-indigo-600/50 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <span className="text-gray-300 font-medium">{session?.user?.name}</span>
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
