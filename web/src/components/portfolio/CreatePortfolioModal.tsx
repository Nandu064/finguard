'use client'

import { useState } from 'react'
import { X, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { useCreatePortfolio } from '@/lib/hooks/usePortfolio'

interface CreatePortfolioModalProps {
  onCreated?: (id: string) => void
}

export function CreatePortfolioModal({ onCreated }: CreatePortfolioModalProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const { mutateAsync, isPending } = useCreatePortfolio()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) { setError('Name is required'); return }
    setError('')
    try {
      const portfolio = await mutateAsync({ name: trimmed })
      setName('')
      setOpen(false)
      onCreated?.(portfolio._id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create portfolio')
    }
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <Plus className="w-3.5 h-3.5" />
        New Portfolio
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <Card className="w-full max-w-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-gray-100">New Portfolio</h2>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-300 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                id="portfolio-name"
                label="Portfolio Name"
                placeholder="e.g. Growth Portfolio"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
              {error && (
                <p className="text-sm text-red-400 bg-red-900/20 border border-red-900/40 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <Button variant="ghost" size="sm" type="button" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" type="submit" loading={isPending}>
                  Create Portfolio
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </>
  )
}
