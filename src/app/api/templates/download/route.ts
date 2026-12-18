import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'
import { TEMPLATE_BUCKET, TEMPLATE_FILES } from '@/lib/server/templates'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'

/**
 * Gives a buyer a 10-minute download link to the template zip in the private "templates" bucket.
 * Nobody can download without a purchase on their own account.
 */
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Please sign in to download.' }, { status: 401 })

    const rl = rateLimit(`tpl-dl:${userId}:${clientIp(req)}`, 20, 60 * 60_000)
    if (!rl.ok) return NextResponse.json({ error: 'Too many downloads. Try again in an hour.' }, { status: 429 })

    const slug = req.nextUrl.searchParams.get('slug') || ''
    const path = TEMPLATE_FILES[slug]
    if (!path) return NextResponse.json({ error: 'Unknown template' }, { status: 404 })

    const db = getSupabaseAdmin()
    const { data: bought, error } = await db.from('template_purchases').select('id')
      .eq('clerk_id', userId).eq('template_slug', slug).eq('status', 'active').limit(1)
    if (error) throw error
    if (!bought?.length) return NextResponse.json({ error: 'You haven’t bought this template on this account.' }, { status: 403 })

    const file = path.split('/').pop()
    const { data, error: signErr } = await db.storage.from(TEMPLATE_BUCKET).createSignedUrl(path, 600, { download: file })
    if (signErr || !data?.signedUrl) throw signErr ?? new Error('No signed URL')

    return NextResponse.json({ url: data.signedUrl }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (err) {
    console.error('Template download error:', err)
    return NextResponse.json({ error: 'Could not prepare your download. Please email tanvir@codewithtanvir.in.' }, { status: 500 })
  }
}
