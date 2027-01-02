import 'server-only'
import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse, type NextRequest } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { adminFrom, assertSameOrigin } from '@/lib/server/auth'
import { rateLimit } from '@/lib/server/rateLimit'
import { getSupabaseAdmin, ServerConfigError } from '@/lib/server/supabaseAdmin'
import { CrmError, ensureProfile, type Viewer } from '@/lib/crm/service'

/** Who is asking, worked out from the session on every request. Null when signed out. */
async function getViewer(db: SupabaseClient): Promise<Viewer | null> {
  const user = await currentUser()
  if (!user) return null
  const isAdmin = !!adminFrom(user)
  const primary = user.emailAddresses.find(e => e.id === user.primaryEmailAddressId)
  const profile = await ensureProfile(db, {
    clerkId: user.id,
    email: primary?.emailAddress ?? '',
    emailVerified: primary?.verification?.status === 'verified',
    name: [user.firstName, user.lastName].filter(Boolean).join(' ') || null,
    avatar: user.imageUrl || null,
    isAdmin,
  })
  return { profileId: profile.id, clerkId: user.id, email: profile.email, name: profile.full_name || profile.email || 'Client', isAdmin }
}

const PRIVATE = { 'Cache-Control': 'private, no-store' }
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: PRIVATE })

// Next.js gives no params at all to routes without an [id] in their path.
type Ctx = { params: Promise<Record<string, string> | undefined> }
type Handler = (a: { db: SupabaseClient; viewer: Viewer; req: NextRequest; id: string; body: unknown }) => Promise<unknown>

/**
 * Wraps every /api/crm route: signed in, same site for changes, within the rate limit,
 * never cached, and no database error text in the answer.
 */
export function crmRoute(handler: Handler) {
  return async (req: NextRequest, ctx: Ctx): Promise<NextResponse> => {
    try {
      const { userId } = await auth()
      if (!userId) return fail('Please sign in again', 401)
      const write = req.method !== 'GET'
      if (write) { const bad = assertSameOrigin(req); if (bad) return bad }
      if (!rateLimit(`crm:${write ? 'w' : 'r'}:${userId}`, write ? 60 : 240, 60_000).ok) return fail('Too many requests. Try again in a minute.', 429)

      const db = getSupabaseAdmin()
      const viewer = await getViewer(db)
      if (!viewer) return fail('Please sign in again', 401)
      const { id = '' } = (await ctx.params) ?? {}
      const body = write && req.method !== 'DELETE' ? await req.json().catch(() => null) : null
      return NextResponse.json(await handler({ db, viewer, req, id, body }), { headers: PRIVATE })
    } catch (err) {
      if (err instanceof CrmError) return fail(err.message, err.status)
      // Postgres: an id in the address that can't be an id of that table.
      if ((err as { code?: string } | null)?.code === '22P02') return fail('Not found', 404)
      console.error(`CRM ${req.method} ${req.nextUrl.pathname}:`, err)
      return fail(err instanceof ServerConfigError ? 'The dashboard is not connected to its database' : 'Something went wrong. Please try again.', 500)
    }
  }
}
