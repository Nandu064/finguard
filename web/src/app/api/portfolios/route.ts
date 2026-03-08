import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { connectDB } from '@/lib/db/connect'
import { Portfolio } from '@/lib/db/models/Portfolio'
import { apiError, getAuthUser, serverError, validationError } from '@/lib/server/api'

const createSchema = z.object({
  name:        z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional(),
  currency:    z.enum(['USD', 'EUR', 'GBP']).default('USD'),
})

export async function GET() {
  const user = await getAuthUser()
  if (!user) return apiError('Unauthorized', 401)

  try {
    await connectDB()
    const portfolios = await Portfolio.find({ userId: user.id })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean()
    return NextResponse.json(portfolios)
  } catch (err) {
    return serverError(err, 'GET /api/portfolios')
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return apiError('Unauthorized', 401)

  const body = await req.json().catch(() => null)
  if (!body) return apiError('Invalid JSON body', 400)

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return validationError(parsed.error)

  try {
    await connectDB()
    const count = await Portfolio.countDocuments({ userId: user.id })
    const portfolio = await Portfolio.create({
      ...parsed.data,
      userId:    user.id,
      isDefault: count === 0,
    })
    return NextResponse.json(portfolio, { status: 201 })
  } catch (err) {
    return serverError(err, 'POST /api/portfolios')
  }
}
