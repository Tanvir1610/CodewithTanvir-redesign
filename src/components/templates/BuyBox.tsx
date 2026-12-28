'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { RazorpayButton } from '@/components/shared/RazorpayButton'
import { formatInr } from '@/lib/site'
import { kindLabel, licencesFor, type Licence, type TemplateKind } from '@/lib/templates'

type Props = { slug: string; name: string; standardInr: number; agencyInr: number; kind?: TemplateKind }

const inp = {
  width: '100%', padding: '12px 14px', marginTop: 6, background: 'var(--hover-bg)', border: '1px solid var(--border)',
  color: 'var(--fg)', fontSize: 16, outline: 'none', boxSizing: 'border-box' as const, borderRadius: 10,
}

export function BuyBox({ slug, name, standardInr, agencyInr, kind = 'website' }: Props) {
  const LICENCES = licencesFor(kind)
  const { user, isSignedIn, isLoaded } = useUser()
  const [licence, setLicence] = useState<Licence>('standard')
  // null = not typed yet, so the signed-in account's name and email are used.
  const [nameInput, setBuyerName] = useState<string | null>(null)
  const [emailInput, setBuyerEmail] = useState<string | null>(null)
  const buyerName = nameInput ?? user?.fullName ?? ''
  const buyerEmail = emailInput ?? user?.primaryEmailAddress?.emailAddress ?? ''
  const [owned, setOwned] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!isSignedIn) return
    fetch(`/api/templates/status?slug=${encodeURIComponent(slug)}`).then(r => r.json()).then(d => setOwned(!!d.owned)).catch(() => {})
  }, [isSignedIn, slug])

  const download = async () => {
    setBusy(true)
    try {
      const res = await fetch(`/api/templates/download?slug=${encodeURIComponent(slug)}`)
      const d = await res.json()
      if (!res.ok || !d.url) throw new Error(d.error || 'Could not prepare the download')
      window.location.href = d.url
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not prepare the download')
    } finally {
      setBusy(false)
    }
  }

  const price = licence === 'agency' ? agencyInr : standardInr

  if (owned) {
    return (
      <aside className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 22, margin: '0 0 8px', color: 'var(--fg)' }}>{name} is yours</h2>
        <p style={{ color: 'var(--fg2)', margin: '0 0 18px' }}>{kind === 'workflow' ? 'Download the workflow, then follow README.md to import it into n8n and connect your accounts.' : 'Download the source code, then follow README.md to put it online.'}</p>
        <button onClick={download} disabled={busy} className="btn-solid" style={{ width: '100%' }}>
          <Download size={16} aria-hidden /> {busy ? 'Preparing…' : 'Download zip'}
        </button>
        <p style={{ marginTop: 12, fontSize: 13, color: 'var(--fg3)' }}>Need help? Email tanvir@codewithtanvir.in with your payment ID.</p>
      </aside>
    )
  }

  return (
    <aside className="card" style={{ padding: 24 }} aria-labelledby="buy-title">
      <h2 id="buy-title" style={{ fontSize: 22, margin: '0 0 16px', color: 'var(--fg)' }}>Buy {name}</h2>
      <fieldset style={{ border: 0, padding: 0, margin: '0 0 18px', display: 'grid', gap: 10 }}>
        <legend className="sr-only">Licence</legend>
        {(['standard', 'agency'] as const).map(l => (
          <label key={l} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 12, cursor: 'pointer',
            border: `1px solid ${licence === l ? 'var(--accent)' : 'var(--border)'}` }}>
            <input type="radio" name="licence" value={l} checked={licence === l} onChange={() => setLicence(l)} style={{ marginTop: 4 }} />
            <span style={{ flex: 1 }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, color: 'var(--fg)', fontWeight: 600 }}>
                {LICENCES[l].label} · {LICENCES[l].sites}<span>{formatInr(l === 'agency' ? agencyInr : standardInr)}</span>
              </span>
              <span style={{ display: 'block', fontSize: 14, color: 'var(--fg3)', marginTop: 2 }}>{LICENCES[l].text}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {isLoaded && !isSignedIn ? (
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--fg2)', fontSize: 14, margin: '0 0 12px' }}>Sign in first. Your download stays on your account, so you can get it again any time.</p>
          <Link href={`/sign-in?redirect_url=${encodeURIComponent(`/templates/${slug}`)}`} rel="nofollow" className="btn-solid" style={{ width: '100%' }}>Sign in to buy</Link>
        </div>
      ) : (
        <>
          <label style={{ display: 'block', fontSize: 14, color: 'var(--fg2)' }}>Name for the invoice
            <input id="tpl-name" value={buyerName} onChange={e => setBuyerName(e.target.value)} autoComplete="name" style={inp} />
          </label>
          <label style={{ display: 'block', fontSize: 14, color: 'var(--fg2)', marginTop: 12 }}>Email
            <input id="tpl-email" type="email" value={buyerEmail} onChange={e => setBuyerEmail(e.target.value)} autoComplete="email" style={inp} />
          </label>
          <RazorpayButton
            courseSlug={slug}
            orderExtras={{ licence }}
            createOrderUrl="/api/templates/create-order"
            verifyUrl="/api/templates/verify"
            label={`Pay ${formatInr(price)}`}
            description={`${name} ${kindLabel(kind)}, ${LICENCES[licence].label} licence`}
            name={buyerName}
            email={buyerEmail}
            onSuccess={() => setOwned(true)}
            disabled={!buyerName.trim() || !buyerEmail.trim()}
            style={{ width: '100%', marginTop: 18 }}
          />
        </>
      )}
      <p style={{ marginTop: 12, fontSize: 13, color: 'var(--fg3)' }}>
        UPI, cards and netbanking through Razorpay. No GST added. Instant download after payment. See the <Link href="/refund-policy" className="link-underline">refund policy</Link>.
      </p>
    </aside>
  )
}
