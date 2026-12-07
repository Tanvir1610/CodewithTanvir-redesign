/**
 * Pure recruitment helpers (no I/O) — shared by the API routes and unit-tested in tests/.
 */
import crypto from 'crypto'
import { z } from 'zod'

// ── Webhook signing ────────────────────────────────────────────────────
// The Google Apps Script signs   `${timestamp}.${rawBody}`   with HMAC-SHA256 using
// CAREERS_WEBHOOK_SECRET and sends hex in X-CWT-Signature, unix seconds in X-CWT-Timestamp.
export const SIGNATURE_TOLERANCE_SECONDS = 5 * 60

export function signPayload(secret: string, timestamp: string, rawBody: string): string {
  return crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')
}

export function verifySignature(opts: {
  secret: string; timestamp: string | null; signature: string | null; rawBody: string; now?: number
}): { ok: true } | { ok: false; reason: string } {
  const { secret, timestamp, signature, rawBody } = opts
  if (!secret || secret.length < 32) return { ok: false, reason: 'server secret not configured' }
  if (!timestamp || !signature) return { ok: false, reason: 'missing signature headers' }
  if (!/^\d{9,11}$/.test(timestamp)) return { ok: false, reason: 'bad timestamp' }
  const now = Math.floor((opts.now ?? Date.now()) / 1000)
  if (Math.abs(now - Number(timestamp)) > SIGNATURE_TOLERANCE_SECONDS) return { ok: false, reason: 'timestamp outside tolerance' }
  const expected = Buffer.from(signPayload(secret, timestamp, rawBody), 'hex')
  const given = /^[0-9a-f]{64}$/i.test(signature) ? Buffer.from(signature, 'hex') : Buffer.alloc(0)
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return { ok: false, reason: 'invalid signature' }
  return { ok: true }
}

// ── IDs & tokens ───────────────────────────────────────────────────────
// Crockford base32 without I, L, O, U — easy to read aloud, no look-alike characters.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

function randomChars(n: number): string {
  const bytes = crypto.randomBytes(n)
  let out = ''
  for (let i = 0; i < n; i++) out += ALPHABET[bytes[i] & 31]
  return out
}

/** e.g. CWT-AT26-7KQ2-M9XD — 40 random bits, so IDs can't be guessed or enumerated. */
export function generateReferenceId(jobCode: string, year = new Date().getFullYear()): string {
  return `CWT-${jobCode}${String(year).slice(-2)}-${randomChars(4)}-${randomChars(4)}`
}

export const REFERENCE_ID_RE = /^CWT-[A-Z]{2,4}\d{2}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/

export function normalizeReferenceId(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
}

/** Private status-link token (256 bits). Only its SHA-256 hash is stored. */
export function generateStatusToken(): string {
  return crypto.randomBytes(32).toString('base64url')
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function tokenMatches(token: string, storedHash: string): boolean {
  const a = Buffer.from(hashToken(token), 'hex')
  const b = /^[0-9a-f]{64}$/.test(storedHash) ? Buffer.from(storedHash, 'hex') : Buffer.alloc(0)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

// ── Webhook payload ────────────────────────────────────────────────────
const answer = z.union([z.string().max(10000), z.array(z.string().max(500)).max(50)])

const optionalUrl = z.string().trim().max(2000).optional()
  .transform(v => (v && /^https?:\/\//i.test(v) ? v : v ? `https://${v}` : undefined))
  .pipe(z.string().url().optional())

export const WebhookPayload = z.object({
  formResponseId: z.string().min(5).max(200),
  jobSlug: z.string().regex(/^[a-z0-9-]{3,64}$/),
  submittedAt: z.string().datetime({ offset: true }).optional(),
  answers: z.record(z.string().regex(/^[a-z0-9_]{1,40}$/), answer).refine(o => Object.keys(o).length <= 80, 'too many answers'),
})
export type WebhookPayload = z.infer<typeof WebhookPayload>

/** Required answers and the columns they map to. Everything is also kept in `answers` (jsonb). */
export const ApplicantCore = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().max(30).optional(),
  city_state: z.string().trim().max(120).optional(),
  linkedin: optionalUrl,
  resume_url: optionalUrl,
  github: optionalUrl,
  portfolio: optionalUrl,
})

export function extractCore(answers: WebhookPayload['answers']) {
  const pick = (k: string) => {
    const v = answers[k]
    return Array.isArray(v) ? v.join(', ') : v || undefined
  }
  return ApplicantCore.safeParse({
    full_name: pick('full_name'),
    email: pick('email'),
    phone: pick('phone'),
    city_state: pick('city_state'),
    linkedin: pick('linkedin'),
    resume_url: pick('resume_url'),
    github: pick('github'),
    portfolio: pick('portfolio'),
  })
}

// ── Admin helpers ──────────────────────────────────────────────────────

/** Keep only characters that are safe inside a PostgREST `or=(…ilike…)` filter. */
export function sanitizeSearch(q: string | null | undefined): string {
  return (q ?? '').replace(/[^\p{L}\p{N}@._+\- ]/gu, '').trim().slice(0, 100)
}

/** CSV cell: quotes/escapes, and neutralises spreadsheet formulas (=, +, -, @, tab, CR) to stop CSV injection. */
export function csvCell(value: unknown): string {
  let s = value == null ? '' : Array.isArray(value) ? value.join('; ') : String(value)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  return [headers, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

/** Stage keys are generated from the label: "Technical Assignment" → technical_assignment */
export function stageKeyFromLabel(label: string): string {
  return label.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').replace(/^(\d)/, 's_$1').slice(0, 40)
}
