import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import { User } from "@/lib/db/models/User"
import { Portfolio } from "@/lib/db/models/Portfolio"
import { apiError, serverError, validationError } from "@/lib/server/api"

const registerSchema = z.object({
  email:    z.string().email("Please enter a valid email address"),
  name:     z.string().min(2, "Name must be at least 2 characters").max(100),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body) return apiError("Invalid JSON body", 400)

  const parsed = registerSchema.safeParse(body)
  if (!parsed.success) return validationError(parsed.error)

  const { email, name, password } = parsed.data

  try {
    await connectDB()

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) return apiError("An account with this email already exists", 409)

    const user = await User.create({ email: email.toLowerCase(), name, passwordHash: password })

    // Bootstrap a default portfolio so the dashboard is not empty on first login
    await Portfolio.create({ userId: user._id, name: "My Portfolio", isDefault: true })

    return NextResponse.json({ message: "Account created successfully" }, { status: 201 })
  } catch (err) {
    return serverError(err, "POST /api/auth/register")
  }
}
