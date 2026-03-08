import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import { Portfolio } from "@/lib/db/models/Portfolio"
import { Holding } from "@/lib/db/models/Holding"
import { apiError, getAuthUser, serverError, validationError } from "@/lib/server/api"

const addHoldingSchema = z.object({
  ticker:           z.string().min(1).max(10).transform((v) => v.toUpperCase().trim()),
  shares:           z.number().positive("Shares must be a positive number"),
  averageCostBasis: z.number().positive().optional(),
  notes:            z.string().max(500).optional(),
})

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const user = await getAuthUser()
  if (!user) return apiError("Unauthorized", 401)

  try {
    const { id } = await params
    await connectDB()
    const portfolio = await Portfolio.findOne({ _id: id, userId: user.id })
    if (!portfolio) return apiError("Portfolio not found", 404)
    const holdings = await Holding.find({ portfolioId: id }).lean()
    return NextResponse.json(holdings)
  } catch (err) {
    return serverError(err, "GET /api/portfolios/[id]/holdings")
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  const user = await getAuthUser()
  if (!user) return apiError("Unauthorized", 401)

  const body = await req.json().catch(() => null)
  if (!body) return apiError("Invalid JSON body", 400)

  const parsed = addHoldingSchema.safeParse(body)
  if (!parsed.success) return validationError(parsed.error)

  try {
    const { id } = await params
    await connectDB()
    const portfolio = await Portfolio.findOne({ _id: id, userId: user.id })
    if (!portfolio) return apiError("Portfolio not found", 404)
    const holding = await Holding.findOneAndUpdate(
      { portfolioId: id, ticker: parsed.data.ticker },
      { ...parsed.data, userId: user.id, portfolioId: id },
      { upsert: true, new: true, runValidators: true },
    )
    return NextResponse.json(holding, { status: 201 })
  } catch (err) {
    return serverError(err, "POST /api/portfolios/[id]/holdings")
  }
}
