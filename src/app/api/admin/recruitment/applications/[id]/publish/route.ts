import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { assertSameOrigin, requireAdmin } from '@/lib/server/auth'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'

/**
 * Admin: publish the current internal status to the candidate's status page.
 * This is the explicit approval step — nothing is shown to candidates without it.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  const bad = assertSameOrigin(req); if (bad) return bad
  const { id } = await ctx.params
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  // The client sends the status it showed the admin; refuse if it changed meanwhile.
  const body = z.object({ expectedStatus: z.string().max(40) }).safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  try {
    const db = getSupabaseAdmin()
    const { data: cur, error } = await db.from('job_applications').select('status, candidate_status').eq('id', id).maybeSingle()
    if (error) throw error
    if (!cur) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (cur.status !== body.data.expectedStatus) return NextResponse.json({ error: 'Status changed — reload and try again' }, { status: 409 })
    if (cur.candidate_status === cur.status) return NextResponse.json({ ok: true, unchanged: true })
    const now = new Date().toISOString()
    const { error: e2 } = await db.from('job_applications').update({ candidate_status: cur.status, candidate_status_published_at: now }).eq('id', id)
    if (e2) throw e2
    await db.from('application_status_history').insert({ application_id: id, field: 'candidate_status', from_status: cur.candidate_status, to_status: cur.status, changed_by: admin.email })
    return NextResponse.json({ ok: true, publishedAt: now })
  } catch (err) {
    console.error('Recruitment publish error:', err)
    return NextResponse.json({ error: 'Could not publish status' }, { status: 500 })
  }
}
