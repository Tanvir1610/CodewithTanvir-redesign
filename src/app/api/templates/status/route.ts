import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'

/** Has the signed-in user bought this template? Returns their licences. */
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ owned: false })
    const slug = req.nextUrl.searchParams.get('slug') || ''
    const { data, error } = await getSupabaseAdmin()
      .from('template_purchases').select('licence, purchased_at')
      .eq('clerk_id', userId).eq('template_slug', slug).eq('status', 'active')
    if (error) throw error
    return NextResponse.json({ owned: (data?.length ?? 0) > 0, licences: data?.map(d => d.licence) ?? [] }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (err) {
    console.error('Template status error:', err)
    return NextResponse.json({ owned: false, error: 'Could not check your purchase' }, { status: 500 })
  }
}
