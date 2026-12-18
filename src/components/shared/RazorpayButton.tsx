'use client'

import { useState } from 'react'
import { toast }    from 'sonner'
import Script       from 'next/script'

interface RazorpayButtonProps {
  courseSlug:   string          // what is being bought — the SERVER decides the price
  coupon?:      string          // optional coupon, validated server-side
  label?:       string
  description?: string
  name?:        string
  email?:       string
  onSuccess?:   (paymentId: string) => void
  style?:       React.CSSProperties
  className?:   string
  disabled?:    boolean
  /** Defaults to the course checkout. Templates pass their own endpoints. */
  createOrderUrl?: string
  verifyUrl?:      string
  /** Extra fields for the order request, e.g. { licence: 'standard' }. */
  orderExtras?:    Record<string, string>
}

declare global {
  interface Window {
    Razorpay: any
  }
}

// Parses a fetch Response as JSON, but never throws — returns null on
// non-JSON bodies (e.g. an HTML/plain-text "Internal Server Error" page).
async function safeJson(res: Response): Promise<any | null> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    console.error('Non-JSON response from server:', text.slice(0, 300))
    return null
  }
}

export function RazorpayButton({
  courseSlug, coupon, label = 'Pay Now', description = 'CodewithTanvir Payment',
  name = '', email = '', onSuccess, style, className, disabled,
  createOrderUrl = '/api/razorpay/create-order', verifyUrl = '/api/razorpay/verify', orderExtras,
}: RazorpayButtonProps) {
  const [loading, setLoading] = useState(false)

  const handlePayment = async () => {
    if (disabled || loading) return
    setLoading(true)

    try {
      // 1. Create Razorpay order
      const res = await fetch(createOrderUrl, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...orderExtras, slug: courseSlug, coupon: coupon || undefined, name: name || undefined, email: email || undefined }),
      })

      const order = await safeJson(res)
      if (!res.ok || order?.error) {
        throw new Error(order?.error || `Could not start checkout (status ${res.status}). Please try again or contact tanvir@codewithtanvir.in`)
      }
      if (!order?.orderId) {
        throw new Error('Payment gateway did not return a valid order. Please contact tanvir@codewithtanvir.in')
      }

      // Confirm checkout.js actually loaded before trying to use it
      if (typeof window === 'undefined' || !window.Razorpay) {
        throw new Error('Payment system is still loading — please wait a moment and try again.')
      }

      // 2. Open Razorpay checkout
      const options = {
        key:         process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount:      order.amount,
        currency:    order.currency,
        name:        'CodewithTanvir',
        description: order.description || description,
        order_id:    order.orderId,
        prefill:     { name, email },
        theme:       { color: '#4f7cff' },
        modal:       { ondismiss: () => setLoading(false) },

        handler: async (response: any) => {
          try {
            // 3. Verify payment server-side
            const verifyRes = await fetch(verifyUrl, {
              method:  'POST',
              headers: { 'Content-Type': 'application/json' },
              body:    JSON.stringify({
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
              }),
            })
            const result = await safeJson(verifyRes)

            if (result?.success) {
              toast.success('Payment successful! 🎉')
              onSuccess?.(response.razorpay_payment_id)
            } else {
              toast.error(
                result?.error ||
                'Payment received, but verification failed. Save this ID and contact tanvir@codewithtanvir.in: ' +
                response.razorpay_payment_id
              )
            }
          } catch {
            toast.error('Verification error. Please contact support.')
          } finally {
            setLoading(false)
          }
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp: any) => {
        toast.error(`Payment failed: ${resp.error.description}`)
        setLoading(false)
      })
      rzp.open()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <>
      {/* Razorpay checkout script */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <button
        onClick={handlePayment}
        disabled={disabled || loading}
        className={className || 'btn-solid'}
        style={{
          display:    'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap:        8,
          cursor:     disabled || loading ? 'not-allowed' : 'pointer',
          opacity:    disabled || loading ? 0.65 : 1,
          transition: 'opacity 0.2s',
          ...style,
        }}
      >
        {loading ? (
          <>
            <span style={{ display: 'inline-block', width: 12, height: 12, border: '1.5px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            Processing...
          </>
        ) : (
          <>
            {/* Razorpay logo mark */}
            <svg width="14" height="14" viewBox="0 0 40 40" fill="none">
              <path d="M20 0L0 40h12.5L20 24l7.5 16H40L20 0z" fill="currentColor" opacity="0.85"/>
            </svg>
            {label}
          </>
        )}
      </button>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  )
}
