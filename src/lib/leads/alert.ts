import crypto from 'node:crypto'

export type LeadAlert = {
  name: string
  email: string
  service: string
  budget: string
  message: string
  source: string
  receivedAt: string
}

/** Signature the Apps Script checks: hex HMAC-SHA256 of `${ts}.${body}` with the shared secret. */
export function signLeadAlert(secret: string, ts: string, body: string): string {
  return crypto.createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex')
}

/**
 * Sends one internal "new lead" alert to the owner's Apps Script web app.
 * It emails ONLY the owner; nothing is ever sent to the person who filled in the form.
 * Never throws: a failed alert must not fail the form, because the lead is already saved.
 * Returns whether the script confirmed the alert.
 */
export async function sendLeadAlert(lead: LeadAlert, opts?: { url?: string; secret?: string; timeoutMs?: number }): Promise<boolean> {
  const url = opts?.url ?? process.env.LEAD_ALERT_URL
  const secret = opts?.secret ?? process.env.LEAD_ALERT_SECRET
  if (!url || !secret) return false
  const body = JSON.stringify(lead)
  const ts = String(Math.floor(Date.now() / 1000))
  try {
    const res = await fetch(url, {
      method: 'POST',
      // Apps Script web apps cannot read request headers, so the signature travels in the body.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ts, sig: signLeadAlert(secret, ts, body), body }),
      signal: AbortSignal.timeout(opts?.timeoutMs ?? 5000),
      redirect: 'follow',
    })
    const out = (await res.json().catch(() => null)) as { ok?: boolean } | null
    if (!out?.ok) console.error('Lead alert not confirmed:', res.status)
    return Boolean(out?.ok)
  } catch (err) {
    console.error('Lead alert failed:', err)
    return false
  }
}
