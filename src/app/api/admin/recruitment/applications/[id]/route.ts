import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { assertSameOrigin, requireAdmin } from '@/lib/server/auth'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'

const Id = z.string().uuid()

/** Admin: one application with notes and history. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  const { id } = await ctx.params
  if (!Id.safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  try {
    const db = getSupabaseAdmin()
    const [app, notes, history] = await Promise.all([
      db.from('job_applications').select('*').eq('id', id).maybeSingle(),
      db.from('application_notes').select('id, author_email, note, created_at').eq('application_id', id).order('created_at', { ascending: false }),
      db.from('application_status_history').select('id, field, from_status, to_status, changed_by, created_at').eq('application_id', id).order('created_at', { ascending: false }),
    ])
    const err = app.error || notes.error || history.error
    if (err) throw err
    if (!app.data) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const { status_token_hash: _omit, ...application } = app.data as Record<string, unknown>
    void _omit
    return NextResponse.json({ application, notes: notes.data, history: history.data }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (err) {
    console.error('Recruitment detail error:', err)
    return NextResponse.json({ error: 'Could not load application' }, { status: 500 })
  }
}

const Patch = z.object({ status: z.string().regex(/^[a-z][a-z0-9_]{1,39}$/) })

/** Admin: change the INTERNAL status. The candidate does not see it until it is published. */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  const bad = assertSameOrigin(req); if (bad) return bad
  const { id } = await ctx.params
  const body = Patch.safeParse(await req.json().catch(() => null))
  if (!Id.safeParse(id).success || !body.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  try {
    const db = getSupabaseAdmin()
    const { data: cur, error: e1 } = await db.from('job_applications').select('status').eq('id', id).maybeSingle()
    if (e1) throw e1
    if (!cur) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (cur.status === body.data.status) return NextResponse.json({ ok: true, unchanged: true })
    const { error: e2 } = await db.from('job_applications').update({ status: body.data.status }).eq('id', id)
    if (e2) {
      if (e2.code === '23503') return NextResponse.json({ error: 'Unknown stage' }, { status: 400 })
      throw e2
    }
    await db.from('application_status_history').insert({ application_id: id, field: 'status', from_status: cur.status, to_status: body.data.status, changed_by: admin.email })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Recruitment status error:', err)
    return NextResponse.json({ error: 'Could not update status' }, { status: 500 })
  }
}
