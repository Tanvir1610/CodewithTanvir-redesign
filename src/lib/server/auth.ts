import 'server-only'
import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

/** Comma-separated list in ADMIN_EMAILS (server-only). Falls back to the legacy NEXT_PUBLIC_ADMIN_EMAIL. */
function adminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || process.env.NEXT_PUBLIC_ADMIN_EMAIL || ''
  return raw.split(',').map(e => e.trim().toLowerCase()).filter(Boolean)
}

export type AdminUser = { userId: string; email: string }

/**
 * Server-side admin check. An admin is a signed-in Clerk user whose *verified* primary email is
 * in ADMIN_EMAILS, or whose Clerk publicMetadata.role is "admin" (publicMetadata can only be set
 * from the Clerk dashboard / backend, never by the user).
 */
export async function getAdmin(): Promise<AdminUser | null> {
  const { userId } = await auth()
  if (!userId) return null
  const user = await currentUser()
  if (!user) return null

  const primary = user.emailAddresses.find(e => e.id === user.primaryEmailAddressId)
  const email = primary?.emailAddress?.toLowerCase() ?? ''
  const verified = primary?.verification?.status === 'verified'
  const role = (user.publicMetadata as { role?: string } | undefined)?.role

  if (role === 'admin' || (verified && adminEmails().includes(email))) return { userId, email }
  return null
}

/** Use at the top of admin route handlers: returns a 401/403 response, or the admin. */
export async function requireAdmin(): Promise<AdminUser | NextResponse> {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  const admin = await getAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  return admin
}
