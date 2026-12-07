import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { assertSameOrigin, requireAdmin } from '@/lib/server/auth'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'
import { stageKeyFromLabel } from '@/lib/recruitment/core'

const Body = z.object({
  label: z.string().trim().min(2).max(40),
  candidateLabel: z.string().trim().min(2).max(60),
  afterKey: z.string().regex(/^[a-z][a-z0-9_]{1,39}$/),
  isTerminal: z.boolean().default(false),
})

/** Admin: add a custom pipeline stage, positioned after an existing one. */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  const bad = assertSameOrigin(req); if (bad) return bad
  const body = Body.safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Please fill in both labels.' }, { status: 400 })
  const key = stageKeyFromLabel(body.data.label)
  if (key.length < 2) return NextResponse.json({ error: 'Choose a label with letters or numbers.' }, { status: 400 })
  try {
    const db = getSupabaseAdmin()
    const { data: stages, error } = await db.from('recruitment_stages').select('key, sort_order').order('sort_order')
    if (error) throw error
    const list = (stages ?? []) as { key: string; sort_order: number }[]
    const i = list.findIndex(s => s.key === body.data.afterKey)
    if (i === -1) return NextResponse.json({ error: 'Unknown stage' }, { status: 400 })
    const next = list[i + 1]?.sort_order ?? list[i].sort_order + 20
    const sort = Math.floor((list[i].sort_order + next) / 2)
    if (sort === list[i].sort_order) return NextResponse.json({ error: 'No room after that stage' }, { status: 409 })
    const { data, error: e2 } = await db.from('recruitment_stages').insert({
      key, label: body.data.label, candidate_label: body.data.candidateLabel, sort_order: sort, is_terminal: body.data.isTerminal,
    }).select('key, label, candidate_label, sort_order, is_terminal').single()
    if (e2) {
      if (e2.code === '23505') return NextResponse.json({ error: 'A stage with that name already exists.' }, { status: 409 })
      throw e2
    }
    return NextResponse.json({ stage: data }, { status: 201 })
  } catch (err) {
    console.error('Stage create error:', err)
    return NextResponse.json({ error: 'Could not add stage' }, { status: 500 })
  }
}
