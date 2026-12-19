import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { sendLeadAlert } from '@/lib/leads/alert'
import { isCustomBudget, leadBudgetLabel } from '@/lib/leads/budget'

const Body = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  service: z.string().trim().max(120).optional().default(''),
  budget: z.string().trim().max(60).optional().default(''),
  message: z.string().trim().min(1).max(5000),
  website: z.string().max(500).optional(), // honeypot — real users never fill this hidden field
})

/** Contact form submissions go through the server (validation + rate limit) instead of writing to Supabase from the browser. */
export async function POST(req: NextRequest) {
  const rl = rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60_000)
  if (!rl.ok) return NextResponse.json({ error: 'Too many messages. Please try again later.' }, { status: 429 })

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Please check the form fields.' }, { status: 400 })
  if (parsed.data.website) return NextResponse.json({ ok: true }) // silently drop bots

  const { name, email, service, message } = parsed.data
  // "Not sure yet" leads are marked as custom-quote requests in the database and the alert.
  const budget = leadBudgetLabel(parsed.data.budget)
  const customQuote = isCustomBudget(budget)
  try {
    const { error } = await getSupabaseAdmin().from('contacts').insert([{
      name, email, budget,
      message: service ? `[Service: ${service}]\n${message}` : message,
    }])
    if (error) throw error
    // Internal alert to the owner only (see docs/LEAD_ALERTS.md). Awaited so serverless doesn't cut it off,
    // but it never fails the request: the lead is already saved.
    await sendLeadAlert({ name, email, service, budget, customQuote, message, source: 'Website contact form', receivedAt: new Date().toISOString() })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Contact insert error:', err)
    return NextResponse.json({ error: 'Could not send your message. Please email tanvir@codewithtanvir.in.' }, { status: 500 })
  }
}
