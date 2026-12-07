import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { quote } from '@/lib/server/courses'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'

const Body = z.object({ slug: z.string().max(64), coupon: z.string().max(32).optional() })

/** Returns the server-calculated price (and validates a coupon) without revealing coupon codes. */
export async function POST(req: NextRequest) {
  const rl = rateLimit(`quote:${clientIp(req)}`, 20, 60_000)
  if (!rl.ok) return NextResponse.json({ error: 'Too many attempts. Try again in a minute.' }, { status: 429 })

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

  const q = quote(parsed.data.slug, parsed.data.coupon)
  if (!q) return NextResponse.json({ error: 'Unknown course' }, { status: 404 })
  return NextResponse.json({ price: q.price, fullPrice: q.fullPrice, discount: q.discount, couponApplied: q.couponApplied })
}
