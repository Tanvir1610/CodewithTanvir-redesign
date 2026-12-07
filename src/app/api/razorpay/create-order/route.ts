import { NextRequest, NextResponse } from 'next/server'
import Razorpay from 'razorpay'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { quote } from '@/lib/server/courses'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'

const Body = z.object({
  slug: z.string().max(64),
  coupon: z.string().max(32).optional(),
  name: z.string().max(120).optional(),
  email: z.string().email().max(200).optional(),
})

/**
 * Creates a Razorpay order for a course. The AMOUNT IS DECIDED HERE from the server-side
 * catalogue — the browser only says which course and which coupon. The buyer's Clerk user ID
 * is stored in the order notes so /verify can check the payment belongs to the caller.
 */
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Please sign in to enroll.' }, { status: 401 })

    const rl = rateLimit(`order:${userId}:${clientIp(req)}`, 10, 60_000)
    if (!rl.ok) return NextResponse.json({ error: 'Too many attempts. Try again in a minute.' }, { status: 429 })

    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keyId || !keySecret) {
      console.error('Razorpay env vars missing: RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET')
      return NextResponse.json({ error: 'Payments are not configured. Please contact vhoratanvir1610@gmail.com' }, { status: 500 })
    }

    const parsed = Body.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

    const q = quote(parsed.data.slug, parsed.data.coupon)
    if (!q) return NextResponse.json({ error: 'Unknown course' }, { status: 404 })

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret })
    const order = await razorpay.orders.create({
      amount: q.price * 100, // paise
      currency: 'INR',
      receipt: `crs_${Date.now()}`.slice(0, 40),
      notes: {
        type: 'course',
        course_slug: q.course.slug,
        clerk_id: userId,
        coupon: q.couponApplied ?? '',
        name: parsed.data.name ?? '',
        email: parsed.data.email ?? '',
      },
    })

    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency, description: q.course.title })
  } catch (err) {
    console.error('Razorpay order error:', err)
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 500 })
  }
}
