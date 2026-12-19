import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  BUSINESS_TYPES, EMAIL_CONSENT_TEXT, REACH_CSV_HEADERS, csvCell, normalizeWebsite, normalizeWhatsapp,
  reachContacts, reachCsv, signupRow, splitName, validateWebsiteCheck, type SignupRecord,
} from '../src/lib/leads/websiteCheck.ts'

const good = {
  name: '  Asha   Patel ', businessName: 'Patel Sweets', email: ' Asha@Example.COM ', whatsapp: '98765 43210',
  website: 'patelsweets.in', businessType: BUSINESS_TYPES[0], emailConsent: true, source: 'home-page',
}

test('a complete form is accepted and cleaned', () => {
  const r = validateWebsiteCheck(good)
  assert.ok(r.ok)
  assert.deepEqual(r.data, {
    name: 'Asha Patel', businessName: 'Patel Sweets', email: 'asha@example.com', whatsapp: '+919876543210',
    website: 'https://patelsweets.in', businessType: BUSINESS_TYPES[0], emailConsent: true, source: 'home-page',
  })
})

test('WhatsApp and website are optional', () => {
  const r = validateWebsiteCheck({ ...good, whatsapp: '', website: '  ' })
  assert.ok(r.ok)
  assert.equal(r.data.whatsapp, '')
  assert.equal(r.data.website, '')
})

test('only a real true counts as consent, and the check works without it', () => {
  for (const v of [undefined, false, 'true', 'on', 1]) {
    const r = validateWebsiteCheck({ ...good, emailConsent: v })
    assert.ok(r.ok)
    assert.equal(r.data.emailConsent, false, `emailConsent ${String(v)}`)
  }
})

test('missing or bad fields are refused with the field name', () => {
  const cases: [Record<string, unknown>, string][] = [
    [{ ...good, name: ' ' }, 'name'],
    [{ ...good, businessName: '' }, 'businessName'],
    [{ ...good, email: 'not-an-email' }, 'email'],
    [{ ...good, whatsapp: 'call me' }, 'whatsapp'],
    [{ ...good, website: 'javascript:alert(1)' }, 'website'],
    [{ ...good, businessType: 'Bakery!!' }, 'businessType'],
    [{ ...good, name: 'x'.repeat(121) }, 'name'],
  ]
  for (const [body, field] of cases) {
    const r = validateWebsiteCheck(body)
    assert.equal(r.ok, false)
    if (!r.ok) assert.equal(r.field, field)
  }
  assert.equal(validateWebsiteCheck(null).ok, false)
})

test('an unknown source falls back to the page', () => {
  const r = validateWebsiteCheck({ ...good, source: 'somewhere-else' })
  assert.ok(r.ok && r.data.source === 'website-check-page')
})

test('phone and website normalising', () => {
  assert.equal(normalizeWhatsapp('+91-98765-43210'), '+919876543210')
  assert.equal(normalizeWhatsapp('919876543210'), '+919876543210')
  assert.equal(normalizeWhatsapp('09876543210'), '+919876543210')
  assert.equal(normalizeWhatsapp('+44 7700 900123'), '+447700900123')
  assert.equal(normalizeWhatsapp('12345'), null)
  assert.equal(normalizeWebsite('http://Example.com/menu'), 'http://example.com/menu')
  assert.equal(normalizeWebsite('localhost'), null)
  assert.equal(normalizeWebsite('https://user:pw@example.com'), null)
  assert.equal(normalizeWebsite('ftp://example.com'), null)
})

test('the saved row records consent wording and time only when the box was ticked', () => {
  const now = new Date('2026-12-19T10:00:00Z')
  const r = validateWebsiteCheck(good)
  assert.ok(r.ok)
  const yes = signupRow(r.data, now)
  assert.equal(yes.email_consent, true)
  assert.equal(yes.consent_text, EMAIL_CONSENT_TEXT)
  assert.equal(yes.consented_at, '2026-12-19T10:00:00.000Z')
  const no = signupRow({ ...r.data, emailConsent: false, whatsapp: '', website: '' }, now)
  assert.equal(no.email_consent, false)
  assert.equal(no.consent_text, null)
  assert.equal(no.consented_at, null)
  assert.equal(no.whatsapp, null)
  assert.equal(no.website, null)
})

const rec = (o: Partial<SignupRecord>): SignupRecord => ({
  name: 'A B', business_name: 'Biz', email: 'a@x.co', whatsapp: null, website: null, business_type: 'Other',
  email_consent: true, consent_text: EMAIL_CONSENT_TEXT, consented_at: '2026-12-01T00:00:00Z', unsubscribed_at: null,
  source: 'website-check-page', created_at: '2026-12-01T00:00:00Z', ...o,
})

test('Reach export: only people whose newest sign-up agreed, once each, without the unsubscribed', () => {
  const rows = [
    rec({ email: 'yes@x.co' }),
    rec({ email: 'no@x.co', email_consent: false, consent_text: null, consented_at: null }),
    // agreed first, then signed up again without ticking: the newest decides
    rec({ email: 'changed@x.co', created_at: '2026-12-01T00:00:00Z' }),
    rec({ email: 'changed@x.co', email_consent: false, consent_text: null, consented_at: null, created_at: '2026-12-05T00:00:00Z' }),
    // two consents: one row in the export, the newer one
    rec({ email: 'Twice@x.co', name: 'Old', created_at: '2026-12-01T00:00:00Z' }),
    rec({ email: 'twice@x.co', name: 'New', consented_at: '2026-12-03T00:00:00Z', created_at: '2026-12-03T00:00:00Z' }),
    // asked to stop after agreeing
    rec({ email: 'stop@x.co', unsubscribed_at: '2026-12-02T00:00:00Z' }),
    // unsubscribed long ago, then agreed again later: back in
    rec({ email: 'back@x.co', unsubscribed_at: '2026-11-01T00:00:00Z', created_at: '2026-10-01T00:00:00Z', consented_at: '2026-10-01T00:00:00Z' }),
    rec({ email: 'back@x.co', consented_at: '2026-12-04T00:00:00Z', created_at: '2026-12-04T00:00:00Z' }),
  ]
  const out = reachContacts(rows)
  assert.deepEqual(out.map(r => r.email.toLowerCase()), ['yes@x.co', 'twice@x.co', 'back@x.co'])
  assert.equal(out.find(r => r.email === 'twice@x.co')?.name, 'New')
  assert.deepEqual(reachContacts(rows, '2026-12-03').map(r => r.email), ['twice@x.co', 'back@x.co'])
  assert.equal(reachContacts(rows, 'not-a-date').length, 3)
})

test('Reach CSV has the headers Reach matches and no WhatsApp numbers', () => {
  const csv = reachCsv([rec({ name: 'Asha Rani Patel', email: 'asha@x.co', whatsapp: '+919876543210', business_name: '=HYPERLINK("x")', website: 'https://a.in' })])
  assert.ok(csv.startsWith('\uFEFF'))
  const [head, row] = csv.slice(1).trim().split('\r\n')
  assert.equal(head, REACH_CSV_HEADERS.join(','))
  assert.ok(head.startsWith('Email,First name,Last name,Date subscribed'))
  assert.ok(row.startsWith('asha@x.co,Asha,Rani Patel,2026-12-01,'))
  assert.ok(!csv.includes('9876543210'))
  assert.ok(row.includes(`"'=HYPERLINK(""x"")"`)) // formula neutralised and quoted
  assert.equal(reachCsv([]), '\uFEFF' + REACH_CSV_HEADERS.join(',') + '\r\n')
})

test('helpers', () => {
  assert.deepEqual(splitName('Asha'), ['Asha', ''])
  assert.equal(csvCell('+91 1'), "'+91 1")
  assert.equal(csvCell('a,b'), '"a,b"')
  assert.equal(csvCell(null), '')
})
