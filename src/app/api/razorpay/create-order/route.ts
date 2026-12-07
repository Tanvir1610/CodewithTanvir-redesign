import { NextRequest, NextResponse } from 'next/server'
import Razorpay from 'razorpay'

export async function POST(req: NextRequest) {
  try {
    const keyId     = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    if (!keyId || !keySecret) {
      console.error('Razorpay env vars missing: RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not set on this environment')
      return NextResponse.json(
        { error: 'Payment gateway is not configured on the server. Please contact tanvir@codewithtanvir.in' },
        { status: 500 }
      )
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret })

    const { amount, currency = 'INR', receipt, notes } = await req.json()

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }

    const order = await razorpay.orders.create({
      amount:   Math.round(amount * 100), // paise
      currency,
      receipt:  receipt || `rcpt_${Date.now()}`,
      notes:    notes || {},
    })

    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency })
  } catch (err: any) {
    console.error('Razorpay order error:', err)
    return NextResponse.json(
      { error: err?.error?.description || err?.message || 'Failed to create order' },
      { status: 500 }
    )
  }
}
