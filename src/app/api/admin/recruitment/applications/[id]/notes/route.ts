import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { assertSameOrigin, requireAdmin } from '@/lib/server/auth'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'

const Body = z.object({ note: z.string().trim().min(1).max(5000) })

/** Admin: add a private recruiter note (never shown to candidates). */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  const bad = assertSameOrigin(req); if (bad) return bad
  const { id } = await ctx.params
  const body = Body.safeParse(await req.json().catch(() => null))
  if (!z.string().uuid().safeParse(id).success || !body.success) return NextResponse.json({ error: 'Invalid note' }, { status: 400 })
  const { data, error } = await getSupabaseAdmin().from('application_notes')
    .insert({ application_id: id, author_email: admin.email, note: body.data.note })
    .select('id, author_email, note, created_at').single()
  if (error) {
    console.error('Note insert error:', error)
    return NextResponse.json({ error: error.code === '23503' ? 'Application not found' : 'Could not save note' }, { status: error.code === '23503' ? 404 : 500 })
  }
  return NextResponse.json({ note: data }, { status: 201 })
}
