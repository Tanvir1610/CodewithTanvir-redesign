import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import Razorpay from 'razorpay'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { getSupabaseAdmin, ServerConfigError } from '@/lib/server/supabaseAdmin'
import { COURSES } from '@/lib/server/courses'

const Body = z.object({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
})

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a), bb = Buffer.from(b)
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb)
}

/**
 * Verifies a payment and grants access.
 * Everything that matters (what was bought, by whom, for how much) is read from Razorpay's
 * own order + payment records — never from the request body — so it can't be forged.
 */
export async function POST(req: NextRequest) {
  let paymentId = ''
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ success: false, error: 'Not signed in' }, { status: 401 })

    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keyId || !keySecret) throw new ServerConfigError('Razorpay keys missing')

    const parsed = Body.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 })
    const { razorpay_order_id: orderId, razorpay_payment_id, razorpay_signature } = parsed.data
    paymentId = razorpay_payment_id

    // 1. Signature proves Razorpay issued this order/payment pair
    const expected = crypto.createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`).digest('hex')
    if (!safeEqual(expected, razorpay_signature)) {
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 400 })
    }

    // 2. Read the truth from Razorpay
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret })
    const [order, payment] = await Promise.all([razorpay.orders.fetch(orderId), razorpay.payments.fetch(paymentId)])
    const notes = (order.notes ?? {}) as Record<string, string>

    if (payment.order_id !== orderId) return NextResponse.json({ success: false, error: 'Payment does not match order' }, { status: 400 })
    if (!['captured', 'authorized'].includes(String(payment.status))) {
      return NextResponse.json({ success: false, error: `Payment not completed (${payment.status})` }, { status: 400 })
    }
    if (Number(payment.amount) !== Number(order.amount)) return NextResponse.json({ success: false, error: 'Amount mismatch' }, { status: 400 })
    if (notes.clerk_id !== userId) return NextResponse.json({ success: false, error: 'This payment belongs to a different account' }, { status: 403 })

    const course = notes.type === 'course' ? COURSES[notes.course_slug] : undefined
    if (!course) return NextResponse.json({ success: false, error: 'Unknown product' }, { status: 400 })

    const amountInr = Number(order.amount) / 100
    const email = notes.email || (payment.email as string | undefined) || null
    const name = notes.name || null
    const db = getSupabaseAdmin()

    // 3. Record payment (idempotent: unique razorpay_payment_id)
    const { error: payErr } = await db.from('razorpay_payments').upsert({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      amount_inr: amountInr,
      type: 'course',
      clerk_id: userId,
      email, name,
      description: course.title,
      course_code: notes.coupon || null,
      status: 'paid',
      paid_at: new Date().toISOString(),
    }, { onConflict: 'razorpay_payment_id' })
    if (payErr) throw payErr

    // 4. Grant enrollment
    const { error: enrollErr } = await db.from('course_enrollments').upsert({
      clerk_id: userId,
      course_slug: course.slug,
      email, name,
      amount_paid: amountInr,
      payment_id: paymentId,
      status: 'active',
      enrolled_at: new Date().toISOString(),
    }, { onConflict: 'clerk_id,course_slug' })
    if (enrollErr) throw enrollErr

    return NextResponse.json({ success: true, paymentId })
  } catch (err) {
    console.error('Verify error:', err)
    const msg = paymentId
      ? `Payment received but we could not activate access automatically. Please email vhoratanvir1610@gmail.com with payment ID ${paymentId}.`
      : 'Verification failed. Please contact vhoratanvir1610@gmail.com.'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
