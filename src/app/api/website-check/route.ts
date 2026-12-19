import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { sendLeadAlert } from '@/lib/leads/alert'
import { signupRow, validateWebsiteCheck } from '@/lib/leads/websiteCheck'
import { SITE } from '@/lib/site'

/**
 * Free website check sign-up. One small insert plus the usual owner alert per request,
 * so it stays light on the Hostinger plan. Nothing is emailed to the person here.
 */
export async function POST(req: NextRequest) {
  const rl = rateLimit(`website-check:${clientIp(req)}`, 5, 10 * 60_000)
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  if (body && typeof body === 'object' && (body as { company?: unknown }).company) return NextResponse.json({ ok: true }) // honeypot: drop bots

  const parsed = validateWebsiteCheck(body)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error, field: parsed.field }, { status: 400 })
  const d = parsed.data

  try {
    const { error } = await getSupabaseAdmin().from('website_check_signups').insert([signupRow(d)])
    if (error) throw error
    // Internal alert to the owner only (docs/LEAD_ALERTS.md). Never fails the request: the sign-up is saved.
    await sendLeadAlert({
      name: d.name, email: d.email, service: 'Free website check', budget: '',
      message: [
        `Business: ${d.businessName} (${d.businessType})`,
        `Website: ${d.website || 'none yet'}`,
        `WhatsApp: ${d.whatsapp || 'not given'}`,
        `Email updates: ${d.emailConsent ? 'agreed (can go into Reach)' : 'not agreed (reply about the check only)'}`,
      ].join('\n'),
      source: d.source === 'home-page' ? 'Free website check (home page)' : 'Free website check page',
      receivedAt: new Date().toISOString(),
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Website check insert error:', err)
    return NextResponse.json({ error: `Could not send your request. Please email ${SITE.email}.` }, { status: 500 })
  }
}
