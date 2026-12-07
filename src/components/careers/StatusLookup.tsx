'use client'

import { useState } from 'react'
import { Loader2, Search } from 'lucide-react'
import type { PublicStatus } from '@/lib/recruitment/server'
import { StatusCard } from './StatusCard'

export function StatusLookup({ initialError }: { initialError?: string }) {
  const [ref, setRef] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(initialError ?? '')
  const [status, setStatus] = useState<PublicStatus | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/careers/status', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceId: ref, email }),
      })
      const data = await res.json()
      if (!res.ok) { setStatus(null); setError(data?.error ?? 'Something went wrong.'); return }
      setStatus(data.status)
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (status) {
    return (
      <div>
        <StatusCard s={status} />
        <button type="button" className="btn-ghost btn-sm" style={{ marginTop: 16 }} onClick={() => { setStatus(null); setRef(''); }}>Check another application</button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="card" style={{ padding: 'clamp(20px, 4vw, 32px)', display: 'grid', gap: 18, borderRadius: 'var(--r-lg)' }}>
      <div>
        <label htmlFor="st-ref" className="field-label">Reference ID</label>
        <input id="st-ref" className="field" required placeholder="CWT-AT26-XXXX-XXXX" autoComplete="off" spellCheck={false}
          value={ref} onChange={e => setRef(e.target.value.toUpperCase())} style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.04em' }} />
      </div>
      <div>
        <label htmlFor="st-email" className="field-label">Email you applied with</label>
        <input id="st-email" className="field" type="email" required autoComplete="email" placeholder="you@example.com"
          value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      {error && <p role="alert" style={{ margin: 0, color: '#f87171', fontSize: 15 }}>{error}</p>}
      <button type="submit" className="btn-solid" disabled={loading}>
        {loading ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Search size={18} aria-hidden />}
        {loading ? 'Checking…' : 'Check status'}
      </button>
      <p style={{ margin: 0, fontSize: 14, color: 'var(--fg3)' }}>
        Your reference ID is in the confirmation email we sent after you applied. That email also has a private link that opens your status directly.
      </p>
    </form>
  )
}
