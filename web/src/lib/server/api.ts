/**
 * Shared server-side API utilities.
 *
 * All route handlers import from here so error shapes, auth logic,
 * and logging strategy are defined in a single place.
 *
 * Usage:
 *   const user = await getAuthUser()
 *   if (!user) return apiError('Unauthorized', 401)
 */

import { NextResponse } from 'next/server'
import type { ZodError } from 'zod'
import { auth } from '@/lib/auth/config'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string
  email: string
  name: string
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

/**
 * Resolves the authenticated user from the current request session.
 * Returns `null` when no valid session exists — callers must handle the 401.
 */
export async function getAuthUser(): Promise<AuthUser | null> {
  const session = await auth()
  if (!session?.user?.id) return null
  return session.user as AuthUser
}

// ─── Responses ────────────────────────────────────────────────────────────────

/**
 * Builds a standard JSON error response.
 * @example return apiError('Unauthorized', 401)
 */
export function apiError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status })
}

/**
 * Maps the first Zod validation failure to a user-friendly 400 response.
 * Stack traces and internal field paths are never sent to the client.
 */
export function validationError(err: ZodError): NextResponse {
  return apiError(err.issues[0]?.message ?? 'Invalid input', 400)
}

/**
 * Catch-all for unexpected server errors.
 * Logs the error server-side only — the client receives a generic message.
 */
export function serverError(err: unknown, context: string): NextResponse {
  // Only log detail in non-production; in production emit to your logging service
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[${context}]`, err)
  } else if (err instanceof Error) {
    // In production: log just the message (no stack trace, no sensitive data)
    console.error(`[${context}] ${err.message}`)
  }
  return apiError('Something went wrong — please try again', 500)
}
