'use client'

import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Loader2, AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react'

type Props = {
  jobTitle: string
  formUrl: string
  embedUrl: string
  contactEmail: string
}

/**
 * Embedded Google Form with loading, error and "submitted" states.
 * Google Forms is cross-origin, so we can't read what happens inside it; instead we count
 * iframe loads — the second load means the form navigated to its confirmation page.
 */
export function ApplicationForm({ jobTitle, formUrl, embedUrl, contactEmail }: Props) {
  const [loads, setLoads] = useState(0)
  const [timedOut, setTimedOut] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const frameWrap = useRef<HTMLDivElement>(null)

  // The iframe is lazy-loaded, so only start the "didn't load" timer once it scrolls into view.
  useEffect(() => {
    const el = frameWrap.current
    if (!embedUrl || !el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        obs.disconnect()
        timer.current = setTimeout(() => setTimedOut(true), 20000)
      }
    })
    obs.observe(el)
    return () => { obs.disconnect(); if (timer.current) clearTimeout(timer.current) }
  }, [embedUrl])

  const onLoad = () => {
    if (timer.current) clearTimeout(timer.current)
    setLoads(n => n + 1)
  }

  const loading = !!embedUrl && loads === 0 && !timedOut
  const submitted = loads >= 2

  return (
    <div>
      <div className="card" style={{ padding: '16px 18px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <ShieldCheck size={20} aria-hidden style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }} />
        <p style={{ margin: 0, fontSize: 14, color: 'var(--fg2)', lineHeight: 1.65 }}>
          <strong style={{ color: 'var(--fg)' }}>Privacy:</strong>{' '}your answers are used only to assess your application for this role.
          We don&apos;t ask for ID numbers, bank details or any payment — and we never charge a fee to apply.
          See our <a href="/privacy" className="link-underline" style={{ color: 'var(--fg)' }}>privacy policy</a>.
        </p>
      </div>

      {submitted && (
        <div role="status" className="card" style={{ padding: '16px 18px', marginBottom: 16, display: 'flex', gap: 12, borderColor: 'color-mix(in srgb, var(--success) 40%, transparent)', background: 'color-mix(in srgb, var(--success) 7%, transparent)' }}>
          <CheckCircle2 size={20} aria-hidden style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }} />
          <p style={{ margin: 0, fontSize: 15, color: 'var(--fg)', lineHeight: 1.6 }}>
            If you&apos;ve just submitted, thank you! You should see Google&apos;s confirmation in the form below.
            We review every application and contact shortlisted candidates by email.
          </p>
        </div>
      )}

      {embedUrl && !timedOut && (
        /* Phones: a long form scrolls more comfortably full-screen than inside an iframe. */
        <a href={formUrl} target="_blank" rel="noopener noreferrer" className="btn-solid apply-fullscreen-link">
          Open the form full screen <ExternalLink size={16} aria-hidden />
        </a>
      )}

      {embedUrl && !timedOut ? (
        <div ref={frameWrap} style={{ position: 'relative', borderRadius: 'var(--r-lg)', overflow: 'hidden', border: '1px solid var(--border)', background: '#fff' }}>
          {loading && (
            <div role="status" aria-live="polite" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 120, gap: 12, background: 'var(--bg2)', zIndex: 1 }}>
              <Loader2 size={28} className="animate-spin" aria-hidden style={{ color: 'var(--accent)' }} />
              <span style={{ color: 'var(--fg2)', fontSize: 15 }}>Loading application form…</span>
            </div>
          )}
          <iframe
            src={embedUrl}
            title={`Application form — ${jobTitle}`}
            onLoad={onLoad}
            loading="lazy"
            style={{ display: 'block', width: '100%', height: 'min(2400px, 220vh)', minHeight: 1400, border: 0 }}
          >
            Loading…
          </iframe>
        </div>
      ) : (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>
          {timedOut && (
            <p style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', color: 'var(--fg)', fontSize: 15, marginBottom: 8 }}>
              <AlertTriangle size={18} aria-hidden style={{ color: '#f5a623' }} /> The form didn&apos;t load here.
            </p>
          )}
          <p style={{ color: 'var(--fg2)', fontSize: 15, margin: '0 0 18px' }}>
            {timedOut ? 'Your network or browser may be blocking embedded Google Forms. Open it in a new tab instead:' : 'Open the application form to apply:'}
          </p>
          <a href={formUrl} target="_blank" rel="noopener noreferrer" className="btn-solid">
            Open application form <ExternalLink size={16} aria-hidden />
          </a>
        </div>
      )}

      <p style={{ marginTop: 14, fontSize: 14, color: 'var(--fg3)', textAlign: 'center' }}>
        Trouble with the form?{' '}
        <a href={formUrl} target="_blank" rel="noopener noreferrer" className="link-underline" style={{ color: 'var(--fg2)' }}>Open it in a new tab</a>
        {' '}or email <a href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Application: ${jobTitle}`)}`} className="link-underline" style={{ color: 'var(--fg2)' }}>{contactEmail}</a>.
      </p>
    </div>
  )
}
