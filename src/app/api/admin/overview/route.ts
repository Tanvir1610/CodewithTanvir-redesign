import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'

/** Admin-only: users, projects and payments for /dashboard/admin. */
export async function GET() {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  try {
    const db = getSupabaseAdmin()
    const [u, p, pay] = await Promise.all([
      db.from('profiles').select('*').order('created_at', { ascending: false }).limit(1000),
      db.from('projects').select('*').order('created_at', { ascending: false }).limit(1000),
      db.from('payments').select('*, projects(title)').order('created_at', { ascending: false }).limit(1000),
    ])
    const err = u.error || p.error || pay.error
    if (err) throw err
    return NextResponse.json(
      { users: u.data ?? [], projects: p.data ?? [], payments: pay.data ?? [] },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  } catch (err) {
    console.error('Admin overview error:', err)
    return NextResponse.json({ error: 'Could not load admin data' }, { status: 500 })
  }
}
