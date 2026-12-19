import crypto from 'node:crypto'

export type LeadAlert = {
  name: string
  email: string
  service: string
  budget: string
  /** True when the lead picked "Not sure yet": suggest a custom plan that fits their budget. */
  customQuote?: boolean
  message: string
  source: string
  receivedAt: string
}

/** Why an alert was or was not confirmed. Never contains the secret. */
export type LeadAlertResult =
  | { ok: true; duplicate?: boolean; quotaLeft?: number }
  | { ok: false; reason: 'not_configured' | 'timeout' | 'network' | 'not_json' | 'rejected'; detail: string }

/** Signature the Apps Script checks: hex HMAC-SHA256 of `${ts}.${body}` with the shared secret. */
export function signLeadAlert(secret: string, ts: string, body: string): string {
  return crypto.createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex')
}

/**
 * Apps Script start-up plus MailApp regularly takes several seconds; 5 s cut real alerts off.
 * The form waits for this, so keep it bounded.
 */
const DEFAULT_TIMEOUT_MS = 15_000

/**
 * Sends one internal "new lead" alert to the owner's Apps Script web app and reports exactly what happened.
 * It emails ONLY the owner; nothing is ever sent to the person who filled in the form. Never throws.
 */
export async function deliverLeadAlert(lead: LeadAlert, opts?: { url?: string; secret?: string; timeoutMs?: number }): Promise<LeadAlertResult> {
  const url = (opts?.url ?? process.env.LEAD_ALERT_URL ?? '').trim()
  const secret = (opts?.secret ?? process.env.LEAD_ALERT_SECRET ?? '').trim()
  if (!url || !secret) {
    const missing = [!url && 'LEAD_ALERT_URL', !secret && 'LEAD_ALERT_SECRET'].filter(Boolean).join(' and ')
    return { ok: false, reason: 'not_configured', detail: `${missing} not set on the server` }
  }
  const body = JSON.stringify(lead)
  const ts = String(Math.floor(Date.now() / 1000))
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      // Apps Script web apps cannot read request headers, so the signature travels in the body.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ts, sig: signLeadAlert(secret, ts, body), body }),
      signal: AbortSignal.timeout(opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS),
      redirect: 'follow',
    })
  } catch (err) {
    const name = (err as Error)?.name
    if (name === 'TimeoutError' || name === 'AbortError') return { ok: false, reason: 'timeout', detail: 'no answer from the Apps Script in time (the email may still arrive)' }
    return { ok: false, reason: 'network', detail: String((err as Error)?.message ?? err) }
  }
  const text = await res.text().catch(() => '')
  let out: { ok?: boolean; error?: string; duplicate?: boolean; quotaLeft?: number } | null = null
  try { out = JSON.parse(text) } catch { /* handled below */ }
  if (!out || typeof out !== 'object') {
    // An HTML page here almost always means the deployment's access is not "Anyone", or the URL is not the /exec URL.
    const hint = /<html|<!doctype/i.test(text) ? 'got an HTML page: check the deployment has access "Anyone" and the URL ends in /exec' : 'response was not JSON'
    return { ok: false, reason: 'not_json', detail: `HTTP ${res.status}, ${hint}` }
  }
  if (!out.ok) return { ok: false, reason: 'rejected', detail: `HTTP ${res.status}, script said: ${String(out.error ?? 'unknown').slice(0, 200)}` }
  return { ok: true, duplicate: out.duplicate, quotaLeft: out.quotaLeft }
}

/**
 * Form-facing wrapper: logs any failure with its reason (visible in the hosting logs) and returns whether the
 * script confirmed the alert. A failed alert must not fail the form, because the lead is already saved.
 */
export async function sendLeadAlert(lead: LeadAlert, opts?: { url?: string; secret?: string; timeoutMs?: number }): Promise<boolean> {
  const r = await deliverLeadAlert(lead, opts)
  if (!r.ok) console.error(`Lead alert NOT sent (${r.reason}): ${r.detail}`)
  else console.log(`Lead alert accepted by Apps Script${r.duplicate ? ' (duplicate)' : ''}${r.quotaLeft != null ? `, MailApp quota left today: ${r.quotaLeft}` : ''}`)
  return r.ok
}
