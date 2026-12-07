import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'
import { auth } from '@clerk/nextjs/server'

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET

    if (!supabaseUrl || !supabaseKey || !razorpaySecret) {
      console.error('Missing env vars for verify route: SUPABASE_URL / SUPABASE_KEY / RAZORPAY_KEY_SECRET')
      return NextResponse.json(
        { success: false, error: 'Server is not configured correctly. Contact tanvir@codewithtanvir.in' },
        { status: 500 }
      )
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseKey)

    const { userId } = await auth()

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      type,          // 'course' | 'invoice' | 'project'
      amount,
      email,
      name,
      description,
      courseCode,
      courseSlug,
      invoiceId,
    } = await req.json()

    // ── Verify signature ──
    const body     = `${razorpay_order_id}|${razorpay_payment_id}`
    const expected = crypto
      .createHmac('sha256', razorpaySecret)
      .update(body)
      .digest('hex')

    if (expected !== razorpay_signature) {
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 400 })
    }

    // ── Save raw payment record ──
    const record = {
      razorpay_order_id,
      razorpay_payment_id,
      amount_inr:  amount / 100,
      type:        type || 'general',
      clerk_id:    userId || null,
      email:       email || null,
      name:        name  || null,
      description: description || null,
      course_code: courseCode  || null,
      invoice_id:  invoiceId   || null,
      status:      'paid',
      paid_at:     new Date().toISOString(),
    }
    const { error: payErr } = await supabaseAdmin.from('razorpay_payments').insert(record)
    if (payErr) console.error('Supabase razorpay_payments insert error:', payErr)

    // ── If this is a course purchase, grant enrollment ──
    if (type === 'course' && userId) {
      const { error: enrollErr } = await supabaseAdmin.from('course_enrollments').upsert(
        {
          clerk_id:    userId,
          course_slug: courseSlug || 'sales-bizdev-junior',
          email,
          name,
          amount_paid: amount / 100,
          payment_id:  razorpay_payment_id,
          status:      'active',
          enrolled_at: new Date().toISOString(),
        },
        { onConflict: 'clerk_id,course_slug' }
      )
      if (enrollErr) console.error('Supabase course_enrollments upsert error:', enrollErr)
    }

    // ── If paying a specific invoice, mark it paid ──
    if (invoiceId) {
      await supabaseAdmin
        .from('payments')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', invoiceId)
    }

    return NextResponse.json({ success: true, paymentId: razorpay_payment_id })
  } catch (err: any) {
    console.error('Verify error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
