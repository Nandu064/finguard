import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import { WatchlistItem } from "@/lib/db/models/WatchlistItem"
import { apiError, getAuthUser, serverError, validationError } from "@/lib/server/api"

const addSchema = z.object({
  ticker: z.string().min(1).max(10).transform((v) => v.toUpperCase().trim()),
})

export async function GET() {
  const user = await getAuthUser()
  if (!user) return apiError("Unauthorized", 401)

  try {
    await connectDB()
    const items = await WatchlistItem.find({ userId: user.id }).sort({ addedAt: -1 }).lean()
    return NextResponse.json(items)
  } catch (err) {
    return serverError(err, "GET /api/watchlist")
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return apiError("Unauthorized", 401)

  const body = await req.json().catch(() => null)
  if (!body) return apiError("Invalid JSON body", 400)

  const parsed = addSchema.safeParse(body)
  if (!parsed.success) return validationError(parsed.error)

  try {
    await connectDB()
    const item = await WatchlistItem.findOneAndUpdate(
      { userId: user.id, ticker: parsed.data.ticker },
      { userId: user.id, ticker: parsed.data.ticker, addedAt: new Date() },
      { upsert: true, new: true },
    )
    return NextResponse.json(item, { status: 201 })
  } catch {
    return apiError("Ticker already in watchlist", 409)
  }
}
