'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAddHolding } from '@/lib/hooks/usePortfolio'

const schema = z.object({
  ticker: z.string().min(1, 'Ticker is required').max(10),
  shares: z.number().positive('Shares must be positive'),
  averageCostBasis: (z.preprocess(
    (v) => (typeof v === 'number' && isNaN(v)) ? undefined : v,
    z.number().positive('Cost basis must be positive').optional()) as unknown as z.ZodOptional<z.ZodNumber>
  ),
})

type FormData = z.infer<typeof schema>

export function AddHoldingForm({ portfolioId }: { portfolioId: string }) {
  const [error, setError] = useState('')
  const { mutateAsync, isPending } = useAddHolding(portfolioId)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setError('')
    try {
      await mutateAsync({
        ticker: data.ticker.toUpperCase().trim(),
        shares: data.shares,
        averageCostBasis: data.averageCostBasis || undefined,
      })
      reset()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add holding')
    }
  }

  return (
    <Card>
      <h2 className="text-base font-semibold text-gray-100 mb-4">Add Holding</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <Input
          id="ticker"
          label="Ticker Symbol"
          placeholder="AAPL, MSFT, GOOG..."
          className="uppercase"
          {...register('ticker')}
          error={errors.ticker?.message}
        />
        <Input
          id="shares"
          label="Number of Shares"
          type="number"
          step="0.0001"
          placeholder="10"
          {...register('shares', { valueAsNumber: true })}
          error={errors.shares?.message}
        />
        <Input
          id="averageCostBasis"
          label="Avg. Cost Basis (optional)"
          type="number"
          step="0.01"
          placeholder="Price per share"
          {...register('averageCostBasis', { valueAsNumber: true })}
          error={errors.averageCostBasis?.message}
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-900/20 border border-red-900/40 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" loading={isPending}>
          <Plus className="w-4 h-4" />
          Add to Portfolio
        </Button>
      </form>
    </Card>
  )
}
