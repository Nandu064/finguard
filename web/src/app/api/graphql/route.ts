import { ApolloServer } from "@apollo/server"
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/config"
import { typeDefs } from "@/lib/apollo/schema/typeDefs"
import { resolvers } from "@/lib/apollo/schema/resolvers"

// Introspection is disabled in production to avoid exposing schema internals.
// Enable locally via GRAPHQL_INTROSPECTION=true in .env.local
const introspection = process.env.NODE_ENV !== "production" ||
  process.env.GRAPHQL_INTROSPECTION === "true"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const server = new ApolloServer<any>({ typeDefs, resolvers, introspection })
let started = false

async function ensureStarted() {
  if (!started) {
    await server.start()
    started = true
  }
}

export async function POST(req: NextRequest) {
  await ensureStarted()

  const session = await auth()
  const body = await req.json()

  const result = await server.executeOperation(
    { query: body.query, variables: body.variables, operationName: body.operationName },
    { contextValue: { session } },
  )

  if (result.body.kind === "single") {
    return NextResponse.json(result.body.singleResult, { status: 200 })
  }

  return NextResponse.json({ errors: [{ message: "Streaming not supported" }] }, { status: 400 })
}

export async function GET() {
  return NextResponse.json({ message: "GraphQL endpoint — use POST" }, { status: 200 })
}
