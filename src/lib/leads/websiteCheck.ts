/**
 * Free website check sign-up: validation, consent wording and the CSV export for Hostinger Reach.
 *
 * Shared by the form (/website-check), the /api/website-check route and the admin export.
 * No dependencies: this file is imported by the tests directly.
 *
 * Consent rules (keep them, they are what makes the Reach list opt-in):
 *  - Asking for the website check does NOT require agreeing to marketing emails.
 *  - The email-consent box starts unticked. Only people who ticked it are exported for Reach.
 *  - Each sign-up row keeps the exact consent wording, the time it was given and where it came from.
 */

export const WEBSITE_CHECK_PATH = '/website-check'

/** What the person gets. Change it here if the turnaround changes; the page and the alert both use it. */
export const WEBSITE_CHECK_PROMISE = 'a short, plain-English report on your website with the fixes that matter most, by email within 3 working days'

/** Shown next to the unticked checkbox and saved word for word with each consent. */
export const EMAIL_CONSENT_TEXT =
  'I agree to receive emails from CodewithTanvir with website tips and offers. I can unsubscribe at any time.'

export const BUSINESS_TYPES = [
  'Shop or retail',
  'Restaurant or café',
  'Salon, spa or beauty',
  'Clinic or healthcare',
  'Gym or fitness',
  'Coaching or education',
  'Hotel or travel',
  'Real estate',
  'Professional services',
  'Startup or tech',
  'Other',
] as const

/** Where a sign-up came from. Only these values are stored. */
export const SOURCES = ['website-check-page', 'home-page'] as const
export type Source = (typeof SOURCES)[number]

export type WebsiteCheckInput = {
  name: string
  businessName: string
  email: string
  whatsapp: string
  website: string
  businessType: string
  emailConsent: boolean
  source: Source
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** "98765 43210", "+91-98765-43210" → "+919876543210". Empty stays empty. Null when it isn't a phone number. */
export function normalizeWhatsapp(raw: unknown): string | null {
  const s = String(raw ?? '').trim()
  if (!s) return ''
  if (!/^\+?[\d\s\-().]+$/.test(s)) return null
  const digits = s.replace(/\D/g, '')
  if (s.startsWith('+')) return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null
  if (digits.length === 10) return `+91${digits}` // Indian mobile without country code
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`
  if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`
  return null
}

/** "example.com" → "https://example.com". Empty stays empty. Null when it isn't a web address. */
export function normalizeWebsite(raw: unknown): string | null {
  const s = String(raw ?? '').trim()
  if (!s) return ''
  if (s.length > 300 || /\s/.test(s)) return null
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`)
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.') || u.username || u.password) return null
    return u.toString().replace(/\/$/, '')
  } catch {
    return null
  }
}

export type ValidationResult =
  | { ok: true; data: WebsiteCheckInput }
  | { ok: false; field: keyof WebsiteCheckInput | 'form'; error: string }

const text = (v: unknown, max: number) => {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim()
  return s.length <= max ? s : null
}

/** Checks a submitted form. Only `emailConsent === true` counts as consent (a string "true" or "on" does not). */
export function validateWebsiteCheck(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') return { ok: false, field: 'form', error: 'Please check the form fields.' }
  const b = body as Record<string, unknown>

  const name = text(b.name, 120)
  if (!name) return { ok: false, field: 'name', error: 'Please enter your name.' }
  const businessName = text(b.businessName, 160)
  if (!businessName) return { ok: false, field: 'businessName', error: 'Please enter your business name.' }
  const email = text(b.email, 200)?.toLowerCase() ?? ''
  if (!EMAIL_RE.test(email)) return { ok: false, field: 'email', error: 'Please enter a valid email address.' }
  const whatsapp = normalizeWhatsapp(b.whatsapp)
  if (whatsapp === null) return { ok: false, field: 'whatsapp', error: 'Please enter a valid WhatsApp number, or leave it blank.' }
  const website = normalizeWebsite(b.website)
  if (website === null) return { ok: false, field: 'website', error: 'Please enter a valid website address, or leave it blank.' }
  const businessType = String(b.businessType ?? '').trim()
  if (!(BUSINESS_TYPES as readonly string[]).includes(businessType)) return { ok: false, field: 'businessType', error: 'Please choose your type of business.' }
  const source = (SOURCES as readonly string[]).includes(String(b.source)) ? (b.source as Source) : 'website-check-page'

  return { ok: true, data: { name, businessName, email, whatsapp, website, businessType, emailConsent: b.emailConsent === true, source } }
}

/** The row saved in public.website_check_signups (see supabase/migrations/007_website_check_signups.sql). */
export function signupRow(d: WebsiteCheckInput, now: Date = new Date()) {
  return {
    name: d.name,
    business_name: d.businessName,
    email: d.email,
    whatsapp: d.whatsapp || null,
    website: d.website || null,
    business_type: d.businessType,
    email_consent: d.emailConsent,
    consent_text: d.emailConsent ? EMAIL_CONSENT_TEXT : null,
    consented_at: d.emailConsent ? now.toISOString() : null,
    source: d.source,
  }
}

export type SignupRecord = {
  name: string
  business_name: string
  email: string
  whatsapp: string | null
  website: string | null
  business_type: string
  email_consent: boolean
  consent_text: string | null
  consented_at: string | null
  unsubscribed_at: string | null
  source: string
  created_at: string
}

/**
 * Who may go into Reach: for each email, the newest sign-up decides. It must have the box ticked,
 * and the email must not be marked unsubscribed at or after that consent. `since` (YYYY-MM-DD, UTC)
 * keeps only consents given on or after that day, so you can import just the new people.
 */
export function reachContacts(rows: SignupRecord[], since?: string): SignupRecord[] {
  const byEmail = new Map<string, SignupRecord[]>()
  for (const r of rows) {
    const k = r.email.trim().toLowerCase()
    byEmail.set(k, [...(byEmail.get(k) ?? []), r])
  }
  const sinceMs = since && /^\d{4}-\d{2}-\d{2}$/.test(since) ? Date.parse(`${since}T00:00:00Z`) : NaN
  const out: SignupRecord[] = []
  for (const list of byEmail.values()) {
    const latest = [...list].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0]
    if (!latest.email_consent || !latest.consented_at) continue
    const consentMs = Date.parse(latest.consented_at)
    if (list.some(r => r.unsubscribed_at && Date.parse(r.unsubscribed_at) >= consentMs)) continue
    if (!Number.isNaN(sinceMs) && consentMs < sinceMs) continue
    out.push(latest)
  }
  return out.sort((a, b) => Date.parse(a.consented_at!) - Date.parse(b.consented_at!))
}

/** CSV cell: quotes/escapes, and neutralises spreadsheet formulas (=, +, -, @, tab, CR). */
export function csvCell(value: unknown): string {
  let s = value == null ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** "Asha Rani Patel" → ["Asha", "Rani Patel"] */
export function splitName(name: string): [string, string] {
  const parts = name.trim().split(/\s+/)
  return [parts[0] ?? '', parts.slice(1).join(' ')]
}

/**
 * Header names chosen so Reach's import matches them on its own: Email, First name, Last name,
 * Date subscribed. The rest become custom fields in the "Map columns" step (or can be skipped).
 * WhatsApp numbers are left out on purpose: the consent covers email only.
 */
export const REACH_CSV_HEADERS = ['Email', 'First name', 'Last name', 'Date subscribed', 'Business name', 'Business type', 'Website', 'Consent given at (UTC)', 'Consent wording', 'Signed up on'] as const

export function reachCsv(contacts: SignupRecord[]): string {
  const rows = contacts.map(c => {
    const [first, last] = splitName(c.name)
    return [c.email, first, last, c.consented_at!.slice(0, 10), c.business_name, c.business_type, c.website ?? '', c.consented_at, c.consent_text, c.source]
  })
  // BOM so Excel opens UTF-8 correctly
  return '\uFEFF' + [[...REACH_CSV_HEADERS], ...rows].map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n'
}
