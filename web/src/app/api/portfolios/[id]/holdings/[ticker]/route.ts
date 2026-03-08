import { NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/connect"
import { Portfolio } from "@/lib/db/models/Portfolio"
import { Holding } from "@/lib/db/models/Holding"
import { apiError, getAuthUser, serverError } from "@/lib/server/api"

type Params = { params: Promise<{ id: string; ticker: string }> }

export async function DELETE(_req: NextRequest, { params }: Params) {
  const user = await getAuthUser()
  if (!user) return apiError("Unauthorized", 401)

  try {
    const { id, ticker } = await params
    await connectDB()

    const portfolio = await Portfolio.findOne({ _id: id, userId: user.id })
    if (!portfolio) return apiError("Portfolio not found", 404)

    await Holding.deleteOne({ portfolioId: id, ticker: ticker.toUpperCase() })
    return NextResponse.json({ success: true })
  } catch (err) {
    return serverError(err, "DELETE /api/portfolios/[id]/holdings/[ticker]")
  }
}
