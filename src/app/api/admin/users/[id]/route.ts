import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdmin } from '@/lib/server/auth'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'

const Body = z.object({ role: z.enum(['admin', 'client', 'intern']) })

/** Admin-only: change a profile's role. */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  const { id } = await ctx.params
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success || !z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  const { error } = await getSupabaseAdmin().from('profiles').update({ role: parsed.data.role }).eq('id', id)
  if (error) { console.error('Role update error:', error); return NextResponse.json({ error: 'Update failed' }, { status: 500 }) }
  return NextResponse.json({ ok: true })
}
