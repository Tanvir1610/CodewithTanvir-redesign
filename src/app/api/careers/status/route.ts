import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { statusByEmail } from '@/lib/recruitment/server'

const Body = z.object({ referenceId: z.string().min(10).max(40), email: z.string().email().max(200) })

/** Manual status lookup — needs BOTH the reference ID and the email used to apply. Rate-limited. */
export async function POST(req: NextRequest) {
  const rl = rateLimit(`status:${clientIp(req)}`, 8, 10 * 60_000)
  if (!rl.ok) return NextResponse.json({ error: 'Too many attempts. Please try again in a few minutes.' }, { status: 429 })

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Enter your reference ID and the email you applied with.' }, { status: 400 })

  try {
    const status = await statusByEmail(parsed.data.referenceId, parsed.data.email)
    // Same message whether the ID doesn't exist or the email doesn't match — reveals nothing.
    if (!status) return NextResponse.json({ error: 'We couldn’t find an application with those details. Check the reference ID in your confirmation email.' }, { status: 404 })
    return NextResponse.json({ status }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (err) {
    console.error('Status lookup error:', err)
    return NextResponse.json({ error: 'Could not check status right now. Please try again later.' }, { status: 500 })
  }
}
