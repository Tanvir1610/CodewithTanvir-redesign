import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { getSupabaseAdmin, ServerConfigError } from '@/lib/server/supabaseAdmin'
import { checkRazorpayPayment } from '@/lib/server/razorpayCheck'
import { isLicence, templateQuote } from '@/lib/server/templates'

const Body = z.object({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
})

/** Verifies a template payment with Razorpay and records the purchase, which unlocks the download. */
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
    paymentId = parsed.data.razorpay_payment_id

    const check = await checkRazorpayPayment({
      keyId, keySecret, userId,
      orderId: parsed.data.razorpay_order_id, paymentId, signature: parsed.data.razorpay_signature,
    })
    if (!check.ok) return NextResponse.json({ success: false, error: check.error }, { status: check.status })

    const { notes } = check
    const licence = notes.licence
    if (notes.type !== 'template' || !isLicence(licence) || !templateQuote(notes.template_slug, licence)) {
      return NextResponse.json({ success: false, error: 'Unknown product' }, { status: 400 })
    }

    const amountInr = check.amountPaise / 100
    const email = notes.email || check.email || null
    const name = notes.name || null
    const db = getSupabaseAdmin()

    const { error: payErr } = await db.from('razorpay_payments').upsert({
      razorpay_order_id: parsed.data.razorpay_order_id,
      razorpay_payment_id: paymentId,
      amount_inr: amountInr,
      type: 'template',
      clerk_id: userId,
      email, name,
      description: `Template ${notes.template_slug} (${licence})`,
      status: 'paid',
      paid_at: new Date().toISOString(),
    }, { onConflict: 'razorpay_payment_id' })
    if (payErr) throw payErr

    const { error: buyErr } = await db.from('template_purchases').upsert({
      clerk_id: userId,
      template_slug: notes.template_slug,
      licence,
      email, name,
      amount_paid: amountInr,
      payment_id: paymentId,
      status: 'active',
      purchased_at: new Date().toISOString(),
    }, { onConflict: 'payment_id' })
    if (buyErr) throw buyErr

    return NextResponse.json({ success: true, paymentId })
  } catch (err) {
    console.error('Template verify error:', err)
    const msg = paymentId
      ? `Payment received but we could not unlock the download automatically. Please email tanvir@codewithtanvir.in with payment ID ${paymentId}.`
      : 'Verification failed. Please contact tanvir@codewithtanvir.in.'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
