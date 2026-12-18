import { NextRequest, NextResponse } from 'next/server'
import Razorpay from 'razorpay'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { templateQuote } from '@/lib/server/templates'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'

const Body = z.object({
  slug: z.string().max(64),
  licence: z.enum(['standard', 'agency']),
  name: z.string().max(120).optional(),
  email: z.string().email().max(200).optional(),
})

/** Creates a Razorpay order for a template. The price comes from the server catalogue only. */
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Please sign in to buy. Your download is tied to your account.' }, { status: 401 })

    const rl = rateLimit(`tpl-order:${userId}:${clientIp(req)}`, 10, 60_000)
    if (!rl.ok) return NextResponse.json({ error: 'Too many attempts. Try again in a minute.' }, { status: 429 })

    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keyId || !keySecret) {
      console.error('Razorpay env vars missing: RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET')
      return NextResponse.json({ error: 'Payments are not configured. Please contact tanvir@codewithtanvir.in' }, { status: 500 })
    }

    const parsed = Body.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

    const q = templateQuote(parsed.data.slug, parsed.data.licence)
    if (!q) return NextResponse.json({ error: 'This template is not on sale yet' }, { status: 404 })

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret })
    const order = await razorpay.orders.create({
      amount: q.price * 100,
      currency: 'INR',
      receipt: `tpl_${Date.now()}`.slice(0, 40),
      notes: {
        type: 'template',
        template_slug: q.template.slug,
        licence: q.licence,
        clerk_id: userId,
        name: parsed.data.name ?? '',
        email: parsed.data.email ?? '',
      },
    })

    return NextResponse.json({
      orderId: order.id, amount: order.amount, currency: order.currency,
      description: `${q.template.name} template, ${q.licence} licence`,
    })
  } catch (err) {
    console.error('Template order error:', err)
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 500 })
  }
}
