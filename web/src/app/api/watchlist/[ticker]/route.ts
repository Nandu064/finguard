import { NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/connect"
import { WatchlistItem } from "@/lib/db/models/WatchlistItem"
import { apiError, getAuthUser, serverError } from "@/lib/server/api"

type Params = { params: Promise<{ ticker: string }> }

export async function DELETE(_req: NextRequest, { params }: Params) {
  const user = await getAuthUser()
  if (!user) return apiError("Unauthorized", 401)

  try {
    const { ticker } = await params
    await connectDB()
    await WatchlistItem.deleteOne({ userId: user.id, ticker: ticker.toUpperCase() })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return serverError(err, "DELETE /api/watchlist/[ticker]")
  }
}
