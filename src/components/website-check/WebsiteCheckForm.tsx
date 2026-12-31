'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { CheckCircle2, Loader2, Send } from 'lucide-react'
import { SITE } from '@/lib/site'
import { openAtTop, prefillChoice } from '@/lib/prefill'
import { BUSINESS_TYPES, EMAIL_CONSENT_TEXT, type Source } from '@/lib/leads/websiteCheck'

const EMPTY = { name: '', businessName: '', email: '', whatsapp: '', website: '', businessType: '', company: '' }
type Field = keyof typeof EMPTY

/** The free website check sign-up. The email-consent box is optional and starts unticked. */
export function WebsiteCheckForm() {
  const [form, setForm] = useState(EMPTY)
  const [emailConsent, setEmailConsent] = useState(false)
  const [source, setSource] = useState<Source>('website-check-page')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState<null | { consent: boolean }>(null)
  const [fieldError, setFieldError] = useState<{ field: string; error: string } | null>(null)

  // /website-check#from=home records that the person came from the home page section.
  useEffect(() => {
    if (prefillChoice('from', window.location) !== 'home') return
    openAtTop()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
    setSource('home-page')
  }, [])

  const update = (k: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (fieldError?.field === k) setFieldError(null)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setFieldError(null)
    try {
      const res = await fetch('/api/website-check', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, emailConsent, source }),
      })
      const body = await res.json().catch(() => null)
      if (!res.ok) {
        if (body?.field && body.field !== 'form') setFieldError({ field: body.field, error: body.error })
        throw new Error(body?.error)
      }
      setSent({ consent: emailConsent })
      setForm(EMPTY)
      setEmailConsent(false)
    } catch (err) {
      toast.error((err as Error)?.message || `Something went wrong. Please email us at ${SITE.email}.`)
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div role="status" style={{ textAlign: 'center', padding: '40px 8px' }}>
        <CheckCircle2 size={48} style={{ color: 'var(--success)', margin: '0 auto 16px' }} aria-hidden />
        <h2 style={{ fontSize: 26, color: 'var(--fg)', marginBottom: 10 }}>Thanks, your request is in!</h2>
        <p style={{ color: 'var(--fg2)', fontSize: 16, marginBottom: 8 }}>We&apos;ll look at your website and email you the report.</p>
        {sent.consent && <p style={{ color: 'var(--fg3)', fontSize: 14, marginBottom: 24 }}>You&apos;ll also get our website tips. Every email has an unsubscribe link.</p>}
        <button type="button" className="btn-ghost" onClick={() => setSent(null)} style={{ marginTop: 16 }}>Check another business</button>
      </div>
    )
  }

  const err = (k: Field) => (fieldError?.field === k ? fieldError.error : '')
  const described = (k: Field, hint?: string) => [hint, err(k) && `wc-${k}-error`].filter(Boolean).join(' ') || undefined
  const errorLine = (k: Field) => err(k) && <p id={`wc-${k}-error`} role="alert" style={{ color: 'var(--accent)', fontSize: 13, margin: '6px 0 0' }}>{err(k)}</p>

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Honeypot: hidden from people, bots fill it in and get ignored */}
      <div aria-hidden style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="wc-company">Company</label>
        <input id="wc-company" name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={update('company')} />
      </div>
      <div className="contact-name-email">
        <div>
          <label htmlFor="wc-name" className="field-label">Your name <span className="req" aria-hidden>*</span></label>
          <input id="wc-name" name="name" type="text" autoComplete="name" required maxLength={120} placeholder="Your full name"
            value={form.name} onChange={update('name')} className="field" aria-invalid={!!err('name') || undefined} aria-describedby={described('name')} />
          {errorLine('name')}
        </div>
        <div>
          <label htmlFor="wc-business" className="field-label">Business name <span className="req" aria-hidden>*</span></label>
          <input id="wc-business" name="businessName" type="text" autoComplete="organization" required maxLength={160} placeholder="e.g. Sharma Sweets"
            value={form.businessName} onChange={update('businessName')} className="field" aria-invalid={!!err('businessName') || undefined} aria-describedby={described('businessName')} />
          {errorLine('businessName')}
        </div>
      </div>
      <div className="contact-name-email">
        <div>
          <label htmlFor="wc-email" className="field-label">Email <span className="req" aria-hidden>*</span></label>
          <input id="wc-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={200} placeholder="you@business.com"
            value={form.email} onChange={update('email')} className="field" aria-invalid={!!err('email') || undefined} aria-describedby={described('email')} />
          {errorLine('email')}
        </div>
        <div>
          <label htmlFor="wc-whatsapp" className="field-label">WhatsApp number <span style={{ color: 'var(--fg3)', fontWeight: 400 }}>(optional)</span></label>
          <input id="wc-whatsapp" name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} placeholder="98765 43210"
            value={form.whatsapp} onChange={update('whatsapp')} className="field" aria-invalid={!!err('whatsapp') || undefined} aria-describedby={described('whatsapp', 'wc-whatsapp-hint')} />
          <p id="wc-whatsapp-hint" style={{ color: 'var(--fg3)', fontSize: 13, margin: '6px 0 0' }}>Only used if we have a question about your check.</p>
          {errorLine('whatsapp')}
        </div>
      </div>
      <div className="contact-name-email">
        <div>
          <label htmlFor="wc-website" className="field-label">Website <span style={{ color: 'var(--fg3)', fontWeight: 400 }}>(if you have one)</span></label>
          <input id="wc-website" name="website" type="text" inputMode="url" autoComplete="url" maxLength={300} placeholder="yourbusiness.com"
            value={form.website} onChange={update('website')} className="field" aria-invalid={!!err('website') || undefined} aria-describedby={described('website', 'wc-website-hint')} />
          <p id="wc-website-hint" style={{ color: 'var(--fg3)', fontSize: 13, margin: '6px 0 0' }}>No website yet? Leave it blank and we&apos;ll tell you what a simple site should have.</p>
          {errorLine('website')}
        </div>
        <div>
          <label htmlFor="wc-type" className="field-label">Type of business <span className="req" aria-hidden>*</span></label>
          <select id="wc-type" name="businessType" required value={form.businessType} onChange={update('businessType')} className="field"
            aria-invalid={!!err('businessType') || undefined} aria-describedby={described('businessType')}>
            <option value="">Choose one</option>
            {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          {errorLine('businessType')}
        </div>
      </div>

      <label htmlFor="wc-consent" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer', color: 'var(--fg2)', fontSize: 14, lineHeight: 1.55 }}>
        <input id="wc-consent" name="emailConsent" type="checkbox" checked={emailConsent} onChange={e => setEmailConsent(e.target.checked)}
          style={{ width: 18, height: 18, marginTop: 2, flexShrink: 0, accentColor: 'var(--accent)' }} />
        <span>
          {EMAIL_CONSENT_TEXT}{' '}
          <span style={{ color: 'var(--fg3)' }}>(Optional: you&apos;ll get your website check either way.)</span>
        </span>
      </label>

      <button type="submit" disabled={loading} className="btn-solid" style={{ alignSelf: 'stretch' }} aria-busy={loading}>
        {loading ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Send size={18} aria-hidden />}
        {loading ? 'Sending…' : 'Get my free website check'}
      </button>
      <p style={{ color: 'var(--fg3)', fontSize: 13, margin: 0, textAlign: 'center' }}>
        We never sell your details. See our <a href="/privacy" className="link-underline" style={{ color: 'var(--fg2)' }}>privacy policy</a>.
      </p>
    </form>
  )
}
