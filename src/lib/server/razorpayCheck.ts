import 'server-only'
import crypto from 'crypto'
import Razorpay from 'razorpay'

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a), bb = Buffer.from(b)
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb)
}

/**
 * Checks a Razorpay checkout result and reads the order and payment from Razorpay itself.
 * Returns the order notes and amount only when the signature, status, amount and buyer all match.
 */
export async function checkRazorpayPayment(opts: {
  keyId: string; keySecret: string; orderId: string; paymentId: string; signature: string; userId: string
}): Promise<{ ok: true; notes: Record<string, string>; amountPaise: number; email?: string } | { ok: false; status: number; error: string }> {
  const expected = crypto.createHmac('sha256', opts.keySecret).update(`${opts.orderId}|${opts.paymentId}`).digest('hex')
  if (!safeEqual(expected, opts.signature)) return { ok: false, status: 400, error: 'Invalid signature' }

  const razorpay = new Razorpay({ key_id: opts.keyId, key_secret: opts.keySecret })
  const [order, payment] = await Promise.all([razorpay.orders.fetch(opts.orderId), razorpay.payments.fetch(opts.paymentId)])
  const notes = (order.notes ?? {}) as Record<string, string>

  if (payment.order_id !== opts.orderId) return { ok: false, status: 400, error: 'Payment does not match order' }
  if (!['captured', 'authorized'].includes(String(payment.status))) return { ok: false, status: 400, error: `Payment not completed (${payment.status})` }
  if (Number(payment.amount) !== Number(order.amount)) return { ok: false, status: 400, error: 'Amount mismatch' }
  if (notes.clerk_id !== opts.userId) return { ok: false, status: 403, error: 'This payment belongs to a different account' }

  return { ok: true, notes, amountPaise: Number(order.amount), email: (payment.email as string | undefined) || undefined }
}
