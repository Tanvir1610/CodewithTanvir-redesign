import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'
import { reachContacts, reachCsv, type SignupRecord } from '@/lib/leads/websiteCheck'

const PAGE = 1000

/**
 * Admin: CSV of website-check sign-ups who agreed to emails, ready to import into Hostinger Reach.
 * Optional ?since=YYYY-MM-DD keeps only people who agreed on or after that day (to import just the new ones).
 * See docs/WEBSITE_CHECK_SIGNUPS.md.
 */
export async function GET(req: NextRequest) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  try {
    const since = req.nextUrl.searchParams.get('since') ?? undefined
    const db = getSupabaseAdmin()
    // Supabase returns at most 1,000 rows per request, so read in pages.
    const rows: SignupRecord[] = []
    for (let from = 0; from < 50_000; from += PAGE) {
      const { data, error } = await db
        .from('website_check_signups')
        .select('name, business_name, email, whatsapp, website, business_type, email_consent, consent_text, consented_at, unsubscribed_at, source, created_at')
        .order('created_at', { ascending: false })
        .range(from, from + PAGE - 1)
      if (error) throw error
      rows.push(...((data ?? []) as SignupRecord[]))
      if (!data || data.length < PAGE) break
    }
    const csv = reachCsv(reachContacts(rows, since))
    const stamp = new Date().toISOString().slice(0, 10)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="reach-contacts-${since ? `since-${since}-` : ''}${stamp}.csv"`,
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (err) {
    console.error('Website check export error:', err)
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}
